import test from "node:test";
import assert from "node:assert/strict";
import { weaponMatchup } from "../src/data/matchups.js";

test("토마스는 선호하는 검으로 늑대를 상대할 때 보정을 받는다", () => {
  assert.deepEqual(weaponMatchup("thomas", "wolf", "sword"), {
    npcId: "thomas",
    monsterId: "wolf",
    weaponType: "sword",
    monsterModifier: 0,
    npcModifier: 1,
    score: 1,
    grade: "good"
  });
});

test("루크의 단검 숙련은 고블린에 대한 단검 상성과 합쳐진다", () => {
  const matchup = weaponMatchup("luke", "goblin", "dagger");

  assert.equal(matchup.monsterModifier, 1);
  assert.equal(matchup.npcModifier, 1);
  assert.equal(matchup.grade, "excellent");
});

test("창은 멧돼지에 유리하지만 고블린의 매복에는 불리하다", () => {
  assert.equal(weaponMatchup("thomas", "boar", "spear").grade, "good");
  assert.equal(weaponMatchup("thomas", "goblin", "spear").grade, "poor");
});
