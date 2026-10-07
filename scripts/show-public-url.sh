#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
url="$(docker compose --env-file .env.public -f compose.public.yml logs tunnel 2>/dev/null | grep -Eo 'https://[-a-z0-9]+\.trycloudflare\.com' | tail -1 || true)"
if [[ -z "$url" ]]; then
  echo "실행 중인 공개 주소를 찾지 못했습니다. scripts/restart-public-tunnel.sh 를 실행해 주세요."
  exit 1
fi
echo "$url"
