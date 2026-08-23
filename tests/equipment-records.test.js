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
  assert.equal(record.expeditionCount, 1);
  assert.equal(record.kills, 3);
  assert.equal(record.trait.name, "늑대의 본능");
  assert.equal(record.history.at(-1).type, "combat");
});

test("장비가 없으면 기록을 만들지 않는다", () => {
  assert.equal(equipmentRecord(null), null);
});
