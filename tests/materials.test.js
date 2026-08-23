import test from "node:test";
import assert from "node:assert/strict";
import { MATERIALS } from "../src/data/materials.js";

test("초기 재료로 철과 나무를 보유한다", () => {
  assert.deepEqual(Object.keys(MATERIALS), ["iron", "wood"]);
  assert.equal(MATERIALS.iron.name, "철");
  assert.equal(MATERIALS.iron.quantity, 3);
  assert.equal(MATERIALS.wood.name, "나무");
  assert.equal(MATERIALS.wood.quantity, 2);
});

test("재료 데이터는 콘텐츠 로직에서 변경할 수 없다", () => {
  assert.equal(Object.isFrozen(MATERIALS), true);
  assert.equal(Object.isFrozen(MATERIALS.iron), true);
  assert.equal(Object.isFrozen(MATERIALS.wood), true);
});
