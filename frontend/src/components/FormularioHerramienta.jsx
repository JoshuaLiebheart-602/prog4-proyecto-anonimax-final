import { useState } from 'react'
import Campo from './Campo.jsx'
import { CATEGORIAS_HERRAMIENTA } from '../data/contenido.js'

// Formulario controlado para crear o editar una herramienta.
// Sirve para las dos cosas: si recibe «inicial» está editando, si no, está creando.
// Valida en el navegador y además muestra los errores que devuelve la API (por ejemplo, un 400).
const VACIO = { titulo: '', ext: '', categoria: '', descripcion: '', disponible: true }

function validar(v) {
  const errores = {}
  const titulo = v.titulo.trim()
  if (!titulo) errores.titulo = 'Escribí un título.'
  else if (titulo.length < 3 || titulo.length > 60) errores.titulo = 'El título debe tener entre 3 y 60 caracteres.'
  if (!v.ext.trim()) errores.ext = 'Escribí la extensión, por ejemplo .PDF'
  else if (v.ext.trim().length > 10) errores.ext = 'Máximo 10 caracteres.'
  if (!v.categoria) errores.categoria = 'Elegí una categoría.'
  const descripcion = v.descripcion.trim()
  if (!descripcion) errores.descripcion = 'Escribí una descripción.'
  else if (descripcion.length < 10 || descripcion.length > 200) errores.descripcion = 'La descripción debe tener entre 10 y 200 caracteres.'
  return errores
}

export default function FormularioHerramienta({ inicial, onGuardar, onCancelar }) {
  const editando = Boolean(inicial)
  const [valores, setValores] = useState(
    inicial ? { titulo: inicial.titulo, ext: inicial.ext, categoria: inicial.categoria, descripcion: inicial.descripcion, disponible: inicial.disponible } : VACIO,
  )
  const [errores, setErrores] = useState({})
  const [errorApi, setErrorApi] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const cambiar = (e) => {
    const { name, type, value, checked } = e.target
    const nuevo = { ...valores, [name]: type === 'checkbox' ? checked : value }
    setValores(nuevo)
    if (errores[name]) setErrores({ ...errores, [name]: validar(nuevo)[name] })
  }

  const enviar = async (e) => {
    e.preventDefault()
    setErrorApi(null)
    const nuevos = validar(valores)
    setErrores(nuevos)
    const primero = Object.keys(nuevos)[0]
    if (primero) { e.target.elements[primero].focus(); return }

    setEnviando(true)
    try {
      await onGuardar({ ...valores, titulo: valores.titulo.trim(), ext: valores.ext.trim(), descripcion: valores.descripcion.trim() })
    } catch (error) {
      setErrorApi(error)          // la API respondió con un error: se muestra tal cual
      setEnviando(false)
    }
  }

  const props = (campo) => ({
    id: campo, name: campo, onChange: cambiar,
    'aria-invalid': errores[campo] ? 'true' : undefined,
    'aria-describedby': `error-${campo}`,
  })

  return (
    <form className="form" onSubmit={enviar} noValidate aria-labelledby="titulo-formulario-herramienta">
      <h3 id="titulo-formulario-herramienta">{editando ? `Editar «${inicial.titulo}»` : 'Nueva herramienta'}</h3>
      <div className="form-grid">
        <Campo id="titulo" etiqueta="Título" error={errores.titulo}>
          <input type="text" value={valores.titulo} {...props('titulo')} />
        </Campo>
        <Campo id="ext" etiqueta="Extensión" error={errores.ext}>
          <input type="text" placeholder=".PDF" value={valores.ext} {...props('ext')} />
        </Campo>
        <Campo id="categoria" etiqueta="Categoría" error={errores.categoria}>
          <select value={valores.categoria} {...props('categoria')}>
            <option value="">Elegí una opción</option>
            {CATEGORIAS_HERRAMIENTA.map((c) => <option key={c.valor} value={c.valor}>{c.titulo}</option>)}
          </select>
        </Campo>
        <div className="field">
          <label className="choice" htmlFor="disponible">
            <input type="checkbox" checked={valores.disponible} {...props('disponible')} />
            <span>Disponible para usar</span>
          </label>
        </div>
        <Campo id="descripcion" etiqueta="Descripción" error={errores.descripcion} completo>
          <textarea rows="3" value={valores.descripcion} {...props('descripcion')} />
        </Campo>
      </div>

      {errorApi && (
        <div className="alert alert--error" role="alert">
          <p><strong>{errorApi.message}</strong></p>
          {errorApi.detalles?.length > 0 && <ul>{errorApi.detalles.map((d) => <li key={d}>{d}</li>)}</ul>}
        </div>
      )}

      <div className="actions">
        <button className="btn btn--primary" type="submit" disabled={enviando}>
          {enviando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear herramienta'}
        </button>
        <button className="btn btn--ghost" type="button" onClick={onCancelar} disabled={enviando}>Cancelar</button>
      </div>
    </form>
  )
}

