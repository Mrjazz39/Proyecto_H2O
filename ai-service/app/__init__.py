# ---------------------------------------------------------------
# REGLAS DE NEGOCIO DE LA IA
# Aquí se define qué categorías reconoce el modelo y cómo se
# decide la prioridad sugerida. Se puede cambiar sin tocar el modelo.
# ---------------------------------------------------------------

# Categorías que la IA puede reconocer en una foto.
# Son códigos fijos (minúsculas, sin tildes): Axel los traduce a los
# IDs reales de su tabla "categorias".
# "Baja presión" no está aquí porque no se puede ver en una imagen:
# esa categoría la elige la persona.
CATEGORIAS = ["fuga_agua", "tuberia_danada", "inundacion", "otro"]

# Prioridad sugerida según la categoría detectada.
# "otro" no aparece a propósito: no es un problema de agua reconocible,
# así que no se sugiere prioridad.
PRIORIDAD_POR_CATEGORIA = {
    "fuga_agua": "media",
    "tuberia_danada": "alta",
    "inundacion": "alta",
}


def prioridad_sugerida(categoria: str, confiable: bool) -> str | None:
    """Devuelve 'baja', 'media', 'alta' o None.

    - Si la confianza del modelo es baja (confiable=False) no se
    sugiere prioridad: es mejor dejarlo a una persona que inventarla.
    - .get() devuelve None si la categoría no está en el diccionario
    (por ejemplo 'otro').
    """
    if not confiable:
        return None
    return PRIORIDAD_POR_CATEGORIA.get(categoria)