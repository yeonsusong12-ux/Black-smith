export const WORKSHOP = Object.freeze({ width: 800, height: 480 });
export const PLAYER = Object.freeze({ size: 30, speed: 180 });

export function movementVector(keys) {
  const x = Number(keys.has("d")) - Number(keys.has("a"));
  const y = Number(keys.has("s")) - Number(keys.has("w"));
  const length = Math.hypot(x, y);
  return length === 0 ? { x: 0, y: 0 } : { x: x / length, y: y / length };
}

export function movePlayer(position, keys, deltaSeconds, bounds = WORKSHOP) {
  const direction = movementVector(keys);
  const maxX = bounds.width - PLAYER.size;
  const maxY = bounds.height - PLAYER.size;
  const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));

  return {
    x: clamp(position.x + direction.x * PLAYER.speed * deltaSeconds, 0, maxX),
    y: clamp(position.y + direction.y * PLAYER.speed * deltaSeconds, 0, maxY)
  };
}
