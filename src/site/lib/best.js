/* Best scores, saved per browser. `lower` = lower is better (e.g. time). */
export function getBest(key) {
  try { const v = localStorage.getItem(`nirman-${key}-best`); return v == null ? null : Number(v); } catch { return null; }
}
export function saveBest(key, value, lower = false) {
  const prev = getBest(key);
  const better = prev == null || (lower ? value < prev : value > prev);
  if (better) { try { localStorage.setItem(`nirman-${key}-best`, String(value)); } catch { /* ignore */ } }
  return better;
}
