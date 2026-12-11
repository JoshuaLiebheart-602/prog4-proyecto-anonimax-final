// Único lugar del frontend que habla con la API. Los componentes no escriben URLs:
// llaman a funciones como api.herramientas.crear(datos).
// La dirección sale de la variable de entorno VITE_API_URL (archivo .env).
const BASE = import.meta.env.VITE_API_URL

// ¿Hay una API configurada? Si no, la aplicación funciona en «modo demostración» (solo lectura).
export const hayApi = Boolean(BASE)

// Error con el mensaje que devolvió la API (o uno propio si no se pudo ni conectar)
export class ErrorApi extends Error {
  constructor(mensaje, { status = 0, detalles = [] } = {}) {
    super(mensaje)
    this.name = 'ErrorApi'
    this.status = status
    this.detalles = detalles
  }
}

async function pedir(ruta, { method = 'GET', cuerpo, signal } = {}) {
  if (!hayApi) throw new ErrorApi('La aplicación no está conectada a una API (falta VITE_API_URL).')

  let respuesta
  try {
    respuesta = await fetch(`${BASE}${ruta}`, {
      method,
      headers: cuerpo ? { 'Content-Type': 'application/json' } : undefined,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ErrorApi('No se pudo conectar con el servidor. Revisá que esté encendido.')
  }

  if (respuesta.status === 204) return null                 // 204 = sin contenido (así responde DELETE)
  const datos = await respuesta.json().catch(() => null)
  if (!respuesta.ok) {
    throw new ErrorApi(datos?.error ?? `El servidor respondió con el error ${respuesta.status}`, {
      status: respuesta.status,
      detalles: datos?.detalles ?? [],
    })
  }
  return datos
}

export const api = {
  herramientas: {
    async listar(signal) {
      if (hayApi) return pedir('/herramientas', { signal })
      // Modo demostración: se lee el JSON estático de la 4.1
      const respuesta = await fetch(`${import.meta.env.BASE_URL}data/herramientas.json`, { signal })
      if (!respuesta.ok) throw new ErrorApi(`No se pudo leer el archivo de datos (${respuesta.status})`)
      return respuesta.json()
    },
    crear: (datos) => pedir('/herramientas', { method: 'POST', cuerpo: datos }),
    modificar: (id, datos) => pedir(`/herramientas/${encodeURIComponent(id)}`, { method: 'PUT', cuerpo: datos }),
    eliminar: (id) => pedir(`/herramientas/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  },
  suscripciones: {
    listar: (signal) => pedir('/suscripciones/lista', { signal }),
    crear: (datos) => pedir('/suscripciones', { method: 'POST', cuerpo: datos }),
    modificar: (id, datos) => pedir(`/suscripciones/${encodeURIComponent(id)}`, { method: 'PUT', cuerpo: datos }),
    eliminar: (id) => pedir(`/suscripciones/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  },
}