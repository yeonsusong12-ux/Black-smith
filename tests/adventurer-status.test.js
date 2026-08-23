import test from "node:test";
import assert from "node:assert/strict";
import { adventurerStatusEntry, adventurerStatusEntries } from "../src/adventurer-status.js";

const thomas = { id: "thomas", name: "토마스", role: "모험가", status: "장비 제작 대기", requiredGuildRank: "apprentice" };
const luke = { id: "luke", name: "루크", role: "정찰꾼", status: "소개 대기", requiredGuildRank: "bronze" };

test("방문 중인 모험가의 위치와 현재 상태를 표시한다", () => {
  assert.deepEqual(adventurerStatusEntry(thomas, true), { id: "thomas", name: "토마스", role: "모험가", location: "대장간", status: "장비 제작 대기", nextVisit: "현재 대장간에 머무는 중" });
});

test("원정 중인 모험가의 위치와 귀환까지 남은 시간을 표시한다", () => {
  const entry = adventurerStatusEntry({ ...thomas, expedition: { status: "away", destination: "숲", elapsedHours: 2 } }, true, 6);
  assert.equal(entry.location, "숲");
  assert.equal(entry.status, "원정 중 · 2/6시간");
  assert.equal(entry.nextVisit, "4시간 진행 후 대장간 귀환");
});

test("잠긴 모험가는 다음 방문에 필요한 길드 등급을 표시한다", () => {
  const [entry] = adventurerStatusEntries([luke], ["thomas"]);
  assert.equal(entry.location, "아직 방문하지 않음");
  assert.equal(entry.status, "길드 소개 대기");
  assert.match(entry.nextVisit, /등급 달성 시 방문$/);
});

test("귀환한 모험가는 대장간 복귀와 보고 상태를 표시한다", () => {
  const entry = adventurerStatusEntry({ ...thomas, expedition: { status: "returned", report: { summary: "귀환" } } }, true);
  assert.equal(entry.location, "대장간");
  assert.equal(entry.status, "원정 귀환 · 보고 완료");
  assert.equal(entry.nextVisit, "현재 대장간에 머무는 중");
});
