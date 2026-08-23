#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/env.sh"

if [[ "$LOOP_ENABLED" != "true" ]]; then
  echo "자동 개발 루프가 비활성화되어 있습니다. 8단계 이후에 활성화하세요."
  exit 0
fi

echo "자동 실행은 아직 구현하지 않았습니다. 먼저 수동 루프를 검증하세요."
exit 1
