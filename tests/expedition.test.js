import test from "node:test";
import assert from "node:assert/strict";
import { startExpedition } from "../src/expedition.js";

test("장비를 받은 토마스가 숲 원정을 떠난다", () => {
  const thomas = {
    id: "thomas",
    name: "토마스",
    equipment: { id: "iron-sword", name: "철검" }
  };

  const result = startExpedition(thomas);

  assert.equal(result.departed, true);
  assert.deepEqual(result.npc.expedition, { status: "away", destination: "숲" });
  assert.equal(result.npc.equipment.name, "철검");
  assert.equal(result.message, "토마스이(가) 숲 원정을 떠났습니다.");
  assert.equal(thomas.expedition, undefined);
});

test("장비가 없으면 원정을 떠나지 않는다", () => {
  const thomas = { id: "thomas", name: "토마스" };
  const result = startExpedition(thomas);

  assert.equal(result.departed, false);
  assert.equal(result.npc, thomas);
  assert.equal(result.message, "토마스에게 원정 장비가 필요합니다.");
});

test("이미 원정 중인 NPC는 다시 출발하지 않는다", () => {
  const thomas = {
    id: "thomas",
    name: "토마스",
    equipment: { id: "iron-sword", name: "철검" },
    expedition: { status: "away", destination: "숲" }
  };
  const result = startExpedition(thomas);

  assert.equal(result.departed, false);
  assert.equal(result.npc, thomas);
});
