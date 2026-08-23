import test from "node:test";
import assert from "node:assert/strict";
import { movePlayer, movementAppearance, movementVector, PLAYER, WORKSHOP } from "../src/player.js";

test("WASD 입력을 네 방향 벡터로 변환한다", () => {
  assert.deepEqual(movementVector(new Set(["w"])), { x: 0, y: -1 });
  assert.deepEqual(movementVector(new Set(["a"])), { x: -1, y: 0 });
  assert.deepEqual(movementVector(new Set(["s"])), { x: 0, y: 1 });
  assert.deepEqual(movementVector(new Set(["d"])), { x: 1, y: 0 });
});

test("대각선 이동 속도를 정규화한다", () => {
  const vector = movementVector(new Set(["w", "d"]));
  assert.ok(Math.abs(Math.hypot(vector.x, vector.y) - 1) < 1e-12);
});

test("이동 중 걷기 상태와 마지막 수평 방향을 유지한다", () => {
  assert.deepEqual(movementAppearance(new Set(["a"]), "right"), { moving: true, facing: "left" });
  assert.deepEqual(movementAppearance(new Set(["w"]), "left"), { moving: true, facing: "left" });
  assert.deepEqual(movementAppearance(new Set(), "left"), { moving: false, facing: "left" });
  assert.deepEqual(movementAppearance(new Set(["d"]), "left"), { moving: true, facing: "right" });
});

test("시간과 속도에 따라 플레이어를 이동한다", () => {
  assert.deepEqual(movePlayer({ x: 100, y: 100 }, new Set(["d"]), 0.5), { x: 190, y: 100 });
});

test("플레이어가 대장간 경계를 벗어나지 않는다", () => {
  assert.deepEqual(movePlayer({ x: 0, y: 0 }, new Set(["w", "a"]), 1), { x: 0, y: 0 });
  assert.deepEqual(
    movePlayer({ x: WORKSHOP.width, y: WORKSHOP.height }, new Set(["s", "d"]), 1),
    { x: WORKSHOP.width - PLAYER.size, y: WORKSHOP.height - PLAYER.size }
  );
});
