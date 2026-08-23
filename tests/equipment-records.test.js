import test from "node:test";
import assert from "node:assert/strict";
import { equipmentRecord, giveEquipment } from "../src/equipment.js";

test("장비 기록에서 사용자·원정·처치·특성을 요약한다", () => {
  const given = giveEquipment({
    id: "fang-sword",
    name: "송곳니 검",
    hiddenTrait: { id: "wolf-instinct", discovered: true, name: "늑대의 본능", description: "첫 공격이 날카로워집니다." },
    history: [
      { type: "combat", kills: { wolf: 2, goblin: 1 }, description: "숲 원정을 마쳤습니다." }
    ]
  }, { id: "thomas", name: "토마스" });

  const record = equipmentRecord(given.npc.equipment, given.npc.name);

  assert.equal(record.userName, "토마스");
  assert.equal(record.durability, 100);
  assert.equal(record.maxDurability, 100);
  assert.equal(record.expeditionCount, 1);
  assert.equal(record.kills, 3);
  assert.equal(record.trait.name, "늑대의 본능");
  assert.equal(record.history.at(-1).type, "combat");
});

test("장비 기록에서 현재 내구도와 최대 내구도를 요약한다", () => {
  const record = equipmentRecord({ name: "닳은 철검", durability: 73, maxDurability: 100 });

  assert.equal(record.durability, 73);
  assert.equal(record.maxDurability, 100);
});

test("장비가 없으면 기록을 만들지 않는다", () => {
  assert.equal(equipmentRecord(null), null);
});

test("제작일과 수리·개조·분실·회수 사건을 시간순으로 정리한다", () => {
  const record = equipmentRecord({
    name: "오래된 철검",
    craftedAt: "2026-08-20T08:00:00.000Z",
    history: [
      { type: "recovered", occurredAt: "2026-08-23T12:00:00.000Z", description: "숲에서 회수했습니다." },
      { type: "repair", occurredAt: "2026-08-21T10:00:00.000Z", description: "날을 수리했습니다." },
      { type: "crafted", occurredAt: "2026-08-20T08:00:00.000Z", description: "대장간에서 제작했습니다." },
      { type: "lost", occurredAt: "2026-08-23T09:00:00.000Z", description: "원정 중 분실했습니다." },
      { type: "modify", occurredAt: "2026-08-22T11:00:00.000Z", description: "손잡이를 개조했습니다." }
    ]
  });

  assert.equal(record.craftedAt, "2026-08-20T08:00:00.000Z");
  assert.deepEqual(record.history.map(({ type }) => type), ["crafted", "repair", "modify", "lost", "recovered"]);
  assert.deepEqual(record.history.map(({ eventName }) => eventName), ["제작", "수리", "개조", "분실", "회수"]);
});

test("적용된 개조를 장비 기록 요약에 표시한다", () => {
  const record = equipmentRecord({
    name: "철검",
    modifications: [{ id: "wolf-fang-edge", name: "송곳니 날" }]
  });

  assert.deepEqual(record.modifications, [{ id: "wolf-fang-edge", name: "송곳니 날" }]);
});
