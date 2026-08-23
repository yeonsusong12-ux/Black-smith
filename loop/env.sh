#!/usr/bin/env bash

# 자동 루프 안전 설정. MAX_LOOPS는 상한이며 종료 조건에 도달하면 더 일찍 멈춘다.
LOOP_ENABLED=true
MAX_LOOPS=20
LOOP_DELAY=3
CODEX_SANDBOX="workspace-write"
CODEX_APPROVAL_POLICY="never"
