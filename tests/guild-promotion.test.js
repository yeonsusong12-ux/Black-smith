import test from "node:test";
import assert from "node:assert/strict";
import { NPCS } from "../src/data/npcs.js";
import { QUESTS } from "../src/data/quests.js";
import { RECIPES } from "../src/data/recipes.js";
import { guildPromotionReport } from "../src/guild-promotion.js";

test("청동 길드 승급 보고는 새 등급과 이번에 해금된 내용을 알려준다", () => {
  const report = guildPromotionReport(
    { reputation: 8, highestReputation: 8, rankId: "apprentice" },
    { reputation: 10, highestReputation: 10, rankId: "bronze" },
    { quests: QUESTS, npcs: NPCS, recipes: RECIPES }
  );

  assert.equal(report.previousRank.name, "견습 길드");
  assert.equal(report.rank.name, "청동 길드");
  assert.deepEqual(report.unlocks, [
    "새 의뢰 · 숲길 흔적 정찰",
    "새 모험가 · 루크 (정찰꾼)",
    "새 제작법 · 사냥 창",
    "새 제작법 · 송곳니 검"
  ]);
});

test("등급이 유지되거나 내려갈 때는 승급 보고를 만들지 않는다", () => {
  const bronze = { reputation: 9, highestReputation: 10, rankId: "bronze" };
  assert.equal(guildPromotionReport(bronze, { ...bronze, reputation: 11 }), null);
  assert.equal(guildPromotionReport(bronze, { reputation: 5, highestReputation: 10, rankId: "bronze" }), null);
});

test("여러 등급을 한 번에 오르면 건너간 등급의 해금 내용도 빠짐없이 보고한다", () => {
  const report = guildPromotionReport(
    { reputation: 0, highestReputation: 0, rankId: "apprentice" },
    { reputation: 60, highestReputation: 60, rankId: "gold" },
    { quests: QUESTS, npcs: NPCS, recipes: RECIPES }
  );

  assert.equal(report.rank.name, "금 길드");
  assert.match(report.unlocks.join("\n"), /멧돼지 추적/);
  assert.match(report.unlocks.join("\n"), /장식 단검/);
});
