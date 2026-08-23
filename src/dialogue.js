export function dialogueStep(lines, currentIndex = -1) {
  if (!Array.isArray(lines) || lines.length === 0) {
    return { open: false, index: -1, line: null };
  }

  const nextIndex = currentIndex + 1;
  if (nextIndex >= lines.length) {
    return { open: false, index: -1, line: null };
  }

  return { open: true, index: nextIndex, line: lines[nextIndex] };
}
