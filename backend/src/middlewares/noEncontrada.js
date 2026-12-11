// Se ejecuta si ninguna ruta atendió el pedido: responde 404 en JSON (no una página de error).
export function noEncontrada(req, res) {
  res.status(404).json({ error: `La ruta ${req.method} ${req.originalUrl} no existe` });
}
