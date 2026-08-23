export function currentObjective({
  talkedToThomas = false,
  ironSword = null,
  ironDagger = null,
  huntingSpear = null,
  fangSword = null,
  npc = null
} = {}) {
  if (fangSword?.hiddenTrait?.discovered) {
    return "핵심 흐름 완료 · 발견한 특성을 확인하세요.";
  }

  if (npc?.expedition?.status === "returned") {
    if (npc?.lostEquipment) {
      return `토마스에게 다가가 E 키로 ${npc.lostEquipment.name} 회수 원정을 보내세요.`;
    }
    return "작업대에서 늑대 송곳니로 송곳니 검을 제작하세요.";
  }

  if (npc?.expedition?.status === "away") {
    return "2시간 진행 버튼을 눌러 토마스의 귀환을 기다리세요.";
  }

  if (npc?.equipment) {
    return "토마스에게 다가가 E 키로 숲 원정을 보내세요.";
  }

  const starterWeapon = ironSword ?? ironDagger ?? huntingSpear;
  if (starterWeapon) {
    return `토마스에게 다가가 E 키로 ${starterWeapon.name}을 지급하세요.`;
  }

  if (talkedToThomas) {
    return "작업대로 이동해 E 키를 누르고 철검, 단검, 사냥 창 중 하나를 선택해 제작하세요.";
  }

  return "토마스에게 다가가 E 키로 대화하세요.";
}
