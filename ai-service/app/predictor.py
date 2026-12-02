
import io
import json
import os
from pathlib import Path

import torch
from PIL import Image, UnidentifiedImageError
from torchvision import models, transforms

from app.rules import CATEGORIAS


# --------------------------------------------------
# RUTAS DEL PROYECTO
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

RUTA_MODELO = Path(
    os.getenv("RUTA_MODELO", str(BASE_DIR / "models" / "modelo_agua.pt"))
)

RUTA_CLASES = Path(
    os.getenv("RUTA_CLASES", str(BASE_DIR / "models" / "classes.json"))
)


# --------------------------------------------------
# CONFIGURACIÓN DE IMÁGENES
# Debe coincidir con el entrenamiento en Colab
# --------------------------------------------------

transformar = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(
        [0.485, 0.456, 0.406],
        [0.229, 0.224, 0.225]
    )
])


# --------------------------------------------------
# CLASIFICADOR REAL
# --------------------------------------------------

class Clasificador:

    def __init__(self):

        # 1. Comprobar que existan los archivos
        if not RUTA_MODELO.is_file():
            raise FileNotFoundError(
                f"No se encontró el modelo: {RUTA_MODELO}"
            )

        if not RUTA_CLASES.is_file():
            raise FileNotFoundError(
                f"No se encontró el archivo de clases: {RUTA_CLASES}"
            )

        # 2. Leer las clases
        with open(RUTA_CLASES, "r", encoding="utf-8") as archivo:
            datos = json.load(archivo)

        # Permitir una lista o un objeto con lista de clases
        if isinstance(datos, list):
            self.clases = datos

        elif isinstance(datos, dict):
            if "classes" in datos:
                self.clases = datos["classes"]
            elif "class_names" in datos:
                self.clases = datos["class_names"]
            elif all(str(k).isdigit() for k in datos):
                self.clases = [
                    datos[k] for k in sorted(datos, key=lambda x: int(x))
                ]
            else:
                raise ValueError(
                    "Formato de classes.json no reconocido."
                )
        else:
            raise ValueError(
                "classes.json debe contener una lista de clases."
            )

        if not self.clases:
            raise ValueError("No hay clases definidas en classes.json.")

        if not all(isinstance(c, str) for c in self.clases):
            raise ValueError("Todas las clases deben ser textos.")

        # 3. Comprobar que las clases estén registradas
        desconocidas = set(self.clases) - set(CATEGORIAS)

        if desconocidas:
            raise ValueError(
                f"Clases no registradas en rules.py: {desconocidas}"
            )

        # 4. Crear MobileNetV3 Small
        self.modelo = models.mobilenet_v3_small(weights=None)

        # Adaptar la última capa al número de clases
        self.modelo.classifier[3] = torch.nn.Linear(
            self.modelo.classifier[3].in_features,
            len(self.clases)
        )

        # 5. Cargar los pesos entrenados
        estado = torch.load(
            RUTA_MODELO,
            map_location="cpu",
            weights_only=True
        )

        # Compatibilidad con checkpoints que guardan
        # los pesos dentro de un diccionario
        if isinstance(estado, dict):
            if "state_dict" in estado:
                estado = estado["state_dict"]
            elif "model_state_dict" in estado:
                estado = estado["model_state_dict"]

        self.modelo.load_state_dict(estado)

        # 6. Preparar para realizar predicciones
        self.modelo.eval()

        print("Modelo cargado correctamente.")
        print("Clases:", self.clases)
        print("Archivo:", RUTA_MODELO)

    # --------------------------------------------------
    # REALIZAR PREDICCIÓN
    # --------------------------------------------------

    def predecir(self, contenido: bytes) -> list[tuple[str, float]]:

        try:
            imagen = Image.open(
                io.BytesIO(contenido)
            ).convert("RGB")

        except (UnidentifiedImageError, OSError) as error:
            raise ValueError(
                "El archivo enviado no es una imagen válida."
            ) from error

        # Preparar imagen
        x = transformar(imagen).unsqueeze(0)

        # Obtener probabilidades
        with torch.inference_mode():
            salida = self.modelo(x)
            probabilidades = torch.softmax(salida, dim=1)[0]

        # Asociar cada probabilidad con su clase
        resultados = list(zip(
            self.clases,
            probabilidades.tolist()
        ))

        # Ordenar de mayor a menor
        resultados.sort(
            key=lambda elemento: elemento[1],
            reverse=True
        )

        return resultados
