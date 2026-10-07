#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
python3 - <<'CHECK_MAIL'
from pathlib import Path
config = dict(line.split('=', 1) for line in Path('.env.public').read_text().splitlines() if '=' in line and not line.startswith('#'))
if config.get('EMAIL_DEV_MODE', 'false').lower() != 'true':
    missing = [key for key in ('MAIL_USERNAME', 'MAIL_PASSWORD', 'MAIL_FROM') if not config.get(key, '').strip()]
    if missing:
        raise SystemExit('공개 메일 설정이 비어 있어 터널을 재시작하지 않았습니다: ' + ', '.join(missing))
CHECK_MAIL
# Bake the public-only Nginx policy into a tiny derived image. A bind-mounted
# config can become unreadable during `nginx -s reload` on Docker Desktop/macOS.
docker build -q -t damoim-public-web -f deploy/PublicWeb.Dockerfile deploy >/dev/null
docker compose --env-file .env.public -f compose.public.yml up -d mysql redis backend web admin-web
for _ in {1..30}; do
  if curl -fsS http://localhost:8091/ >/dev/null 2>&1; then break; fi
  sleep 1
done
if ! curl -fsS http://localhost:8091/ >/dev/null 2>&1; then
  echo "공개 웹 서버가 준비되지 않았습니다. docker compose 로그를 확인해 주세요."
  exit 1
fi
docker compose --env-file .env.public -f compose.public.yml up -d --no-deps --force-recreate tunnel
echo "새 주소를 발급하는 중입니다..."
for _ in {1..20}; do
  url="$(docker compose --env-file .env.public -f compose.public.yml logs tunnel 2>/dev/null | grep -Eo 'https://[-a-z0-9]+\.trycloudflare\.com' | tail -1 || true)"
  if [[ -n "$url" ]]; then
    python3 - "$url" <<'PY'
from pathlib import Path
import sys

path = Path('.env.public')
lines = path.read_text().splitlines()
replacement = f'PUBLIC_BASE_URL={sys.argv[1]}'
for index, line in enumerate(lines):
    if line.startswith('PUBLIC_BASE_URL='):
        lines[index] = replacement
        break
else:
    lines.append(replacement)
path.write_text('\n'.join(lines) + '\n')
PY
    docker compose --env-file .env.public -f compose.public.yml up -d --no-deps --force-recreate backend >/dev/null
    docker compose --env-file .env.public -f compose.public.yml exec -T web nginx -s reload >/dev/null
    docker compose --env-file .env.public -f compose.public.yml exec -T admin-web nginx -s reload >/dev/null
    for _ in {1..30}; do
      if curl -fsS http://localhost:8091/api/events >/dev/null 2>&1; then break; fi
      sleep 1
    done
    if ! curl -fsS http://localhost:8091/api/events >/dev/null 2>&1; then
      echo "백엔드 재연결이 완료되지 않았습니다. docker compose 로그를 확인해 주세요."
      exit 1
    fi
    echo "$url"
    exit 0
  fi
  sleep 1
done
echo "주소 발급이 늦어지고 있습니다. 잠시 후 scripts/show-public-url.sh 를 실행해 주세요."
exit 1
