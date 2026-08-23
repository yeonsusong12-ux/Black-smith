import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { assignManagedEquipment, equipmentManagementEntries } from "../src/equipment-management.js";

test("보유 장비를 내구도, 원정, 처치, 특성과 함께 비교한다", () => {
  const entries = equipmentManagementEntries([{
    id: "fang-sword", name: "송곳니 검", weaponType: "sword", durability: 81, maxDurability: 110,
    hiddenTrait: { name: "늑대의 본능", discovered: true },
    history: [{ type: "combat", kills: { wolf: 2 } }]
  }]);
  assert.deepEqual(entries.map(({ name, weaponType, durability, maxDurability, durabilityPercent, durabilityState, expeditions, kills, trait }) =>
    ({ name, weaponType, durability, maxDurability, durabilityPercent, durabilityState, expeditions, kills, trait })), [{
    name: "송곳니 검", weaponType: "sword", durability: 81, maxDurability: 110,
    durabilityPercent: 74, durabilityState: "양호", expeditions: 1, kills: 2, trait: "늑대의 본능"
  }]);
});

test("내구도 비율을 장비 카드의 양호, 주의, 위험 단계로 요약한다", () => {
  const entries = equipmentManagementEntries([
    { id: "good", name: "새 검", durability: 70, maxDurability: 100 },
    { id: "worn", name: "닳은 검", durability: 69, maxDurability: 100 },
    { id: "critical", name: "부러진 검", durability: 29, maxDurability: 100 }
  ]);
  assert.deepEqual(entries.map(({ durabilityState }) => durabilityState), ["양호", "주의", "위험"]);
});

test("선택한 보유 장비만 NPC에게 지급하고 보유 목록에서 제거한다", () => {
  const sword = { id: "iron-sword", name: "철검" };
  const spear = { id: "hunting-spear", name: "사냥 창" };
  const result = assignManagedEquipment([sword, spear], "hunting-spear", { id: "luke", name: "루크" });
  assert.equal(result.given, true);
  assert.equal(result.npc.equipment.id, "hunting-spear");
  assert.deepEqual(result.items, [sword]);
});

test("장비 화면은 지급 대상과 핵심 내구도 및 지급 행동을 먼저 강조한다", () => {
  const html = fs.readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
  const game = fs.readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
  const css = fs.readFileSync(new URL("../src/style.css", import.meta.url), "utf8");
  assert.match(html, /class="equipment-recipient-bar"[\s\S]*장비 지급 대상/);
  assert.match(game, /class="equipment-durability"[\s\S]*<progress[\s\S]*class="equipment-assign"/);
  assert.match(css, /\.equipment-recipient-bar[\s\S]*\.equipment-management \.equipment-assign/);
});
