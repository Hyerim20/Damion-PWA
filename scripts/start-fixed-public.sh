#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

python3 - <<'PY'
from pathlib import Path

path = Path('.env.public')
config = dict(
    line.split('=', 1)
    for line in path.read_text().splitlines()
    if '=' in line and not line.startswith('#')
)
missing = [key for key in ('NGROK_AUTHTOKEN', 'NGROK_DOMAIN') if not config.get(key, '').strip()]
if missing:
    raise SystemExit('ngrok 고정 주소 설정이 비어 있습니다: ' + ', '.join(missing))

domain = config['NGROK_DOMAIN'].strip().removeprefix('https://').removeprefix('http://').rstrip('/')
base_url = f'https://{domain}'
lines = path.read_text().splitlines()
replacement = f'PUBLIC_BASE_URL={base_url}'
for index, line in enumerate(lines):
    if line.startswith('PUBLIC_BASE_URL='):
        lines[index] = replacement
        break
else:
    lines.append(replacement)
path.write_text('\n'.join(lines) + '\n')
print(base_url)
PY

docker build -q -t damoim-public-web -f deploy/PublicWeb.Dockerfile deploy >/dev/null
docker compose --env-file .env.public -f compose.public.yml -f compose.fixed.yml up -d mysql redis backend web admin-web

for _ in {1..30}; do
  if curl -fsS http://localhost:8091/ >/dev/null 2>&1; then break; fi
  sleep 1
done
if ! curl -fsS http://localhost:8091/ >/dev/null 2>&1; then
  echo "사용자 웹 서버가 준비되지 않았습니다."
  exit 1
fi

docker compose --env-file .env.public -f compose.public.yml -f compose.fixed.yml up -d --no-deps --force-recreate backend tunnel

for _ in {1..30}; do
  if curl -fsS http://localhost:8091/api/events >/dev/null 2>&1; then break; fi
  sleep 1
done
if ! curl -fsS http://localhost:8091/api/events >/dev/null 2>&1; then
  echo "백엔드 연결이 완료되지 않았습니다."
  exit 1
fi

domain="$(awk -F= '$1 == "NGROK_DOMAIN" {print $2}' .env.public | tail -1)"
echo "고정 공개 주소: https://${domain}"

