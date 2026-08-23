import test from "node:test";
import assert from "node:assert/strict";
import { activeUiPriority, UI_PRIORITY, uiVisibility } from "../src/ui-priority.js";

test("승급과 특성 모달이 모든 게임 화면보다 우선한다", () => {
  const priority = activeUiPriority({ modalOpen: true, dialogueOpen: true, menuPanelOpen: true, expeditionReportAvailable: true });
  assert.equal(priority, UI_PRIORITY.MODAL);
  assert.deepEqual(uiVisibility(priority), { gameMenu: false, expeditionReport: false });
});

test("대화 중에는 하단 메뉴와 원정 결과를 함께 숨긴다", () => {
  const priority = activeUiPriority({ dialogueOpen: true, menuPanelOpen: true, expeditionReportAvailable: true });
  assert.equal(priority, UI_PRIORITY.DIALOGUE);
  assert.deepEqual(uiVisibility(priority), { gameMenu: false, expeditionReport: false });
});

test("메뉴 화면은 하단 메뉴를 유지하고 원정 결과만 보류한다", () => {
  const priority = activeUiPriority({ menuPanelOpen: true, expeditionReportAvailable: true });
  assert.equal(priority, UI_PRIORITY.MENU);
  assert.deepEqual(uiVisibility(priority), { gameMenu: true, expeditionReport: false });
});

test("상위 화면이 없으면 원정 결과를 다시 표시한다", () => {
  const priority = activeUiPriority({ expeditionReportAvailable: true });
  assert.equal(priority, UI_PRIORITY.REPORT);
  assert.deepEqual(uiVisibility(priority), { gameMenu: true, expeditionReport: true });
});
