import test from "node:test";
import assert from "node:assert/strict";
import { adventurerStatusEntry, adventurerStatusEntries } from "../src/adventurer-status.js";

const thomas = { id: "thomas", name: "토마스", role: "모험가", status: "장비 제작 대기", requiredGuildRank: "apprentice" };
const luke = { id: "luke", name: "루크", role: "정찰꾼", status: "소개 대기", requiredGuildRank: "bronze" };

test("방문 중인 모험가의 위치와 현재 상태를 표시한다", () => {
  assert.deepEqual(adventurerStatusEntry({ ...thomas, equipment: { name: "철검" } }, true), { id: "thomas", name: "토마스", role: "모험가", equipment: "철검", action: "장비 제작 대기", returnTime: "대장간에 있음" });
});

test("원정 중인 모험가의 위치와 귀환까지 남은 시간을 표시한다", () => {
  const entry = adventurerStatusEntry({ ...thomas, expedition: { status: "away", destination: "숲", elapsedHours: 2 } }, true, 6);
  assert.equal(entry.equipment, "미지급");
  assert.equal(entry.action, "숲 원정 중 · 2/6시간");
  assert.equal(entry.returnTime, "4시간 후");
});

test("잠긴 모험가는 다음 방문에 필요한 길드 등급을 표시한다", () => {
  const [entry] = adventurerStatusEntries([luke], ["thomas"]);
  assert.equal(entry.equipment, "확인 불가");
  assert.equal(entry.action, "길드 소개 대기");
  assert.match(entry.returnTime, /등급 달성 시 방문$/);
});

test("귀환한 모험가는 대장간 복귀와 보고 상태를 표시한다", () => {
  const entry = adventurerStatusEntry({ ...thomas, expedition: { status: "returned", report: { summary: "귀환" } } }, true);
  assert.equal(entry.action, "대장간 귀환 · 보고 완료");
  assert.equal(entry.returnTime, "귀환 완료");
});

test("원정 시간이 모두 지나면 곧 귀환한다고 표시한다", () => {
  const entry = adventurerStatusEntry({ ...thomas, expedition: { status: "away", destination: "숲", elapsedHours: 6 } }, true, 6);
  assert.equal(entry.returnTime, "곧 귀환");
});
