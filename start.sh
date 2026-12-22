#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CLEANING_UP=0

kill_tree() {
  local pid="$1"
  local child
  for child in $(pgrep -P "$pid" 2>/dev/null || true); do
    kill_tree "$child"
  done
  kill "$pid" 2>/dev/null || true
}

cleanup() {
  if [[ "$CLEANING_UP" -eq 1 ]]; then
    return
  fi
  CLEANING_UP=1
  trap - EXIT INT TERM
  echo ""
  echo "Stopping PetCare Scheduler services..."
  if [[ -n "${BACKEND_PID:-}" ]]; then
    kill_tree "$BACKEND_PID"
  fi
  if [[ -n "${FRONTEND_PID:-}" ]]; then
    kill_tree "$FRONTEND_PID"
  fi
  wait 2>/dev/null || true
}
trap cleanup EXIT INT TERM

echo "Starting Spring Boot backend on http://localhost:8080 ..."
(cd "$ROOT_DIR/backend" && exec mvn spring-boot:run) &
BACKEND_PID=$!

echo "Starting React frontend on http://localhost:5173 ..."
(cd "$ROOT_DIR/frontend" && exec npm run dev) &
FRONTEND_PID=$!

echo ""
echo "Open the Web App:   http://localhost:5173"
echo "Open Swagger Docs:  http://localhost:8080/swagger-ui.html"
echo ""

wait
