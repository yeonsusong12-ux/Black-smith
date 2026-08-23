import { movePlayer, PLAYER } from "./player.js";

const player = document.querySelector("#player");
const positionLabel = document.querySelector("#position");
const pressedKeys = new Set();
const movementKeys = new Set(["w", "a", "s", "d"]);
let position = { x: 385, y: 350 };
let previousTime = performance.now();

function render() {
  player.style.width = `${PLAYER.size}px`;
  player.style.height = `${PLAYER.size}px`;
  player.style.transform = `translate(${position.x}px, ${position.y}px)`;
  positionLabel.textContent = `X ${Math.round(position.x)} · Y ${Math.round(position.y)}`;
}

function frame(currentTime) {
  const deltaSeconds = Math.min((currentTime - previousTime) / 1000, 0.05);
  previousTime = currentTime;
  position = movePlayer(position, pressedKeys, deltaSeconds);
  render();
  requestAnimationFrame(frame);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (movementKeys.has(key)) {
    event.preventDefault();
    pressedKeys.add(key);
  }
});

window.addEventListener("keyup", (event) => pressedKeys.delete(event.key.toLowerCase()));
window.addEventListener("blur", () => pressedKeys.clear());

render();
requestAnimationFrame(frame);
