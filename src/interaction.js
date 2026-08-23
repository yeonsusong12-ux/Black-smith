export const INTERACTION_RANGE = 64;

export function isGameplayInputBlocked({ dialogueOpen = false, workbenchOpen = false, traitDiscoveryOpen = false, promotionReportOpen = false, questBoardOpen = false, equipmentRecordsOpen = false, equipmentManagementOpen = false, adventurerStatusOpen = false, materialLedgerOpen = false, guildRecordsOpen = false, settingsOpen = false } = {}) {
  return dialogueOpen || workbenchOpen || traitDiscoveryOpen || promotionReportOpen || questBoardOpen || equipmentRecordsOpen || equipmentManagementOpen || adventurerStatusOpen || materialLedgerOpen || guildRecordsOpen || settingsOpen;
}

function center(rect) {
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

export function nearestInteractable(playerRect, targets, range = INTERACTION_RANGE) {
  const playerCenter = center(playerRect);
  let nearest = null;
  let nearestDistance = Infinity;

  for (const target of targets) {
    const targetCenter = center(target);
    const distance = Math.hypot(targetCenter.x - playerCenter.x, targetCenter.y - playerCenter.y);
    const reach = range + Math.max(target.width, target.height) / 2;

    if (distance <= reach && distance < nearestDistance) {
      nearest = target;
      nearestDistance = distance;
    }
  }

  return nearest;
}
