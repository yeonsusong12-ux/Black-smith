export const UI_PRIORITY = Object.freeze({
  BASE: "base",
  REPORT: "report",
  MENU: "menu",
  DIALOGUE: "dialogue",
  MODAL: "modal"
});

export function activeUiPriority({
  modalOpen = false,
  dialogueOpen = false,
  menuPanelOpen = false,
  expeditionReportAvailable = false
} = {}) {
  if (modalOpen) return UI_PRIORITY.MODAL;
  if (dialogueOpen) return UI_PRIORITY.DIALOGUE;
  if (menuPanelOpen) return UI_PRIORITY.MENU;
  if (expeditionReportAvailable) return UI_PRIORITY.REPORT;
  return UI_PRIORITY.BASE;
}

export function uiVisibility(priority) {
  return {
    gameMenu: priority !== UI_PRIORITY.MODAL && priority !== UI_PRIORITY.DIALOGUE,
    expeditionReport: priority === UI_PRIORITY.REPORT || priority === UI_PRIORITY.BASE
  };
}
