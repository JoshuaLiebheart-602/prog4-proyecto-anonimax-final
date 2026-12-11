// Validación de los datos que llegan en POST y PUT.
// Cada función devuelve { errores, valores }: si «errores» está vacío, «valores» está
// limpio (con los espacios sobrantes quitados) y listo para guardar.
export const CATEGORIAS = ['texto', 'datos', 'web', 'documentos'];
export const PERFILES = ['Abogado/a', 'Contador/a', 'Recursos Humanos', 'Investigador/a', 'Estudiante', 'Otro'];

const esTexto = (v) => typeof v === 'string';

export function validarHerramienta(cuerpo) {
  const errores = [];
  const c = cuerpo && typeof cuerpo === 'object' && !Array.isArray(cuerpo) ? cuerpo : {};

  const titulo = esTexto(c.titulo) ? c.titulo.trim() : '';
  const ext = esTexto(c.ext) ? c.ext.trim() : '';
  const descripcion = esTexto(c.descripcion) ? c.descripcion.trim() : '';

  if (!titulo) errores.push('titulo es obligatorio y debe ser texto');
  else if (titulo.length < 3 || titulo.length > 60) errores.push('titulo debe tener entre 3 y 60 caracteres');

  if (!ext) errores.push('ext es obligatorio y debe ser texto (por ejemplo ".PDF")');
  else if (ext.length > 10) errores.push('ext no puede superar los 10 caracteres');

  if (!CATEGORIAS.includes(c.categoria)) errores.push(`categoria debe ser una de: ${CATEGORIAS.join(', ')}`);

  if (!descripcion) errores.push('descripcion es obligatoria y debe ser texto');
  else if (descripcion.length < 10 || descripcion.length > 200) errores.push('descripcion debe tener entre 10 y 200 caracteres');

  if (c.disponible !== undefined && typeof c.disponible !== 'boolean') errores.push('disponible debe ser verdadero o falso');

  return {
    errores,
    valores: { titulo, ext, categoria: c.categoria, descripcion, disponible: c.disponible ?? true },
  };
}

export function validarSuscripcion(cuerpo) {
  const errores = [];
  const c = cuerpo && typeof cuerpo === 'object' && !Array.isArray(cuerpo) ? cuerpo : {};

  const email = esTexto(c.email) ? c.email.trim() : '';
  if (!email) errores.push('email es obligatorio');
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errores.push('email no parece válido');

  if (!PERFILES.includes(c.perfil)) errores.push(`perfil debe ser una de: ${PERFILES.join(', ')}`);

  if (c.volumen !== undefined && c.volumen !== null) {
    if (!Number.isInteger(c.volumen) || c.volumen < 1 || c.volumen > 100000) errores.push('volumen debe ser un entero entre 1 y 100000');
  }

  if (c.fecha !== undefined && c.fecha !== null && c.fecha !== '') {
    if (!esTexto(c.fecha) || !/^\d{4}-\d{2}-\d{2}$/.test(c.fecha) || Number.isNaN(Date.parse(c.fecha))) errores.push('fecha debe tener formato AAAA-MM-DD');
    else if (c.fecha < new Date().toISOString().slice(0, 10)) errores.push('fecha no puede ser anterior a hoy');
  }

  if (c.acepto !== true) errores.push('acepto debe ser true: hay que aceptar para continuar');

  return {
    errores,
    valores: { email, perfil: c.perfil, volumen: c.volumen ?? null, fecha: c.fecha || null },
  };
}
