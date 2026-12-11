# Arquitectura

```
Navegador (React + Vite)  ──fetch JSON──▶  API Express (Node)  ──fs/promises──▶  data/*.json
   frontend/  (VITE_API_URL)                backend/                              herramientas.json
                                            rutas → controladores                 suscripciones.json
                                            middlewares: registro, cors, json,
                                            404 JSON, errores 500
```

## Flujo completo: crear una herramienta
1. La persona completa el formulario (estado controlado con `useState`) y aprieta Guardar.
2. El cliente valida lo mismo que el servidor; si hay errores, los muestra y no envía.
3. `api.herramientas.crear()` hace `POST {VITE_API_URL}/herramientas` con el JSON.
4. Express: `registro` → `cors` → `express.json` → router → controlador.
5. El controlador valida (400 si falla), genera el `id`, guarda en el archivo y responde 201.
6. React agrega la herramienta a su estado y la lista se actualiza sin recargar; aparece el aviso «Se creó…».
7. Si algo falla (400, 404, red caída), el mensaje de la API se muestra en pantalla.

## Decisiones
- Persistencia en JSON con cola de escritura y reemplazo atómico, para que dos pedidos simultáneos no se pisen.
- Sin `VITE_API_URL` el sitio funciona en modo demostración (solo lectura), así no se rompe el sitio publicado.
- Los documentos del usuario nunca viajan al servidor: se anonimizan en el navegador.
