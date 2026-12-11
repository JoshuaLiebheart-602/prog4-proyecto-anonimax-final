// Pruebas de la API: levantan el servidor en un puerto libre y le hacen pedidos reales.
// Usan una copia temporal de los datos, así que tu archivo src/data/ no se toca.
// Ejecutar con:  npm test
import assert from 'node:assert/strict';
import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const carpeta = await mkdtemp(path.join(tmpdir(), 'anonimax-'));
await cp(path.join(aqui, '..', 'src', 'data'), carpeta, { recursive: true });
process.env.DATA_DIR = carpeta;
process.env.REGISTRO = 'off';
const { default: app } = await import('../src/app.js');

let servidor;
let base;
before(async () => {
  servidor = app.listen(0);
  await new Promise((ok) => servidor.once('listening', ok));
  base = `http://127.0.0.1:${servidor.address().port}`;
});
after(async () => {
  servidor.close();
  await rm(carpeta, { recursive: true, force: true });
});

const pedir = async (ruta, opciones = {}) => {
  const res = await fetch(base + ruta, {
    ...opciones,
    headers: opciones.body ? { 'Content-Type': 'application/json' } : undefined,
    body: opciones.body && typeof opciones.body !== 'string' ? JSON.stringify(opciones.body) : opciones.body,
  });
  const texto = await res.text();
  return { status: res.status, cuerpo: texto ? JSON.parse(texto) : null, res };
};

const valida = { titulo: 'Hoja de cálculo', ext: '.XLSX', categoria: 'documentos', descripcion: 'Planillas de Excel con datos personales.' };

describe('salud y rutas inexistentes', () => {
  it('GET /api/salud → 200', async () => {
    const r = await pedir('/api/salud');
    assert.equal(r.status, 200);
    assert.deepEqual(r.cuerpo, { estado: 'ok' });
  });
  it('una ruta inexistente → 404 en JSON', async () => {
    const r = await pedir('/api/lo-que-sea');
    assert.equal(r.status, 404);
    assert.match(r.res.headers.get('content-type'), /json/);
    assert.ok(r.cuerpo.error);
  });
});

describe('herramientas: leer', () => {
  it('GET /api/herramientas → 200 con un array', async () => {
    const r = await pedir('/api/herramientas');
    assert.equal(r.status, 200);
    assert.ok(Array.isArray(r.cuerpo) && r.cuerpo.length >= 9);
  });
  it('filtra por categoria', async () => {
    const r = await pedir('/api/herramientas?categoria=datos');
    assert.ok(r.cuerpo.length > 0 && r.cuerpo.every((h) => h.categoria === 'datos'));
  });
  it('busca por texto, sin importar tildes ni mayúsculas', async () => {
    const r = await pedir('/api/herramientas?q=PLANILLA');
    assert.ok(r.cuerpo.some((h) => h.id === 'csv'));
  });
  it('GET /api/herramientas/:id → 200 con un objeto', async () => {
    const r = await pedir('/api/herramientas/pdf');
    assert.equal(r.status, 200);
    assert.equal(r.cuerpo.id, 'pdf');
  });
  it('GET con un id que no existe → 404', async () => {
    const r = await pedir('/api/herramientas/no-existe');
    assert.equal(r.status, 404);
    assert.ok(r.cuerpo.error);
  });
});

