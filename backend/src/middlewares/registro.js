// Middleware propio: escribe en la consola el método, la ruta, el código de respuesta
// y cuánto tardó cada pedido. Ejemplo:  2026-11-04T09:12:01.000Z GET /api/herramientas -> 200 (3 ms)
export function registro(req, res, next) {
  const inicio = Date.now();
  // «finish» se dispara cuando la respuesta ya se envió: ahí conocemos el código de estado
  res.on('finish', () => {
    if (process.env.REGISTRO === 'off') return;
    console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - inicio} ms)`);
  });
  next();                       // sin next() el pedido quedaría colgado acá
}
