import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");

test("새 원정 보고서는 요약과 여섯 결과 수치 및 장비 기록을 단계별로 강조한다", () => {
  assert.match(game, /if \(result\.returned\) playExpeditionReportReveal\(\)/);
  assert.match(game, /expeditionReport\.classList\.add\("is-revealing"\)/);
  assert.match(game, /equipmentHistory\.addEventListener\("animationend"/);
  assert.match(css, /\.expedition-report\.is-revealing[^}]*animation: report-reveal/);
  assert.match(css, /\.expedition-report\.is-revealing > p[^}]*animation: report-step-reveal/);
  assert.equal((css.match(/\.expedition-report\.is-revealing dl div:nth-child\(/g) ?? []).length, 6);
  assert.match(css, /\.expedition-report\.is-revealing \.equipment-history[^}]*animation: report-step-reveal/);
});

test("특성 발견 화면은 배경과 발견 문구, 이름, 효과, 확인 버튼을 순서대로 강조한다", () => {
  assert.match(css, /\.trait-discovery:not\(\[hidden\]\)[^}]*animation: trait-backdrop-reveal/);
  assert.match(css, /\.trait-discovery p[^}]*animation: trait-step-reveal[^;]*180ms/);
  assert.match(css, /\.trait-discovery strong[^}]*animation: trait-name-reveal[^;]*360ms/);
  assert.match(css, /\.trait-discovery span[^}]*animation: trait-step-reveal[^;]*680ms/);
  assert.match(css, /\.trait-discovery button[^}]*animation: trait-step-reveal[^;]*860ms/);
});
