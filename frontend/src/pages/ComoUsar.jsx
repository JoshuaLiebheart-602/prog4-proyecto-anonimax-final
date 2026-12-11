import { PASOS, TIPOS_DATOS } from '../data/contenido.js'

export default function ComoUsar() {
  return (
    <>
      <section className="container page-head" aria-labelledby="titulo-guia">
        <p className="eyebrow">Guía rápida</p>
        <h1 id="titulo-guia">¿Cómo usar <em>AnonimaX</em>?</h1>
        <p className="lead">En cuatro pasos podés limpiar cualquier documento antes de compartirlo o subirlo a una herramienta de inteligencia artificial.</p>
      </section>

      <section className="container pb-5" aria-labelledby="titulo-pasos">
        <h2 id="titulo-pasos">Paso a paso</h2>
        <ol className="grid mb-3">
          {PASOS.map((paso, indice) => (
            <li key={paso.id} className="card">
              <p className="eyebrow">Paso {indice + 1}</p>
              <h3>{paso.titulo}</h3>
              <p>{paso.texto}</p>
            </li>
          ))}
        </ol>

        <h2>Datos que detecta automáticamente</h2>
        <ul className="grid">
          {TIPOS_DATOS.map((tipo) => (
            <li key={tipo.valor} className="card">
              <h3>{tipo.titulo}</h3>
              <p className="hint">{tipo.ayuda}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}