# API de AnonimaX

Base: `http://localhost:3000/api` · Todas las respuestas son JSON.
Errores: `{ "error": "mensaje", "detalles": ["…"] }` (`detalles` solo en 400).

## Recurso principal: herramientas

| Método | Ruta | Qué hace | Éxito | Errores | Dónde se usa en la interfaz |
|---|---|---|---|---|---|
| GET | `/herramientas` | Lista. Filtros: `?categoria=`, `?disponible=`, `?q=` | 200 | — | Pantalla Herramientas (lista) |
| GET | `/herramientas/:id` | Una herramienta | 200 | 404 | Disponible para detalle |
| POST | `/herramientas` | Crea | 201 + `Location` | 400 | Botón «+ Nueva herramienta» |
| PUT | `/herramientas/:id` | Reemplaza (el `id` no cambia) | 200 | 400, 404 | Botón «Editar» |
| DELETE | `/herramientas/:id` | Elimina | 204 | 404 | Botón «Eliminar» (con confirmación) |

Campos: `titulo` (3–60), `ext` (≤10), `categoria` (texto, datos, web, documentos), `descripcion` (10–200), `disponible` (boolean, por defecto true).

## Segundo recurso: suscripciones

| Método | Ruta | Éxito | Errores | Interfaz |
|---|---|---|---|---|
| POST | `/suscripciones` | 201 | 400 (inválido), 409 (correo repetido) | Formulario «Avisarme» de la portada |
| GET | `/suscripciones` | 200 `{total}` (nunca devuelve correos) | — | — |

Otros: `GET /salud` → `{estado:"ok"}` · ruta inexistente → 404 JSON · error inesperado → 500 JSON genérico.

## Capturas
Están en `docs/capturas/`: filtro (200), crear (201), crear inválido (400), no existe (404), eliminar (204) y la interfaz.
