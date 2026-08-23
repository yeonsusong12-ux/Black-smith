# Last Blacksmith

「마을의 마지막 대장장이」의 핵심 재미를 작은 단위로 검증하는 게임 프로젝트입니다.

## 개발 방식

Codex의 각 새 세션은 `loop/PROMPT.md`를 읽고 `docs/STATUS.md`의 다음 작업 하나만 수행합니다. 현재는 자동 반복을 활성화하지 않고 수동 1회 루프를 검증합니다.

## 디렉터리

- `src/`: 실제 게임 소스 코드
- `data/`: NPC, 무기, 재료 데이터
- `docs/`: 기획, MVP 범위, 개발 상태 문서
- `docs/feedback/`: 사용자 피드백 수신함
- `loop/`: Codex 행동 규칙과 향후 반복 실행 설정
- `logs/`: 실행 및 개발 로그
- `tests/`: 테스트 코드

## 시작하기

## 실행

Node.js 18 이상에서 다음 명령을 실행하고 `http://localhost:4173`을 연다.

```text
npm start
```

WASD 키로 대장장이를 움직인다.

## 테스트

```text
npm test
```
