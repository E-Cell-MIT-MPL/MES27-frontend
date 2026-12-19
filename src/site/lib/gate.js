/* Whether the loading gateway has opened its doors yet. The tower game waits for it. */
let open = false;
const subs = new Set();
export const isGateOpen = () => open;
export function openGate() {
  if (open) return;
  open = true;
  subs.forEach((f) => f());
}
export function onGate(f) {
  subs.add(f);
  return () => subs.delete(f);
}
