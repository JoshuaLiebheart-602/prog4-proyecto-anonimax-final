// Persistencia en archivos JSON, con fs/promises (módulo nativo de Node).
// Cada recurso vive en su archivo dentro de src/data/. Los cambios se guardan en el
// disco, así que siguen ahí aunque se reinicie el servidor.
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
// DATA_DIR permite usar otra carpeta (las pruebas usan una temporal para no tocar tus datos)
const carpeta = process.env.DATA_DIR ?? path.join(aqui, '..', 'data');
const rutaDe = (nombre) => path.join(carpeta, `${nombre}.json`);

export async function leer(nombre) {
  try {
    return JSON.parse(await readFile(rutaDe(nombre), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return [];   // el archivo todavía no existe: no hay datos
    throw error;
  }
}

// Si dos pedidos llegan a la vez y los dos leen–modifican–escriben, uno pisaría al otro.
// La «cola» los hace de a uno: cada operación espera a que termine la anterior.
let cola = Promise.resolve();

// actualizar(nombre, fn): lee los datos, le pasa la lista a fn(lista) y guarda lo que fn devuelva.
// fn devuelve { datos, resultado }: «datos» se guarda y «resultado» se le devuelve a quien llamó.
export function actualizar(nombre, fn) {
  const tarea = cola.then(async () => {
    const lista = await leer(nombre);
    const { datos, resultado } = await fn(lista);
    await mkdir(carpeta, { recursive: true });
    const temporal = `${rutaDe(nombre)}.tmp`;
    await writeFile(temporal, JSON.stringify(datos, null, 2), 'utf8');
    await rename(temporal, rutaDe(nombre));      // se reemplaza de una vez: nunca queda un archivo a medias
    return resultado;
  });
  cola = tarea.catch(() => {});                  // un error no frena los pedidos siguientes
  return tarea;
}
