export function recordMaterialChange(ledger = [], before = {}, after = {}, reason, occurredAt = new Date().toISOString()) {
  const materialIds = new Set([...Object.keys(before), ...Object.keys(after)]);
  const changes = [...materialIds]
    .map((materialId) => ({ materialId, quantity: (after[materialId] ?? 0) - (before[materialId] ?? 0) }))
    .filter(({ quantity }) => quantity !== 0);

  if (changes.length === 0) return ledger;
  return [...ledger, { occurredAt, reason, changes }];
}

export function materialLedgerEntries(ledger = []) {
  return [...ledger].sort((left, right) => right.occurredAt.localeCompare(left.occurredAt));
}
