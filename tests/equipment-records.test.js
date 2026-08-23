import test from "node:test";
import assert from "node:assert/strict";
import { equipmentRecord, filterAndSortEquipmentRecords, giveEquipment, nicknameEquipment } from "../src/equipment.js";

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

test("사건 기록이 3개 이상인 장비에 별명을 붙이고 이력을 보존한다", () => {
  const item = {
    name: "철검",
    history: [
      { type: "crafted", occurredAt: "2026-08-21T09:00:00.000Z", description: "제작했습니다." },
      { type: "combat", occurredAt: "2026-08-22T09:00:00.000Z", description: "원정을 마쳤습니다." },
      { type: "repair", occurredAt: "2026-08-23T09:00:00.000Z", description: "수리했습니다." }
    ]
  };

  const result = nicknameEquipment(item, " 늑대흉터 ", "2026-08-24T12:00:00.000Z");
  const record = equipmentRecord(result.item);

  assert.equal(result.named, true);
  assert.equal(record.nickname, "늑대흉터");
  assert.equal(record.canNickname, true);
  assert.equal(record.history.length, 4);
  assert.equal(record.history.at(-1).eventName, "별명");
  assert.match(record.history.at(-1).description, /늑대흉터/);
  assert.equal(item.nickname, undefined);
});

test("기록이 부족하거나 비어 있거나 긴 별명은 거부한다", () => {
  const shortHistory = { name: "철검", history: [{ type: "crafted" }] };
  const eligible = { name: "철검", history: [{}, {}, {}] };

  assert.equal(nicknameEquipment(shortHistory, "새벽").named, false);
  assert.equal(nicknameEquipment(eligible, "   ").named, false);
  assert.equal(nicknameEquipment(eligible, "열세글자가넘는아주긴별명입니다").named, false);
});

test("장비 기록을 종류·사용자·특성·내구도로 함께 필터링한다", () => {
  const records = [
    equipmentRecord({ name: "낡은 검", weaponType: "sword", durability: 20, maxDurability: 100 }, "토마스"),
    equipmentRecord({ name: "송곳니 검", weaponType: "sword", durability: 80, maxDurability: 100, hiddenTrait: { discovered: true, name: "본능" } }, "토마스"),
    equipmentRecord({ name: "사냥 창", weaponType: "spear", durability: 50, maxDurability: 100 }, "루크")
  ];

  assert.deepEqual(filterAndSortEquipmentRecords(records, { weaponType: "sword", user: "토마스", trait: "discovered", durability: "good" }).map(({ name }) => name), ["송곳니 검"]);
  assert.deepEqual(filterAndSortEquipmentRecords(records, { durability: "critical" }).map(({ name }) => name), ["낡은 검"]);
});

test("장비 기록을 제작일·이름·내구도 비율로 정렬한다", () => {
  const records = [
    equipmentRecord({ name: "철검", durability: 60, maxDurability: 120, craftedAt: "2026-08-20T00:00:00.000Z" }),
    equipmentRecord({ name: "단검", durability: 80, maxDurability: 100, craftedAt: "2026-08-22T00:00:00.000Z" })
  ];

  assert.deepEqual(filterAndSortEquipmentRecords(records).map(({ name }) => name), ["단검", "철검"]);
  assert.deepEqual(filterAndSortEquipmentRecords(records, {}, "name").map(({ name }) => name), ["단검", "철검"]);
  assert.deepEqual(filterAndSortEquipmentRecords(records, {}, "durability-low").map(({ name }) => name), ["철검", "단검"]);
});
