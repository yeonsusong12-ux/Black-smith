const EXIT_DURATION_MS = 180;

export function openPanel(element) {
  element.classList.remove("is-closing");
  element.hidden = false;
  element.classList.remove("is-opening");
  requestAnimationFrame(() => {
    if (!element.hidden && !element.classList.contains("is-closing")) element.classList.add("is-opening");
  });
}

export function closePanel(element, onClosed) {
  if (element.hidden || element.classList.contains("is-closing")) return;
  element.classList.remove("is-opening");
  element.classList.add("is-closing");

  let finished = false;
  const finish = () => {
    if (finished || !element.classList.contains("is-closing")) return;
    finished = true;
    element.hidden = true;
    element.classList.remove("is-closing");
    onClosed?.();
  };

  element.addEventListener("animationend", finish, { once: true });
  setTimeout(finish, EXIT_DURATION_MS + 50);
}

export function panelIsOpen(element) {
  return !element.hidden && !element.classList.contains("is-closing");
}
