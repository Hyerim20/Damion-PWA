#!/usr/bin/env bash
# 사용법: bash admin-access.sh open   (심사 기간: /admin 을 추가 비밀번호 뒤에서 공개)
#        bash admin-access.sh close  (평소: 공개 주소에서 /admin 차단)
set -euo pipefail
cd "$(dirname "$0")"
case "${1:-}" in
  open)  cp nginx/admin-open.conf nginx/default.conf ;;
  close) cp nginx/admin-closed.conf nginx/default.conf ;;
  *) echo "open 또는 close 를 입력하세요"; exit 1 ;;
esac
sudo docker compose --env-file .env exec -T web nginx -t && sudo docker compose --env-file .env exec -T web nginx -s reload
echo "관리자 공개 상태: $1"
