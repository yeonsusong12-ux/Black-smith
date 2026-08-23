import test from "node:test";
import assert from "node:assert/strict";
import { isGameplayInputBlocked, nearestInteractable } from "../src/interaction.js";

test("대화, 작업대, 특성 발견, 의뢰, 장비 기록 화면은 게임 입력을 막는다", () => {
  assert.equal(isGameplayInputBlocked(), false);
  assert.equal(isGameplayInputBlocked({ dialogueOpen: true }), true);
  assert.equal(isGameplayInputBlocked({ workbenchOpen: true }), true);
  assert.equal(isGameplayInputBlocked({ traitDiscoveryOpen: true }), true);
  assert.equal(isGameplayInputBlocked({ questBoardOpen: true }), true);
  assert.equal(isGameplayInputBlocked({ equipmentRecordsOpen: true }), true);
  assert.equal(isGameplayInputBlocked({ equipmentManagementOpen: true }), true);
  assert.equal(isGameplayInputBlocked({ adventurerStatusOpen: true }), true);
  assert.equal(isGameplayInputBlocked({ materialLedgerOpen: true }), true);
  assert.equal(isGameplayInputBlocked({ guildRecordsOpen: true }), true);
  assert.equal(isGameplayInputBlocked({ settingsOpen: true }), true);
});

const player = { x: 100, y: 100, width: 30, height: 30 };

test("상호작용 범위 안의 대상을 찾는다", () => {
  const anvil = { id: "anvil", x: 140, y: 100, width: 40, height: 40 };
  assert.equal(nearestInteractable(player, [anvil]), anvil);
});

test("범위 밖의 대상은 선택하지 않는다", () => {
  const forge = { id: "forge", x: 400, y: 100, width: 80, height: 80 };
  assert.equal(nearestInteractable(player, [forge]), null);
});

test("여러 대상 중 가장 가까운 대상을 선택한다", () => {
  const near = { id: "near", x: 145, y: 100, width: 20, height: 20 };
  const far = { id: "far", x: 175, y: 100, width: 20, height: 20 };
  assert.equal(nearestInteractable(player, [far, near]), near);
});
