#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p product-video/.work
work="$PWD/product-video/.work"
ui_port=55173
api_port=53010
container=''
ui_pid=''
api_pid=''

stop_demo() {
  for pid in "$ui_pid" "$api_pid"; do
    if [[ -n "$pid" ]]; then kill "$pid" 2>/dev/null || true; fi
  done
  if [[ -n "$container" ]]; then docker stop "$container" >/dev/null; fi
}
trap stop_demo EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

# Abort before starting anything if either dedicated app port is in use.
node - "$ui_port" "$api_port" <<'JS'
const { createServer } = require('node:net')
for (const port of process.argv.slice(2)) {
  const server = createServer()
  server.listen(Number(port), '127.0.0.1', () => server.close())
}
JS

container=$(docker run --rm -d -e POSTGRES_DB=maytu_tour -e POSTGRES_USER=maytu_tour \
  -e POSTGRES_PASSWORD=local-video-only -p 127.0.0.1::5432 \
  --tmpfs /var/lib/postgresql/data postgres:16-alpine)
for attempt in {1..60}; do
  if docker exec "$container" pg_isready -h 127.0.0.1 -U maytu_tour -d maytu_tour >/dev/null; then break; fi
  sleep .3
done
docker exec "$container" pg_isready -h 127.0.0.1 -U maytu_tour -d maytu_tour
db_port=$(docker port "$container" 5432/tcp)
export DATABASE_URL="postgres://maytu_tour:local-video-only@${db_port}/maytu_tour"
export DATABASE_ADMIN_URL="$DATABASE_URL" DATABASE_SSL=false NODE_ENV=development
export CAMPING_KEY=la-izuelina DB_SCHEMA=camping_private USER_PASSWORD=maytu-tour-local-demo
export TOUR_UI="http://127.0.0.1:$ui_port" TOUR_API="http://127.0.0.1:$api_port"
export ALLOWED_ORIGIN="$TOUR_UI" HOST=127.0.0.1 PORT="$api_port"
export VITE_ENABLE_MOCKS=false VITE_API_URL="$TOUR_API/api"

pnpm db:migrate
pnpm db:seed
pnpm user -- create --username=tour-demo --name=Lucía
pnpm db:seed:demo
# Keep the two arrivals used in this tour and clear their demo document fields.
docker exec -i "$container" psql -v ON_ERROR_STOP=1 -U maytu_tour -d maytu_tour <<'SQL'
UPDATE camping_private.campings SET name = 'Refugio Los Alisos';
DELETE FROM camping_private.stays
WHERE closed_at IS NOT NULL OR responsible_name NOT IN ('Laura Méndez', 'Rodrigo Salazar');
UPDATE camping_private.stays SET document = '';
SQL

node api/dist/main.js >"$work/api.log" 2>&1 &
api_pid=$!
(cd ui && exec node node_modules/vite/bin/vite.js --host 127.0.0.1 --port "$ui_port" --strictPort) >"$work/ui.log" 2>&1 &
ui_pid=$!
wait_for() {
  for attempt in {1..60}; do
    kill -0 "$2" || return 1
    if curl -fsS "$1" >/dev/null 2>&1; then return 0; fi
    sleep .3
  done
  return 1
}
wait_for "$TOUR_UI" "$ui_pid" || { cat "$work/ui.log"; exit 1; }
wait_for "$TOUR_API/api/openapi.json" "$api_pid" || { cat "$work/api.log"; exit 1; }

cd product-video
npm run capture
stop_demo
container=''
ui_pid=''
api_pid=''
if [[ "${1:-}" != --capture-only ]]; then npm run render; fi
