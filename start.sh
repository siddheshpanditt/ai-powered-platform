#!/bin/bash
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

# ── MySQL ──────────────────────────────────────────────────────────────────────
if ! mysql -u root -e "SELECT 1;" &>/dev/null 2>&1; then
  echo "[setup] Starting MySQL..."
  brew services start mysql
  sleep 3
fi

# ── Backend deps ───────────────────────────────────────────────────────────────
if [ ! -d "$ROOT/backend/node_modules" ]; then
  echo "[setup] Installing backend dependencies..."
  cd "$ROOT/backend" && npm install
fi

# ── .env ───────────────────────────────────────────────────────────────────────
if [ ! -f "$ROOT/backend/.env" ] && [ -f "$ROOT/backend/.env.example" ]; then
  echo "[setup] Copying backend .env.example → .env"
  cp "$ROOT/backend/.env.example" "$ROOT/backend/.env"
fi

# ── Prisma generate ────────────────────────────────────────────────────────────
if [ ! -d "$ROOT/backend/node_modules/.prisma/client" ]; then
  echo "[setup] Running prisma generate..."
  cd "$ROOT/backend" && npm run db:generate
fi

# ── Frontend deps ──────────────────────────────────────────────────────────────
if [ ! -d "$ROOT/frontend/node_modules" ]; then
  echo "[setup] Installing frontend dependencies..."
  cd "$ROOT/frontend" && npm install
fi

if [ ! -f "$ROOT/frontend/.env" ] && [ -f "$ROOT/frontend/.env.example" ]; then
  echo "[setup] Copying frontend .env.example → .env"
  cp "$ROOT/frontend/.env.example" "$ROOT/frontend/.env"
fi

# ── Root concurrently ──────────────────────────────────────────────────────────
if [ ! -d "$ROOT/node_modules" ]; then
  echo "[setup] Installing root dependencies..."
  cd "$ROOT" && npm install
fi

# ── Port check (non-destructive) ───────────────────────────────────────────────
for PORT in 5001 5173; do
  PID=$(lsof -nP -iTCP:$PORT -sTCP:LISTEN 2>/dev/null | awk 'NR==2{print $2}')
  if [ -n "$PID" ]; then
    CMD=$(ps -p "$PID" -o comm= 2>/dev/null)
    echo "[info] Port $PORT already in use by PID $PID ($CMD) — skipping, service may already be running"
  fi
done

# ── Start ──────────────────────────────────────────────────────────────────────
echo ""
echo "  Backend  → http://localhost:5001"
echo "  Frontend → http://localhost:5173"
echo ""
cd "$ROOT" && npm run dev
