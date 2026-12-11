import { useEffect, useState } from 'react'
import { Cargando, ErrorCarga } from '../components/Estado.jsx'
import { PERFILES } from '../data/contenido.js'
import { api, hayApi } from '../lib/api.js'

const normalizar = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const hoyISO = () => new Date().toISOString().slice(0, 10)

const VACIO = {
  email: '',
  perfil: PERFILES[0],
  volumen: '',
  fecha: '',
  acepto: true,
}

export default function Suscripciones() {
  const [suscripciones, setSuscripciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)

  const [consulta, setConsulta] = useState('')
  const [perfilFiltro, setPerfilFiltro] = useState('todos')

  const [formulario, setFormulario] = useState(null)
  const [datos, setDatos] = useState(VACIO)
  const [erroresForm, setErroresForm] = useState({})
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState('')
  const [errorAccion, setErrorAccion] = useState('')

  useEffect(() => {
    const control = new AbortController()
    api.suscripciones.listar(control.signal)
      .then((lista) => { setSuscripciones(lista); setCargando(false) })
      .catch((e) => {
        if (e.name === 'AbortError') return
        setError(e.message || 'No pudimos cargar las suscripciones.')
        setCargando(false)
      })
    return () => control.abort()
  }, [intento])

  const reintentar = () => { setCargando(true); setError(''); setIntento((n) => n + 1) }

  const abrirNueva = () => {
    setAviso('')
    setErrorAccion('')
    setErroresForm({})
    setDatos(VACIO)
    setFormulario({})
  }

  const abrirEdicion = (s) => {
    setAviso('')
    setErrorAccion('')
    setErroresForm({})
    setDatos({
      email: s.email,
      perfil: s.perfil,
      volumen: s.volumen ?? '',
      fecha: s.fecha ?? '',
      acepto: true,
    })
    setFormulario(s)
  }

  const validar = () => {
    const err = {}
    const email = datos.email.trim()
    if (!email) err.email = 'El correo electrónico es obligatorio.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) err.email = 'Ingresá un correo válido (ej.: nombre@dominio.com).'

    if (!PERFILES.includes(datos.perfil)) err.perfil = 'Elegí un perfil válido.'

    if (datos.volumen !== '' && datos.volumen !== null) {
      const num = Number(datos.volumen)
      if (!Number.isInteger(num) || num < 1 || num > 100000) {
        err.volumen = 'El volumen debe ser un número entero entre 1 y 100.000.'
      }
    }

    if (datos.fecha && datos.fecha < hoyISO()) {
      err.fecha = 'La fecha no puede ser anterior a hoy.'
    }

    if (!datos.acepto) err.acepto = 'Tenés que aceptar para continuar.'

    setErroresForm(err)
    return Object.keys(err).length === 0
  }

  const guardar = async (e) => {
    e.preventDefault()
    setErrorAccion('')
    if (!validar()) return

    const payload = {
      email: datos.email.trim(),
      perfil: datos.perfil,
      volumen: datos.volumen === '' ? null : Number(datos.volumen),
      fecha: datos.fecha || null,
      acepto: true,
    }

    setGuardando(true)
    try {
      if (formulario.id) {
        const actualizada = await api.suscripciones.modificar(formulario.id, payload)
        setSuscripciones((lista) => lista.map((s) => (s.id === actualizada.id ? actualizada : s)))
        setAviso(`Se actualizaron los datos de «${actualizada.email}».`)
      } else {
        const res = await api.suscripciones.crear(payload)
        const creada = res.suscripcion ?? { id: res.id, ...payload }
        setSuscripciones((lista) => [...lista, creada])
        setAviso(`Se registró la suscripción de «${creada.email}».`)
      }
      setFormulario(null)
    } catch (err) {
      setErrorAccion(err.detalles?.[0] || err.message)
    } finally {
      setGuardando(false)
    }
  }

  const eliminar = async (s) => {
    if (!window.confirm(`¿Eliminar la suscripción de «${s.email}»?`)) return
    setErrorAccion('')
    try {
      await api.suscripciones.eliminar(s.id)
      setSuscripciones((lista) => lista.filter((item) => item.id !== s.id))
      setAviso(`Se eliminó «${s.email}».`)
    } catch (err) {
      setErrorAccion(err.message)
    }
  }

  const q = normalizar(consulta.trim())
  const visibles = suscripciones.filter((s) => {
    const coincidePerfil = perfilFiltro === 'todos' || s.perfil === perfilFiltro
    return coincidePerfil && normalizar(`${s.email} ${s.perfil}`).includes(q)
  })

  return (
    <>
      <section className="container page-head" aria-labelledby="titulo-susc">
        <p className="eyebrow">Suscripciones</p>
        <h1 id="titulo-susc">Avisos y <em>suscripciones</em></h1>
        <p className="lead">Administrá las personas anotadas para recibir novedades sobre soporte de nuevos formatos, OCR y mejoras de AnonimaX.</p>
      </section>

      <section className="container pb-5" aria-labelledby="titulo-lista-susc">
        <h2 id="titulo-lista-susc" className="visually-hidden">Lista de suscripciones</h2>

        <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
          <div className="field field--flush">
            <label htmlFor="buscar-susc">Buscar por correo o perfil</label>
            <input
              type="search"
              id="buscar-susc"
              placeholder="Ej.: investigador, @gmail.com…"
              autoComplete="off"
              value={consulta}
              onChange={(e) => setConsulta(e.target.value)}
            />
          </div>
          <fieldset className="chips" aria-label="Filtrar por perfil">
            <legend className="visually-hidden">Perfil</legend>
            <button className="chip" type="button" aria-pressed={perfilFiltro === 'todos'} onClick={() => setPerfilFiltro('todos')}>
              Todos
            </button>
            {PERFILES.map((p) => (
              <button key={p} className="chip" type="button" aria-pressed={perfilFiltro === p} onClick={() => setPerfilFiltro(p)}>
                {p}
              </button>
            ))}
          </fieldset>
        </form>

        {hayApi && !cargando && !error && !formulario && (
          <p className="mb-3">
            <button className="btn btn--primary" type="button" onClick={abrirNueva}>+ Nueva suscripción</button>
          </p>
        )}

        {formulario && (
          <form className="card mb-3" onSubmit={guardar} noValidate>
            <h2>{formulario.id ? 'Editar suscripción' : 'Nueva suscripción'}</h2>

            <div className="field">
              <label htmlFor="susc-email">Correo electrónico *</label>
              <input
                id="susc-email"
                type="email"
                value={datos.email}
                onChange={(e) => setDatos({ ...datos, email: e.target.value })}
                aria-invalid={Boolean(erroresForm.email)}
                required
              />
              {erroresForm.email && <p className="alert alert--error" role="alert">{erroresForm.email}</p>}
            </div>

            <div className="field">
              <label htmlFor="susc-perfil">Perfil profesional *</label>
              <select
                id="susc-perfil"
                value={datos.perfil}
                onChange={(e) => setDatos({ ...datos, perfil: e.target.value })}
              >
                {PERFILES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              {erroresForm.perfil && <p className="alert alert--error" role="alert">{erroresForm.perfil}</p>}
            </div>

            <div className="field">
              <label htmlFor="susc-volumen">Documentos estimados por mes (opcional)</label>
              <input
                id="susc-volumen"
                type="number"
                min="1"
                max="100000"
                value={datos.volumen}
                onChange={(e) => setDatos({ ...datos, volumen: e.target.value })}
                aria-invalid={Boolean(erroresForm.volumen)}
              />
              {erroresForm.volumen && <p className="alert alert--error" role="alert">{erroresForm.volumen}</p>}
            </div>

            <div className="field">
              <label htmlFor="susc-fecha">Fecha límite de aviso (opcional)</label>
              <input
                id="susc-fecha"
                type="date"
                min={hoyISO()}
                value={datos.fecha}
                onChange={(e) => setDatos({ ...datos, fecha: e.target.value })}
                aria-invalid={Boolean(erroresForm.fecha)}
              />
              {erroresForm.fecha && <p className="alert alert--error" role="alert">{erroresForm.fecha}</p>}
            </div>

            <div className="field">
              <label>
                <input
                  type="checkbox"
                  checked={datos.acepto}
                  onChange={(e) => setDatos({ ...datos, acepto: e.target.checked })}
                />{' '}
                Acepto recibir avisos de novedades de AnonimaX
              </label>
              {erroresForm.acepto && <p className="alert alert--error" role="alert">{erroresForm.acepto}</p>}
            </div>

            <div className="actions">
              <button className="btn btn--primary" type="submit" disabled={guardando}>
                {guardando ? 'Guardando…' : formulario.id ? 'Guardar cambios' : 'Crear suscripción'}
              </button>
              <button className="btn" type="button" onClick={() => setFormulario(null)}>Cancelar</button>
            </div>
          </form>
        )}

        <div role="status" aria-live="polite">
          {aviso && <p className="alert alert--ok">{aviso}</p>}
        </div>
        {errorAccion && <div className="alert alert--error mb-3" role="alert"><p>{errorAccion}</p></div>}

        {cargando && <Cargando texto="Cargando suscripciones…" />}
        {error && <ErrorCarga mensaje={error} onReintentar={reintentar} />}

        {!cargando && !error && (
          <>
            <p className="hint" role="status" aria-live="polite">
              {visibles.length} {visibles.length === 1 ? 'suscripción' : 'suscripciones'}
            </p>
            <ul className="grid">
              {visibles.map((s) => (
                <li key={s.id} className="card">
                  <p className="eyebrow">{s.perfil}</p>
                  <h3>{s.email}</h3>
                  <p className="hint">
                    {s.volumen ? `Volumen estimado: ${s.volumen} docs/mes` : 'Sin volumen estimado'}
                    {s.fecha ? ` · Aviso hasta: ${s.fecha}` : ''}
                  </p>
                  {hayApi && (
                    <div className="actions">
                      <button className="btn" type="button" onClick={() => abrirEdicion(s)}>Editar</button>
                      <button className="btn" type="button" onClick={() => eliminar(s)}>Eliminar</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            {visibles.length === 0 && (
              <div className="empty">
                <p><strong>No hay suscripciones para mostrar.</strong></p>
                <p className="hint">Agregá una nueva o cambiá el filtro de búsqueda.</p>
              </div>
            )}
          </>
        )}
      </section>
    </>
  )
}