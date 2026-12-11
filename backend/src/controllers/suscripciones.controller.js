import { randomUUID } from 'node:crypto';
import { actualizar, leer } from '../services/almacen.js';
import { PERFILES, validarSuscripcion } from '../services/validaciones.js';

const NOMBRE = 'suscripciones';
const sinTildes = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const datosInvalidos = (res, errores) => res.status(400).json({ error: 'Datos inválidos', detalles: errores });
const noEncontrada = (res, id) => res.status(404).json({ error: `No existe una suscripción con id «${id}»` });

// GET /api/suscripciones → { total: 3 }
export async function contar(req, res) {
  const lista = await leer(NOMBRE);
  res.status(200).json({ total: lista.length });
}

// GET /api/suscripciones/lista?perfil=...&q=...
export async function listar(req, res) {
  const { perfil, q } = req.query;
  let lista = await leer(NOMBRE);

  if (perfil && PERFILES.includes(perfil)) {
    lista = lista.filter((s) => s.perfil === perfil);
  }
  if (q) {
    const buscado = sinTildes(String(q).trim());
    lista = lista.filter((s) => sinTildes(`${s.email} ${s.perfil}`).includes(buscado));
  }
  res.status(200).json(lista);
}

// GET /api/suscripciones/:id
export async function obtener(req, res) {
  const suscripcion = (await leer(NOMBRE)).find((s) => s.id === req.params.id);
  if (!suscripcion) return noEncontrada(res, req.params.id);
  res.status(200).json(suscripcion);
}

// POST /api/suscripciones
export async function crear(req, res) {
  const { errores, valores } = validarSuscripcion(req.body);
  if (errores.length) return datosInvalidos(res, errores);

  const nueva = await actualizar(NOMBRE, (lista) => {
    if (lista.some((s) => s.email.toLowerCase() === valores.email.toLowerCase())) {
      return { datos: lista, resultado: null };
    }
    const suscripcion = { id: randomUUID(), ...valores, creadaEn: new Date().toISOString() };
    return { datos: [...lista, suscripcion], resultado: suscripcion };
  });
  if (!nueva) return res.status(409).json({ error: 'Ese correo ya está anotado' });
  res.status(201).json({ id: nueva.id, mensaje: 'Te anotamos para avisarte', suscripcion: nueva });
}

// PUT /api/suscripciones/:id
export async function modificar(req, res) {
  const { errores, valores } = validarSuscripcion({ ...req.body, acepto: true });
  if (errores.length) return datosInvalidos(res, errores);

  const resultado = await actualizar(NOMBRE, (lista) => {
    const posicion = lista.findIndex((s) => s.id === req.params.id);
    if (posicion === -1) return { datos: lista, resultado: { estado: 'no_encontrada' } };

    const duplicado = lista.some(
      (s) => s.id !== req.params.id && s.email.toLowerCase() === valores.email.toLowerCase()
    );
    if (duplicado) return { datos: lista, resultado: { estado: 'duplicado' } };

    const actualizada = { ...lista[posicion], ...valores };
    return {
      datos: lista.map((s, i) => (i === posicion ? actualizada : s)),
      resultado: { estado: 'ok', datos: actualizada },
    };
  });

  if (resultado.estado === 'no_encontrada') return noEncontrada(res, req.params.id);
  if (resultado.estado === 'duplicado') return res.status(409).json({ error: 'Ese correo ya está anotado' });
  res.status(200).json(resultado.datos);
}

// DELETE /api/suscripciones/:id
export async function eliminar(req, res) {
  const existia = await actualizar(NOMBRE, (lista) => {
    const quedan = lista.filter((s) => s.id !== req.params.id);
    return { datos: quedan, resultado: quedan.length !== lista.length };
  });
  if (!existia) return noEncontrada(res, req.params.id);
  res.status(204).end();
}