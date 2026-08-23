import test from "node:test";
import assert from "node:assert/strict";
import { advanceExpedition, EXPEDITION_DURATION_HOURS, startExpedition } from "../src/expedition.js";

test("장비를 받은 토마스가 숲 원정을 떠난다", () => {
  const thomas = {
    id: "thomas",
    name: "토마스",
    equipment: { id: "iron-sword", name: "철검" }
  };

  const result = startExpedition(thomas);

  assert.equal(result.departed, true);
  assert.deepEqual(result.npc.expedition, { status: "away", destination: "숲", elapsedHours: 0 });
  assert.equal(result.npc.equipment.name, "철검");
  assert.equal(result.message, "토마스이(가) 숲 원정을 떠났습니다.");
  assert.equal(thomas.expedition, undefined);
});

test("원정 시간을 진행하면 토마스가 6시간 뒤 장비를 지닌 채 귀환한다", () => {
  const departed = startExpedition({
    id: "thomas",
    name: "토마스",
    equipment: { id: "iron-sword", name: "철검" }
  }).npc;

  const exploring = advanceExpedition(departed, 2);
  const returned = advanceExpedition(exploring.npc, 4);

  assert.equal(exploring.returned, false);
  assert.equal(exploring.npc.expedition.elapsedHours, 2);
  assert.equal(returned.returned, true);
  assert.equal(returned.npc.expedition.status, "returned");
  assert.equal(returned.npc.expedition.elapsedHours, EXPEDITION_DURATION_HOURS);
  assert.equal(returned.npc.equipment.name, "철검");
  assert.equal(returned.message, "토마스이(가) 숲 원정에서 돌아왔습니다.");
});

test("원정 중이 아니면 시간을 진행해도 상태를 바꾸지 않는다", () => {
  const thomas = { id: "thomas", name: "토마스" };
  const result = advanceExpedition(thomas, 2);

  assert.equal(result.returned, false);
  assert.equal(result.npc, thomas);
  assert.equal(result.message, "현재 원정 중인 모험가가 없습니다.");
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
