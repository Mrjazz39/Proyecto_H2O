# ---------------------------------------------------------------
# REGLAS DE NEGOCIO DE LA IA
# Qué categorías reconoce el modelo y cómo se decide la prioridad.
# ---------------------------------------------------------------

# Categorías que la IA reconoce en una foto (códigos fijos).
# "Baja presión" no está: no se puede ver en una imagen.
CATEGORIAS = ["fuga_agua", "tuberia_danada", "inundacion", "otro"]

# Prioridad sugerida según la categoría. "otro" no aparece a propósito.
PRIORIDAD_POR_CATEGORIA = {
    "fuga_agua": "media",
    "tuberia_danada": "alta",
    "inundacion": "alta",
}


def prioridad_sugerida(categoria: str, confiable: bool) -> str | None:
    """Devuelve 'baja', 'media', 'alta' o None.
    Sin prioridad si la IA no está segura o si la categoría es 'otro'."""
    if not confiable:
        return None
    return PRIORIDAD_POR_CATEGORIA.get(categoria)