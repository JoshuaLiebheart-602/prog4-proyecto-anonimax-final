// Manejo de errores centralizado. Express lo reconoce porque tiene CUATRO parámetros.
// Recibe cualquier error que ocurra en una ruta y responde siempre en JSON.
// eslint-disable-next-line no-unused-vars
export function errores(err, req, res, next) {
  // JSON mal escrito en el cuerpo del pedido: es culpa de quien lo envió (400), no del servidor
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo del pedido no es un JSON válido' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'El cuerpo del pedido es demasiado grande' });
  }

  if (process.env.REGISTRO !== 'off') console.error(err);     // el detalle queda en la consola del servidor…
  res.status(500).json({ error: 'Error interno del servidor' }); // …y el usuario no ve nada interno
}