describe('herramientas: crear, modificar y eliminar', () => {
  let id;
  it('POST válido → 201 con la herramienta creada', async () => {
    const r = await pedir('/api/herramientas', { method: 'POST', body: valida });
    assert.equal(r.status, 201);
    assert.equal(r.cuerpo.id, 'hoja-de-calculo');
    assert.equal(r.cuerpo.disponible, true);
    assert.match(r.res.headers.get('location'), /hoja-de-calculo$/);
    id = r.cuerpo.id;
  });
  it('el mismo título genera otro id (no pisa al anterior)', async () => {
    const r = await pedir('/api/herramientas', { method: 'POST', body: valida });
    assert.equal(r.cuerpo.id, 'hoja-de-calculo-2');
  });
  it('POST sin campos obligatorios → 400 con detalles', async () => {
    const r = await pedir('/api/herramientas', { method: 'POST', body: { titulo: 'ab' } });
    assert.equal(r.status, 400);
    assert.equal(r.cuerpo.error, 'Datos inválidos');
    assert.ok(r.cuerpo.detalles.length >= 3);
  });
  it('POST con tipos incorrectos → 400', async () => {
    const r = await pedir('/api/herramientas', { method: 'POST', body: { ...valida, disponible: 'si', categoria: 'otra' } });
    assert.equal(r.status, 400);
  });
  it('POST con JSON mal escrito → 400 (no 500)', async () => {
    const r = await pedir('/api/herramientas', { method: 'POST', body: '{ esto no es json' });
    assert.equal(r.status, 400);
    assert.ok(r.cuerpo.error);
  });
  it('PUT válido → 200 con la herramienta modificada', async () => {
    const r = await pedir(`/api/herramientas/${id}`, { method: 'PUT', body: { ...valida, titulo: 'Excel', disponible: false } });
    assert.equal(r.status, 200);
    assert.equal(r.cuerpo.id, id);
    assert.equal(r.cuerpo.titulo, 'Excel');
    assert.equal((await pedir(`/api/herramientas/${id}`)).cuerpo.disponible, false);
  });
  it('PUT inválido → 400 y PUT de un id inexistente → 404', async () => {
    assert.equal((await pedir(`/api/herramientas/${id}`, { method: 'PUT', body: {} })).status, 400);
    assert.equal((await pedir('/api/herramientas/nada', { method: 'PUT', body: valida })).status, 404);
  });
  it('DELETE → 204 sin contenido, y después GET → 404', async () => {
    const r = await pedir(`/api/herramientas/${id}`, { method: 'DELETE' });
    assert.equal(r.status, 204);
    assert.equal(r.cuerpo, null);
    assert.equal((await pedir(`/api/herramientas/${id}`)).status, 404);
  });
  it('DELETE de un id inexistente → 404', async () => {
    assert.equal((await pedir('/api/herramientas/nada', { method: 'DELETE' })).status, 404);
  });
});

describe('persistencia', () => {
  it('varios pedidos a la vez no se pisan entre sí', async () => {
    const antes = (await pedir('/api/herramientas')).cuerpo.length;
    const respuestas = await Promise.all(
      Array.from({ length: 8 }, (_, n) => pedir('/api/herramientas', { method: 'POST', body: { ...valida, titulo: `Prueba ${n}` } })),
    );
    assert.ok(respuestas.every((r) => r.status === 201));
    assert.equal((await pedir('/api/herramientas')).cuerpo.length, antes + 8);
  });
});

describe('suscripciones (segundo recurso)', () => {
  const buena = { email: 'ana@ejemplo.com', perfil: 'Estudiante', acepto: true };
  it('POST válido → 201', async () => {
    const r = await pedir('/api/suscripciones', { method: 'POST', body: buena });
    assert.equal(r.status, 201);
    assert.ok(r.cuerpo.id);
  });
  it('el mismo correo otra vez → 409', async () => {
    assert.equal((await pedir('/api/suscripciones', { method: 'POST', body: buena })).status, 409);
  });
  it('datos inválidos → 400', async () => {
    const r = await pedir('/api/suscripciones', { method: 'POST', body: { email: 'x', perfil: 'Otro', acepto: false } });
    assert.equal(r.status, 400);
    assert.ok(r.cuerpo.detalles.length >= 2);
  });
  it('GET solo devuelve la cantidad, nunca los correos', async () => {
    const r = await pedir('/api/suscripciones');
    assert.equal(r.status, 200);
    assert.deepEqual(r.cuerpo, { total: 1 });
  });
});

describe('errores del servidor', () => {
  it('si el archivo de datos está dañado → 500 en JSON, sin detalles internos', async () => {
    await writeFile(path.join(carpeta, 'herramientas.json'), '{ archivo roto', 'utf8');
    const r = await pedir('/api/herramientas');
    assert.equal(r.status, 500);
    assert.deepEqual(r.cuerpo, { error: 'Error interno del servidor' });
  });
});
