// Punto de entrada: levanta el servidor.
import app from './app.js';

const PORT = process.env.PORT ?? 3000;     // el puerto se puede cambiar con la variable PORT

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
