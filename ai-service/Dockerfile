# Imagen base: Python 3.12 en versión liviana
FROM python:3.12-slim

# Carpeta de trabajo dentro del contenedor
WORKDIR /app

# No generar .pyc y mostrar los logs al instante
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1

# Primero solo las dependencias: Docker reutiliza esta capa
# si el código cambia pero las librerías no
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Ahora sí, el código del servicio
COPY app ./app

# Puerto reservado para la IA en el .env.example del equipo
EXPOSE 8001

# Arranca el servidor; 0.0.0.0 permite acceso desde fuera del contenedor
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8001"]