import test from "node:test";
import assert from "node:assert/strict";
import { currentObjective } from "../src/objective.js";

test("핵심 흐름 상태에 맞는 다음 목표를 안내한다", () => {
  assert.match(currentObjective(), /토마스.*대화/);
  assert.match(currentObjective({ talkedToThomas: true }), /철검.*제작/);
  assert.match(currentObjective({ talkedToThomas: true, ironSword: { name: "철검" } }), /철검.*지급/);
  assert.match(currentObjective({ talkedToThomas: true, ironDagger: { name: "단검" } }), /단검.*지급/);
  assert.match(currentObjective({ talkedToThomas: true, huntingSpear: { name: "사냥 창" } }), /사냥 창.*지급/);
  assert.match(currentObjective({ npc: { equipment: { name: "철검" } } }), /숲 원정/);
  assert.match(currentObjective({ npc: { expedition: { status: "away" } } }), /2시간 진행/);
  assert.match(currentObjective({ npc: { expedition: { status: "returned" } } }), /송곳니 검.*제작/);
  assert.match(currentObjective({
    npc: {
      lostEquipment: { name: "철검" },
      expedition: { status: "returned" }
    }
  }), /철검 회수 원정/);
  assert.match(currentObjective({ fangSword: { hiddenTrait: { discovered: true } } }), /핵심 흐름 완료/);
});
