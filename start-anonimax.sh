#!/bin/bash

# Obtener la ruta absoluta donde está este script
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Función para cerrar backend y frontend juntos al salir (Ctrl+C)
limpiar() {
    echo ""
    echo "Deteniendo servidores..."
    kill $PID_BACK $PID_FRONT 2>/dev/null
    exit 0
}
trap limpiar SIGINT SIGTERM

echo "=== 1. Preparando Backend ==="
cd "$DIR/backend" || exit
[ ! -d "node_modules" ] && npm install
npm start &
PID_BACK=$!

echo "=== 2. Preparando Frontend ==="
cd "$DIR/frontend" || exit
[ ! -f ".env" ] && cp .env.example .env
[ ! -d "node_modules" ] && npm install

# Inicia Vite y abre el navegador automáticamente (--open)
npm run dev -- --open &
PID_FRONT=$!

echo "=== Servidores activos. Presioná Ctrl+C para cerrar todo ==="
wait