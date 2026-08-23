const TUTORIAL_STEPS = Object.freeze([
  Object.freeze({ id: "move", instruction: "WASD로 대장간 안을 이동해 보세요." }),
  Object.freeze({ id: "talk", instruction: "토마스에게 다가가 E 키로 대화를 끝까지 진행하세요." }),
  Object.freeze({ id: "craft", instruction: "작업대로 이동해 E 키를 누르고 장비 하나를 제작하세요." }),
  Object.freeze({ id: "expedition", instruction: "장비를 토마스에게 지급한 뒤 다시 E 키를 눌러 원정을 보내세요." })
]);

export function tutorialProgress({ active = false, moved = false, talked = false, crafted = false, expeditionStarted = false } = {}) {
  if (!active || expeditionStarted) return null;

  const completed = [moved, talked, crafted];
  const stepIndex = completed.findIndex((done) => !done);
  const currentIndex = stepIndex === -1 ? TUTORIAL_STEPS.length - 1 : stepIndex;
  const step = TUTORIAL_STEPS[currentIndex];

  return {
    ...step,
    current: currentIndex + 1,
    total: TUTORIAL_STEPS.length
  };
}
