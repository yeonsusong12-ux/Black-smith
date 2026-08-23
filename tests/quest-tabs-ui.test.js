import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const html = fs.readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const game = fs.readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("의뢰 화면은 토마스와 루크 탭 및 NPC 요약 영역을 제공한다", () => {
  assert.match(html, /id="quest-npc-tabs"[\s\S]*data-npc-id="thomas"[\s\S]*data-npc-id="luke"/);
  assert.match(html, /id="quest-npc-summary"/);
  assert.match(game, /filter\(\(\{ npc \}\) => npc\.id === activeQuestNpcId\)/);
});

test("선택한 의뢰인의 초상과 현재 상태 및 신뢰도를 표시한다", () => {
  assert.match(game, /quest-npc-portrait-\$\{activeNpc\.id\}/);
  assert.match(game, /상태: \$\{npcStatus\}/);
  assert.match(game, /신뢰도 <b>\$\{activeNpc\.trust \?\? 0\}/);
  assert.match(css, /\.quest-npc-portrait-thomas[\s\S]*\.quest-npc-portrait-luke/);
});

test("의뢰인 탭은 좌우 방향키로 전환할 수 있다", () => {
  assert.match(game, /event\.key !== "ArrowLeft" && event\.key !== "ArrowRight"/);
  assert.match(game, /nextTab\.focus\(\)/);
});
