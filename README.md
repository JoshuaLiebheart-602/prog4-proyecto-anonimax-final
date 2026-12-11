# AnonimaX — Proyecto Full Stack

Anonimizador de documentos (Word, PDF, CSV, JSON, XML, HTML, Markdown y texto) con interfaz en React + Vite y API REST propia en Node.js + Express con persistencia en archivos JSON. Todo el procesamiento de documentos se ejecuta en el navegador del usuario sin subir archivos al servidor.

**Cátedra:** Programación IV · Universidad Champagnat (UCH) · Desarrollo comunitario académico.

## Integrantes y Roles

| Integrante | Usuario GitHub | Rol principal en el proyecto |
| :--- | :--- | :--- |
| **Joshua Omar Narvaez Sanchez** | [@JoshuaLiebheart-602](https://github.com/JoshuaLiebheart-602) | Arquitectura general, integración full stack, motor de anonimización y documentación |
| **Valentín Ortega Champagnat** | [@valentinortega1441](https://github.com/valentinortega1441) | Desarrollo frontend en React + Vite, diseño de componentes y estilos |
| **Horacio Miron** | [@horaciomiron](https://github.com/horaciomiron) | Desarrollo backend en Node.js + Express, endpoints REST, persistencia y pruebas |

## Estructura del proyecto

    frontend/   React + Vite (interfaz de usuario y motor de anonimización local)
    backend/    Node.js + Express (API REST, validaciones y persistencia en JSON)
    docs/       Documentación técnica (API.md, ARQUITECTURA.md, capturas/)

## Alcance funcional

- **6 pantallas principales:**
  - **Inicio:** presentación del producto, estadísticas clave, flujo de uso y formulario rápido de aviso.
  - **Herramientas:** catálogo de formatos soportados con búsqueda, filtros por categoría, favoritas y CRUD completo.
  - **Anonimizar:** editor y cargador de archivos con selección de 10 tipos de datos personales, palabras personalizadas, 3 modos de ocultamiento y descarga del resultado.
  - **Suscripciones:** panel de administración de interesados en novedades y perfiles profesionales con búsqueda, filtro por perfil y CRUD completo.
  - **¿Cómo usar?:** guía paso a paso y detalle de los patrones detectados automáticamente.
  - **Privacidad:** explicación de la arquitectura local sin subida de archivos al servidor.
- **2 entidades con CRUD completo (Alta, Listado, Edición y Baja):** `Herramientas` y `Suscripciones`.

## Cómo ejecutarlo en local (dos terminales)

**1. Backend (`http://localhost:3000`)**

    cd backend
    npm install
    npm start          # o npm run dev (usa process.env.PORT si existe)

**2. Frontend (`http://localhost:5173`)**

    cd frontend
    npm install
    copy .env.example .env     # en Mac/Linux: cp .env.example .env
    npm run dev

El archivo `frontend/.env` debe contener `VITE_API_URL=http://localhost:3000/api`.

## Endpoints principales de la API (`/api`)

| Recurso | Método y ruta | Descripción |
| :--- | :--- | :--- |
| **Herramientas** | `GET /api/herramientas` | Lista herramientas (admite filtros `categoria`, `q`, `disponible`). |
| **Herramientas** | `GET /api/herramientas/:id` | Obtiene una herramienta por su identificador. |
| **Herramientas** | `POST /api/herramientas` | Crea una nueva herramienta validando sus campos. |
| **Herramientas** | `PUT /api/herramientas/:id` | Modifica una herramienta existente. |
| **Herramientas** | `DELETE /api/herramientas/:id` | Elimina una herramienta. |
| **Suscripciones** | `GET /api/suscripciones` | Devuelve el total de personas anotadas (`{ total }`). |
| **Suscripciones** | `GET /api/suscripciones/lista` | Lista todas las suscripciones (admite filtros `perfil` y `q`). |
| **Suscripciones** | `GET /api/suscripciones/:id` | Obtiene una suscripción por su UUID. |
| **Suscripciones** | `POST /api/suscripciones` | Registra una nueva suscripción (evita correos duplicados). |
| **Suscripciones** | `PUT /api/suscripciones/:id` | Modifica los datos de una suscripción existente. |
| **Suscripciones** | `DELETE /api/suscripciones/:id` | Elimina una suscripción. |

## Pruebas automáticas

    cd backend
    npm test

Ejecuta 22 pruebas automáticas sobre los endpoints (casos exitosos y manejo de errores `400`, `404`, `409` y `500`). También se incluye `backend/pruebas.http` para pruebas manuales.

## Documentación y capturas

- [API y endpoints](docs/API.md)
- [Arquitectura y flujo](docs/ARQUITECTURA.md)
- Capturas de escritorio y móvil en `docs/capturas/`

## Publicación

- **Backend:** Render (Root Directory `backend`, Start Command `npm start`).
- **Frontend:** Vercel / Netlify (Root Directory `frontend`, variable de entorno `VITE_API_URL` apuntando a `<URL_BACKEND>/api`). Sin `VITE_API_URL`, la aplicación funciona en modo demostración de solo lectura.

## Enlaces y Evolución por Etapas

- **Repositorio final (Integración Full Stack):** [https://github.com/JoshuaLiebheart-602/prog4-proyecto-anonimax-final](https://github.com/JoshuaLiebheart-602/prog4-proyecto-anonimax-final)
- **Prototipo UI/UX (Figma):** [https://www.figma.com/make/Wgc7l3TwJf04ijG8DCSI1z/AI-Legal-Document-Analyzer](https://www.figma.com/make/Wgc7l3TwJf04ijG8DCSI1z/AI-Legal-Document-Analyzer)
- **Versión estática desplegada (Etapa 3):** [https://horaciomiron.github.io/anonimax/](https://horaciomiron.github.io/anonimax/)
- **Repositorios de etapas previas:**
  - SafeData IA (Etapa 2): [https://github.com/JoshuaLiebheart-602/safedata](https://github.com/JoshuaLiebheart-602/safedata)
  - AnonimaX v2 (Etapa 3/4): [https://github.com/valentinortega1441/Anonimaxv2](https://github.com/valentinortega1441/Anonimaxv2)
  - Backend API REST (Etapa 5): [https://github.com/horaciomiron/anonimax-fullstack](https://github.com/horaciomiron/anonimax-fullstack)