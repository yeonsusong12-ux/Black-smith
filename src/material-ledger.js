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

export function materialLedgerDateGroups(ledger = [], locale = "ko-KR") {
  const groups = [];
  for (const entry of materialLedgerEntries(ledger)) {
    const date = new Date(entry.occurredAt);
    const dateKey = Number.isNaN(date.getTime()) ? entry.occurredAt : date.toLocaleDateString("en-CA");
    let group = groups.at(-1);
    if (!group || group.dateKey !== dateKey) {
      group = {
        dateKey,
        label: Number.isNaN(date.getTime())
          ? entry.occurredAt
          : date.toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric", weekday: "short" }),
        entries: []
      };
      groups.push(group);
    }
    group.entries.push(entry);
  }
  return groups;
}
