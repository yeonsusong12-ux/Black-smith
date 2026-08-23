import test from "node:test";
import assert from "node:assert/strict";
import { giveEquipment } from "../src/equipment.js";

test("철검을 토마스에게 지급한다", () => {
  const sword = { id: "iron-sword", name: "철검" };
  const thomas = { id: "thomas", name: "토마스" };

  const result = giveEquipment(sword, thomas);

  assert.equal(result.given, true);
  assert.equal(result.item, null);
  assert.deepEqual(result.npc.equipment, sword);
  assert.equal(result.message, "토마스에게 철검을(를) 지급했습니다.");
  assert.equal(thomas.equipment, undefined);
});

test("제작한 장비가 없으면 지급하지 않는다", () => {
  const thomas = { id: "thomas", name: "토마스" };
  const result = giveEquipment(null, thomas);

  assert.equal(result.given, false);
  assert.equal(result.item, null);
  assert.equal(result.npc, thomas);
});

test("이미 장비가 있는 NPC에게 중복 지급하지 않는다", () => {
  const sword = { id: "iron-sword", name: "철검" };
  const thomas = { id: "thomas", name: "토마스", equipment: sword };
  const spareSword = { id: "iron-sword", name: "철검" };
  const result = giveEquipment(spareSword, thomas);

  assert.equal(result.given, false);
  assert.equal(result.item, spareSword);
  assert.equal(result.npc, thomas);
});
