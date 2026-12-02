# ---------------------------------------------------------------
# CONTRATO DE LA RESPUESTA
# ---------------------------------------------------------------
from typing import Literal

from pydantic import BaseModel, Field


class Probabilidad(BaseModel):
    categoria_codigo: str
    confianza: float = Field(ge=0, le=1)


class ResultadoAnalisis(BaseModel):
    categoria_codigo: str
    prioridad_codigo: Literal["baja", "media", "alta"] | None
    confianza: float = Field(ge=0, le=1)
    requiere_revision: bool
    probabilidades: list[Probabilidad]
    version_modelo: str