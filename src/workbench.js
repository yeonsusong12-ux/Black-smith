export function workbenchStep(isOpen) {
  return {
    open: !isOpen,
    message: isOpen ? "작업대 사용을 마쳤습니다." : "작업대를 열었습니다. 만들 장비를 선택하세요."
  };
}
