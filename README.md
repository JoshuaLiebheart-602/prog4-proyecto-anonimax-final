# AnonimaX — Proyecto Full Stack

Anonimizador de documentos (`TXT`, `CSV`, `JSON`, `XML`, `.docx` y `.pdf`) con interfaz en **React + Vite** y API REST en **Node.js + Express** con persistencia atómica en JSON. Todo el procesamiento de documentos se ejecuta **100 % en el navegador del usuario** sin subir archivos sensibles al servidor.

> **Documentación en profundidad:** Disponible en el documento completo de Google Docs (incluye evolución por etapas, enlaces y detalle técnico). Este `README.md` reúne la versión *lite* para presentación y defensa.

**Cátedra:** Programación IV · Universidad Champagnat (UCH)

## Integrantes y Roles

| Integrante | Usuario GitHub | Rol principal en el proyecto |
| :--- | :--- | :--- |
| **Joshua Omar Narvaez Sanchez** | [@JoshuaLiebheart-602](https://github.com/JoshuaLiebheart-602) | Arquitectura general, integración full stack, motor de anonimización y documentación |
| **Valentín Ortega Champagnat** | [@valentinortega1441](https://github.com/valentinortega1441) | Desarrollo frontend en React + Vite, diseño de componentes y estilos |
| **Horacio Miron** | [@horaciomiron](https://github.com/horaciomiron) | Desarrollo backend en Node.js + Express, endpoints REST, persistencia y pruebas |

## Qué hace AnonimaX (Versión Lite)

- **Motor local por capas:** Pistas estructurales en tablas/`CSV`/`JSON`/`XML`, reglas contextuales para datos de Argentina (`DNI`, `CUIT`/`CUIL`, `CBU`/`CVU`, patentes, nombres, teléfonos, domicilios y fechas), validación Luhn, filtro monetario, reconstrucción de correos partidos en PDF y etiquetas consistentes (`[NOMBRE_1]`, `[DNI_1]`). *(Sin OCR; base de código libre adaptada con transparencia).*
- **UX, accesibilidad y privacidad:** Flujo en 3 pasos, vista comparativa segura (`<mark>` sin `innerHTML`), foco visible, `Escape`, `aria-labelledby`/`role="alert"`, `prefers-reduced-motion`, tema claro/oscuro persistido en `localStorage`, limpieza de `<canvas>`, borrado de metadatos (`docProps`/PDF) y `frontend/.env` excluido de Git.
- **Arquitectura y API REST:** Frontend con rutas por hash y `api.js` (modo demostración de solo lectura sin backend); backend en `app.js` e `index.js` con cola secuencial y escritura atómica sobre JSON, exponiendo `/api/salud`, `/api/herramientas` y `/api/suscripciones`.

## Ejecución rápida y multiplataforma

- **Windows:** Ejecutar `AnonimaX-Pruebas.exe` o `./start-anonimax.ps1` desde la raíz (o levantar `backend` y `frontend` con `npm install` y `npm start` / `npm run dev` y `VITE_API_URL=http://localhost:3000/api` en `frontend/.env`).
  - *Caso real en PC cliente sin entorno previo:* Si el proyecto está bajo OneDrive, copiarlo a una ruta local directa (`C:\AnonimaX`), instalar `OpenJS.NodeJS.LTS` con `winget`, reabrir PowerShell y habilitar scripts (`Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force` o `-ExecutionPolicy Bypass`).
- **Linux / macOS:** Ejecutar `./start-anonimax.sh` (configurado con `LF` vía `.gitattributes` y permiso `100755`; validado en Linux por tester, sin prueba directa en Mac física).

## Pruebas, Auditoría y Enlaces

- **Backend:** **22/22 pruebas aprobadas** (`npm test` con `DATA_DIR` temporal).
- **DevTools (Lighthouse):** **100** Accesibilidad, **100** SEO, **91–94** Rendimiento y **81** Buenas Prácticas *(advertencias menores de entorno local `http://localhost` o librerías de terceros, no errores funcionales)*.
- **Repositorio principal:** [https://github.com/JoshuaLiebheart-602/prog4-proyecto-anonimax-final](https://github.com/JoshuaLiebheart-602/prog4-proyecto-anonimax-final)
- **Documentación extendida:** Ver Google Docs completo.
