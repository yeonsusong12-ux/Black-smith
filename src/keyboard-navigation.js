const FOCUSABLE_SELECTOR = "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex='-1'])";

export const PANEL_SHORTCUTS = Object.freeze({
  q: "quest-board",
  r: "equipment-records",
  g: "equipment-management",
  v: "adventurer-status",
  l: "material-ledger",
  h: "guild-records",
  o: "settings-panel"
});

export function isTypingTarget(target) {
  return ["INPUT", "SELECT", "TEXTAREA"].includes(target?.tagName) || Boolean(target?.isContentEditable);
}

export function focusableElements(panel) {
  return [...panel.querySelectorAll(FOCUSABLE_SELECTOR)].filter((element) => !element.closest("[hidden]") && element.getAttribute("aria-hidden") !== "true");
}

export function trapPanelFocus(event, panel) {
  if (event.key !== "Tab") return false;
  const focusable = focusableElements(panel);
  if (!focusable.length) {
    event.preventDefault();
    panel.focus();
    return true;
  }
  const first = focusable[0];
  const last = focusable.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
    return true;
  }
  if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
    return true;
  }
  return false;
}
