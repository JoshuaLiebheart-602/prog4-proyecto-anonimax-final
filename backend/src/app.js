// Arma la aplicación Express: middlewares, rutas y manejo de errores.
// Está separada de index.js para poder probarla sin abrir un puerto de verdad.
import cors from 'cors';
import express from 'express';
import { errores } from './middlewares/errores.js';
import { noEncontrada } from './middlewares/noEncontrada.js';
import { registro } from './middlewares/registro.js';
import herramientasRoutes from './routes/herramientas.routes.js';
import suscripcionesRoutes from './routes/suscripciones.routes.js';

const app = express();

// El ORDEN importa: Express recorre los middlewares de arriba hacia abajo
app.use(registro);                         // 1. anota cada pedido
app.use(cors());                           // 2. permite que el frontend (otro puerto) hable con la API
app.use(express.json());                   // 3. convierte el cuerpo JSON en req.body

app.get('/api/salud', (req, res) => {
  res.json({ estado: 'ok' });
});
app.use('/api/herramientas', herramientasRoutes);
app.use('/api/suscripciones', suscripcionesRoutes);

app.use(noEncontrada);                     // si nada respondió: 404 en JSON
app.use(errores);                          // al final de todo: errores → 500 en JSON

export default app;
