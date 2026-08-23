import test from "node:test";
import assert from "node:assert/strict";
import { NPCS } from "../src/data/npcs.js";
import { findVisitor } from "../src/visitor.js";

test("방문 중인 토마스의 NPC 데이터를 찾는다", () => {
  assert.deepEqual(findVisitor(NPCS, "thomas"), NPCS.thomas);
  assert.equal(NPCS.thomas.name, "토마스");
  assert.equal(NPCS.thomas.role, "모험가");
  assert.equal(NPCS.thomas.dialogue.length, 3);
});

test("등록되지 않은 방문자는 등장하지 않는다", () => {
  assert.equal(findVisitor(NPCS, "unknown"), null);
});
