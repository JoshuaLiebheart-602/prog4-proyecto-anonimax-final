// Controladores de «herramientas»: la lógica de cada operación del CRUD.
// Las rutas (routes/) solo dicen «esta URL llama a esta función».
import { actualizar, leer } from '../services/almacen.js';
import { validarHerramienta } from '../services/validaciones.js';

const NOMBRE = 'herramientas';
const sinTildes = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const nombreUrl = (s) => sinTildes(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'herramienta';

// Respuesta de error con la misma estructura en toda la API: { error, detalles? }
const datosInvalidos = (res, errores) => res.status(400).json({ error: 'Datos inválidos', detalles: errores });
const noEncontrada = (res, id) => res.status(404).json({ error: `No existe una herramienta con id «${id}»` });

// GET /api/herramientas?categoria=datos&q=word&disponible=true
export async function listar(req, res) {
  const { categoria, q, disponible } = req.query;
  let lista = await leer(NOMBRE);

  if (categoria) lista = lista.filter((h) => h.categoria === categoria);
  if (disponible === 'true' || disponible === 'false') lista = lista.filter((h) => h.disponible === (disponible === 'true'));
  if (q) {
    const buscado = sinTildes(String(q).trim());
    lista = lista.filter((h) => sinTildes(`${h.titulo} ${h.ext} ${h.descripcion} ${h.categoria}`).includes(buscado));
  }
  res.status(200).json(lista);
}

// GET /api/herramientas/:id
export async function obtener(req, res) {
  const herramienta = (await leer(NOMBRE)).find((h) => h.id === req.params.id);
  if (!herramienta) return noEncontrada(res, req.params.id);
  res.status(200).json(herramienta);
}

// POST /api/herramientas
export async function crear(req, res) {
  const { errores, valores } = validarHerramienta(req.body);
  if (errores.length) return datosInvalidos(res, errores);

  const nueva = await actualizar(NOMBRE, (lista) => {
    // El id sale del título («Hoja de cálculo» → «hoja-de-calculo»); si ya existe, se agrega -2, -3…
    const base = nombreUrl(valores.titulo);
    let id = base;
    for (let n = 2; lista.some((h) => h.id === id); n++) id = `${base}-${n}`;
    const herramienta = { id, ...valores };
    return { datos: [...lista, herramienta], resultado: herramienta };
  });
  res.status(201).location(`${req.baseUrl}/${nueva.id}`).json(nueva);
}

// PUT /api/herramientas/:id   (reemplaza los datos: hay que mandar todos los campos)
export async function modificar(req, res) {
  const { errores, valores } = validarHerramienta(req.body);
  if (errores.length) return datosInvalidos(res, errores);

  const modificada = await actualizar(NOMBRE, (lista) => {
    const posicion = lista.findIndex((h) => h.id === req.params.id);
    if (posicion === -1) return { datos: lista, resultado: null };
    const herramienta = { id: req.params.id, ...valores };        // el id nunca cambia
    return { datos: lista.map((h, i) => (i === posicion ? herramienta : h)), resultado: herramienta };
  });
  if (!modificada) return noEncontrada(res, req.params.id);
  res.status(200).json(modificada);
}

// DELETE /api/herramientas/:id
export async function eliminar(req, res) {
  const existia = await actualizar(NOMBRE, (lista) => {
    const quedan = lista.filter((h) => h.id !== req.params.id);
    return { datos: quedan, resultado: quedan.length !== lista.length };
  });
  if (!existia) return noEncontrada(res, req.params.id);
  res.status(204).end();                                           // 204 = salió bien, no hay nada para devolver
}
