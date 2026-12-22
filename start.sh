#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cleanup() {
  echo ""
  echo "Stopping PetCare Scheduler services..."
  kill "${BACKEND_PID:-}" "${FRONTEND_PID:-}" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

echo "Starting Spring Boot backend on http://localhost:8080 ..."
(cd "$ROOT_DIR/backend" && mvn spring-boot:run) &
BACKEND_PID=$!

echo "Starting React frontend on http://localhost:5173 ..."
npm --prefix "$ROOT_DIR/frontend" run dev &
FRONTEND_PID=$!

wait
