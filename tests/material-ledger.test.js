import test from "node:test";
import assert from "node:assert/strict";
import { materialLedgerDateGroups, materialLedgerEntries, recordMaterialChange } from "../src/material-ledger.js";

test("재료 획득과 소비의 실제 변화량과 사유를 기록한다", () => {
  const acquired = recordMaterialChange([], { iron: 0, wood: 1 }, { iron: 3, wood: 1 }, "광석 운송 보상", "2026-08-24T10:00:00.000Z");
  const spent = recordMaterialChange(acquired, { iron: 3, wood: 1 }, { iron: 1, wood: 0 }, "철검 제작", "2026-08-24T11:00:00.000Z");

  assert.deepEqual(spent[0].changes, [{ materialId: "iron", quantity: 3 }]);
  assert.deepEqual(spent[1].changes, [
    { materialId: "iron", quantity: -2 },
    { materialId: "wood", quantity: -1 }
  ]);
  assert.equal(spent[1].reason, "철검 제작");
});

test("수량 변화가 없는 실패나 중복 수령은 장부에 기록하지 않는다", () => {
  const ledger = [{ occurredAt: "2026-08-24T09:00:00.000Z", reason: "초기 지급", changes: [] }];
  assert.equal(recordMaterialChange(ledger, { iron: 1 }, { iron: 1 }, "제작 실패"), ledger);
});

test("장부는 최신 내역부터 시간순으로 제공한다", () => {
  const ledger = [
    { occurredAt: "2026-08-24T09:00:00.000Z", reason: "먼저", changes: [] },
    { occurredAt: "2026-08-24T11:00:00.000Z", reason: "나중", changes: [] }
  ];
  assert.deepEqual(materialLedgerEntries(ledger).map(({ reason }) => reason), ["나중", "먼저"]);
  assert.equal(ledger[0].reason, "먼저");
});

test("장부 내역을 최신 날짜부터 묶고 날짜 안에서도 최신순으로 제공한다", () => {
  const ledger = [
    { occurredAt: "2026-08-23T09:00:00.000Z", reason: "어제", changes: [] },
    { occurredAt: "2026-08-24T09:00:00.000Z", reason: "오늘 먼저", changes: [] },
    { occurredAt: "2026-08-24T11:00:00.000Z", reason: "오늘 나중", changes: [] }
  ];

  const groups = materialLedgerDateGroups(ledger, "ko-KR");
  assert.equal(groups.length, 2);
  assert.deepEqual(groups[0].entries.map(({ reason }) => reason), ["오늘 나중", "오늘 먼저"]);
  assert.deepEqual(groups[1].entries.map(({ reason }) => reason), ["어제"]);
  assert.match(groups[0].label, /2026/);
});
