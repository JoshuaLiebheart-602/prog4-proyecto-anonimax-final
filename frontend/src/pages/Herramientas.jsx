import { useEffect, useState } from 'react'
import TarjetaHerramienta from '../components/TarjetaHerramienta.jsx'
import FormularioHerramienta from '../components/FormularioHerramienta.jsx'
import { Cargando, ErrorCarga } from '../components/Estado.jsx'
import { api, hayApi } from '../lib/api.js'

const CATEGORIAS = [
  { id: 'todas', titulo: 'Todas' },
  { id: 'texto', titulo: 'Texto' },
  { id: 'datos', titulo: 'Datos' },
  { id: 'web', titulo: 'Web' },
  { id: 'documentos', titulo: 'Word y PDF' },
  { id: 'favoritas', titulo: 'Favoritas' },
]

const normalizar = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export default function Herramientas() {
  // Datos que vienen de la API propia y sus estados
  const [herramientas, setHerramientas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)

  // Interacción: búsqueda, filtro, favoritas
  const [consulta, setConsulta] = useState('')
  const [categoria, setCategoria] = useState('todas')
  const [favoritas, setFavoritas] = useState([])

  // CRUD: qué formulario está abierto (null, {} para crear, o la herramienta que se edita)
  const [formulario, setFormulario] = useState(null)
  const [aviso, setAviso] = useState('')
  const [errorAccion, setErrorAccion] = useState('')

  // LEER: GET /api/herramientas
  useEffect(() => {
    const control = new AbortController()
    api.herramientas.listar(control.signal)
      .then((datos) => { setHerramientas(datos); setCargando(false) })
      .catch((e) => {
        if (e.name === 'AbortError') return
        setError(e.message || 'No pudimos cargar las herramientas. Revisá tu conexión e intentá de nuevo.')
        setCargando(false)
      })
    return () => control.abort()
  }, [intento])

  const reintentar = () => { setCargando(true); setError(''); setIntento((n) => n + 1) }

  const alternarFavorita = (id) => {
    setFavoritas((actuales) => (actuales.includes(id) ? actuales.filter((f) => f !== id) : [...actuales, id]))
  }

  // CREAR (POST) o MODIFICAR (PUT): la lista se actualiza sin recargar la página
  const guardar = async (datos) => {
    setErrorAccion('')
    if (formulario.id) {
      const modificada = await api.herramientas.modificar(formulario.id, datos)
      setHerramientas((lista) => lista.map((h) => (h.id === modificada.id ? modificada : h)))
      setAviso(`Se guardaron los cambios de «${modificada.titulo}».`)
    } else {
      const creada = await api.herramientas.crear(datos)
      setHerramientas((lista) => [...lista, creada])
      setAviso(`Se creó «${creada.titulo}».`)
    }
    setFormulario(null)
  }

  // ELIMINAR (DELETE) con confirmación
  const eliminar = async (herramienta) => {
    if (!window.confirm(`¿Eliminar «${herramienta.titulo}»? Esta acción no se puede deshacer.`)) return
    setErrorAccion('')
    try {
      await api.herramientas.eliminar(herramienta.id)
      setHerramientas((lista) => lista.filter((h) => h.id !== herramienta.id))
      setFavoritas((f) => f.filter((id) => id !== herramienta.id))
      setAviso(`Se eliminó «${herramienta.titulo}».`)
    } catch (e) {
      setErrorAccion(e.message)
    }
  }

  const q = normalizar(consulta.trim())
  const visibles = herramientas.filter((h) => {
    const coincideCategoria = categoria === 'todas' || (categoria === 'favoritas' ? favoritas.includes(h.id) : h.categoria === categoria)
    return coincideCategoria && normalizar(`${h.titulo} ${h.ext} ${h.descripcion} ${h.categoria}`).includes(q)
  })

  return (
    <>
      <section className="container page-head" aria-labelledby="titulo-herr">
        <p className="eyebrow">Herramientas</p>
        <h1 id="titulo-herr">Elegí tu <em>herramienta</em></h1>
        <p className="lead">Cada tipo de archivo tiene su propia lectura: en un CSV se ocultan columnas enteras, en un JSON se respeta la estructura y en un Word se conserva el formato.</p>
      </section>

      <section className="container pb-5" aria-labelledby="titulo-lista">
        <h2 id="titulo-lista" className="visually-hidden">Lista de herramientas</h2>

        {!hayApi && (
          <div className="alert mb-3" role="status">
            <p><strong>Modo demostración.</strong> Esta versión no está conectada a un servidor: podés ver las herramientas, pero no crear, editar ni eliminar.</p>
          </div>
        )}

        <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
          <div className="field field--flush">
            <label htmlFor="buscar">Buscar herramienta</label>
            <input type="search" id="buscar" placeholder="Ej.: csv, planilla, word…" autoComplete="off"
              value={consulta} onChange={(e) => setConsulta(e.target.value)} />
          </div>
          <fieldset className="chips" aria-label="Filtrar por categoría">
            <legend className="visually-hidden">Categoría</legend>
            {CATEGORIAS.map((c) => (
              <button key={c.id} className="chip" type="button" aria-pressed={categoria === c.id} onClick={() => setCategoria(c.id)}>
                {c.titulo}{c.id === 'favoritas' ? ` (${favoritas.length})` : ''}
              </button>
            ))}
          </fieldset>
        </form>

        {hayApi && !cargando && !error && !formulario && (
          <p className="mb-3">
            <button className="btn btn--primary" type="button" onClick={() => { setAviso(''); setFormulario({}) }}>+ Nueva herramienta</button>
          </p>
        )}

        {formulario && (
          <div className="mb-3">
            <FormularioHerramienta key={formulario.id ?? 'nueva'} inicial={formulario.id ? formulario : null}
              onGuardar={guardar} onCancelar={() => setFormulario(null)} />
          </div>
        )}

        <div role="status" aria-live="polite">
          {aviso && <p className="alert alert--ok">{aviso}</p>}
        </div>
        {errorAccion && <div className="alert alert--error mb-3" role="alert"><p>{errorAccion}</p></div>}

        {cargando && <Cargando texto="Cargando herramientas…" />}
        {error && <ErrorCarga mensaje={error} onReintentar={reintentar} />}

        {!cargando && !error && (
          <>
            <p className="hint" role="status" aria-live="polite">
              {visibles.length} {visibles.length === 1 ? 'herramienta' : 'herramientas'}
            </p>
            <ul className="grid">
              {visibles.map((h) => (
                <li key={h.id}>
                  <TarjetaHerramienta herramienta={h} esFavorita={favoritas.includes(h.id)} onFavorito={alternarFavorita}
                    puedeEditar={hayApi} onEditar={(x) => { setAviso(''); setFormulario(x) }} onEliminar={eliminar} />
                </li>
              ))}
            </ul>
            {visibles.length === 0 && (
              <div className="empty">
                <p><strong>No encontramos herramientas con esa búsqueda.</strong></p>
                <p className="hint">Probá con otra palabra o elegí «Todas».</p>
              </div>
            )}
          </>
        )}
      </section>
    </>
  )
}
