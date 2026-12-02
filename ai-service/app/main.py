# ---------------------------------------------------------------
# SERVICIO DE IA - PLATAFORMA DE REPORTES DE AGUA
# Endpoints:
#   GET  /salud     -> indica si el servicio está vivo
#   POST /analizar  -> recibe una foto y devuelve una sugerencia
# MODO_MOCK=true  -> respuesta simulada
# MODO_MOCK=false -> usa el modelo entrenado (app/predictor.py)
# ---------------------------------------------------------------
import hashlib
import io
import logging
import os

from fastapi import FastAPI, File, Request, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from PIL import Image, UnidentifiedImageError

from app.rules import CATEGORIAS, prioridad_sugerida
from app.schemas import Probabilidad, ResultadoAnalisis

log = logging.getLogger("uvicorn.error")

# ---------------- CONFIGURACIÓN ----------------
MODO_MOCK = os.getenv("MODO_MOCK", "true").lower() == "true"
VERSION_MODELO = "mock-0.2.0" if MODO_MOCK else os.getenv("VERSION_MODELO", "v0.1.0")

# Por debajo de esta confianza se pide revisión humana
UMBRAL_CONFIANZA = float(os.getenv("UMBRAL_CONFIANZA", "0.60"))

# Tamaño máximo de la imagen (debe ser igual o mayor al límite del backend)
MAX_MB = int(os.getenv("MAX_MB", "10"))
MAX_BYTES = MAX_MB * 1024 * 1024

# Formatos reales permitidos (se comprueban por el contenido, no la extensión)
FORMATOS_PERMITIDOS = {"JPEG", "PNG", "WEBP"}

app = FastAPI(title="Servicio de IA - Reportes de agua", version=VERSION_MODELO)


# ---------------- MANEJO DE ERRORES ----------------
# Todos los errores salen con el mismo formato:
# {"error": "codigo_corto", "mensaje": "texto legible"}

class ErrorAPI(Exception):
    def __init__(self, status: int, error: str, mensaje: str):
        self.status = status
        self.error = error
        self.mensaje = mensaje


@app.exception_handler(ErrorAPI)
async def manejar_error_api(request: Request, exc: ErrorAPI):
    return JSONResponse(
        status_code=exc.status,
        content={"error": exc.error, "mensaje": exc.mensaje},
    )


@app.exception_handler(RequestValidationError)
async def manejar_validacion(request: Request, exc: RequestValidationError):
    # Se activa cuando falta el campo 'imagen' en la petición
    return JSONResponse(
        status_code=400,
        content={
            "error": "solicitud_invalida",
            "mensaje": "Envía la imagen en el campo 'imagen' (multipart/form-data).",
        },
    )


@app.exception_handler(Exception)
async def manejar_error_interno(request: Request, exc: Exception):
    # Red de seguridad: cualquier fallo inesperado responde 500 en JSON
    return JSONResponse(
        status_code=500,
        content={"error": "error_interno", "mensaje": "Error inesperado en el servicio de IA."},
    )


# ---------------- VALIDACIÓN DE LA IMAGEN ----------------

def validar_imagen(contenido: bytes) -> None:
    """Comprueba que los bytes recibidos sean realmente una imagen permitida."""
    try:
        imagen = Image.open(io.BytesIO(contenido))
        formato = imagen.format
        imagen.verify()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise ErrorAPI(400, "imagen_invalida", "El archivo no es una imagen válida o está dañado.")

    if formato not in FORMATOS_PERMITIDOS:
        raise ErrorAPI(415, "formato_no_permitido", "Solo se permiten imágenes JPG, PNG o WEBP.")


# ---------------- ANÁLISIS SIMULADO (MOCK) ----------------

def analizar_mock(contenido: bytes) -> ResultadoAnalisis:
    """Respuesta falsa pero coherente con el contrato. La misma foto da el mismo resultado."""
    h = int(hashlib.sha256(contenido).hexdigest(), 16)

    categoria = CATEGORIAS[h % len(CATEGORIAS)]
    confianza = round(0.50 + (h // 7 % 4500) / 10000, 4)
    confiable = confianza >= UMBRAL_CONFIANZA

    otras = [c for c in CATEGORIAS if c != categoria]
    sobrante = round(1 - confianza, 4)
    probabilidades = [
        Probabilidad(categoria_codigo=categoria, confianza=confianza),
        Probabilidad(categoria_codigo=otras[h % len(otras)], confianza=round(sobrante * 0.6, 4)),
        Probabilidad(categoria_codigo=otras[(h + 1) % len(otras)], confianza=round(sobrante * 0.4, 4)),
    ]

    return ResultadoAnalisis(
        categoria_codigo=categoria,
        prioridad_codigo=prioridad_sugerida(categoria, confiable),
        confianza=confianza,
        requiere_revision=not confiable,
        probabilidades=probabilidades,
        version_modelo=VERSION_MODELO,
    )


# ---------------- ANÁLISIS REAL (MODELO ENTRENADO) ----------------

# El clasificador se carga la primera vez que se necesita, no al arrancar
_clasificador = None


def obtener_clasificador():
    global _clasificador
    if _clasificador is None:
        # Import aquí dentro: así el modo mock funciona sin tener PyTorch instalado
        from app.predictor import Clasificador
        _clasificador = Clasificador()
    return _clasificador


def analizar_real(contenido: bytes) -> ResultadoAnalisis:
    """Predice con el modelo entrenado y arma la respuesta del contrato."""
    try:
        pares = obtener_clasificador().predecir(contenido)
    except (FileNotFoundError, ValueError, RuntimeError, ImportError):
        # El detalle del fallo se imprime en la terminal para poder corregirlo
        log.exception("No se pudo cargar o usar el modelo")
        raise ErrorAPI(503, "modelo_no_disponible", "El modelo no está disponible en el servicio.")

    categoria, confianza = pares[0]
    confianza = round(confianza, 4)
    confiable = confianza >= UMBRAL_CONFIANZA

    return ResultadoAnalisis(
        categoria_codigo=categoria,
        prioridad_codigo=prioridad_sugerida(categoria, confiable),
        confianza=confianza,
        requiere_revision=not confiable,
        probabilidades=[
            Probabilidad(categoria_codigo=c, confianza=round(p, 4)) for c, p in pares[:3]
        ],
        version_modelo=VERSION_MODELO,
    )


# ---------------- ENDPOINTS ----------------

@app.get("/salud")
def salud():
    """Indica que el servicio está vivo. Lo usan Docker y el backend."""
    return {"estado": "ok", "version_modelo": VERSION_MODELO, "modo_mock": MODO_MOCK}


@app.post("/analizar", response_model=ResultadoAnalisis)
async def analizar(imagen: UploadFile = File(...)):
    """Recibe una foto (campo 'imagen') y devuelve la sugerencia de IA."""
    contenido = await imagen.read(MAX_BYTES + 1)
    if len(contenido) > MAX_BYTES:
        raise ErrorAPI(413, "archivo_muy_grande", f"La imagen supera el máximo de {MAX_MB} MB.")

    validar_imagen(contenido)

    if MODO_MOCK:
        return analizar_mock(contenido)

    # La predicción real es pesada: se ejecuta en un hilo aparte
    # para no bloquear las demás peticiones del servidor.
    return await run_in_threadpool(analizar_real, contenido)