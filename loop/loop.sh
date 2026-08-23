#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/env.sh"

if [[ "$LOOP_ENABLED" != "true" ]]; then
  echo "자동 개발 루프가 비활성화되어 있습니다."
  exit 0
fi

PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
LOG_DIR="$PROJECT_DIR/logs"
PROMPT='loop/PROMPT.md를 읽고 자율 개발 루프 한 바퀴만 수행해. STATUS.md의 다음 작업 하나만 구현하고, 테스트와 실제 실행 검증을 마친 뒤 STATUS.md를 갱신해. 자동 실행 샌드박스에서는 Git commit을 시도하지 마. 바깥의 검증된 실행기가 커밋한다. 작업이 끝나면 종료해.'

mkdir -p "$LOG_DIR"
cd "$PROJECT_DIR"

has_pending_feedback() {
  awk '
    /^## 미처리/ { in_pending = 1; next }
    /^## / { in_pending = 0 }
    in_pending && /^- / && $0 !~ /^- (현재 )?없음[.]?$/ { found = 1 }
    END { exit(found ? 0 : 1) }
  ' docs/feedback/INBOX.md
}

if ! command -v codex >/dev/null 2>&1; then
  echo "codex CLI를 찾을 수 없습니다."
  exit 1
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "작업 트리가 깨끗하지 않습니다. 기존 변경을 먼저 처리하세요."
  git status --short
  exit 1
fi

for ((loop_number = 1; loop_number <= MAX_LOOPS; loop_number++)); do
  if ! has_pending_feedback; then
    echo "미처리 피드백이 없어 루프를 종료합니다."
    exit 0
  fi

  timestamp="$(date +'%Y%m%d-%H%M%S')"
  log_file="$LOG_DIR/loop-${timestamp}-${loop_number}.log"
  before_commit="$(git rev-parse HEAD)"

  echo "[$loop_number/$MAX_LOOPS] 새 Codex 세션 시작"
  set +e
  codex --ask-for-approval "$CODEX_APPROVAL_POLICY" exec --ephemeral --cd "$PROJECT_DIR" \
    --sandbox "$CODEX_SANDBOX" --color never "$PROMPT" 2>&1 | tee "$log_file"
  codex_status=${PIPESTATUS[0]}
  set -e

  if ((codex_status != 0)); then
    echo "Codex 세션이 실패했습니다. 로그: $log_file"
    exit "$codex_status"
  fi

  after_commit="$(git rev-parse HEAD)"
  if [[ "$before_commit" != "$after_commit" ]]; then
    echo "샌드박스 세션이 예상 밖의 커밋을 만들었습니다. 연쇄 실행을 중단합니다."
    exit 1
  fi

  if [[ -z "$(git status --porcelain)" ]]; then
    echo "세션이 변경을 남기지 않아 진행 여부를 확인할 수 없습니다."
    exit 1
  fi

  if git diff --quiet -- docs/STATUS.md; then
    echo "STATUS.md가 갱신되지 않았습니다. 연쇄 실행을 중단합니다."
    exit 1
  fi

  npm.cmd test
  git diff --check
  git add -A
  git commit -m "loop: complete autonomous task ${loop_number}"
  echo "[$loop_number/$MAX_LOOPS] 완료: $(git log -1 --pretty=%s)"

  if ((loop_number < MAX_LOOPS)); then
    sleep "$LOOP_DELAY"
  fi
done

echo "최대 루프 횟수 $MAX_LOOPS회에 도달했습니다."
