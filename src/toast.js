export function createToastController(element, { duration = 3200, schedule = setTimeout, cancel = clearTimeout } = {}) {
  let dismissTimer = null;

  function hide() {
    if (dismissTimer !== null) cancel(dismissTimer);
    dismissTimer = null;
    element.classList.remove("is-visible");
    element.hidden = true;
    element.textContent = "";
    delete element.dataset.kind;
  }

  function show(message, kind = "info") {
    if (!message) return;
    if (dismissTimer !== null) cancel(dismissTimer);
    element.hidden = false;
    element.textContent = message;
    element.dataset.kind = kind;
    element.classList.remove("is-visible");
    void element.offsetWidth;
    element.classList.add("is-visible");
    dismissTimer = schedule(hide, duration);
  }

  return { show, hide };
}
