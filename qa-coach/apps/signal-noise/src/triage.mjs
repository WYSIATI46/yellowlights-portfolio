// Keep all inputs in the map. This heuristic identifies candidates for review,
// not empirically measured signal; availability concerns remain separate.
export function isCandidate(item) {
  return (item.predictiveValidity ?? 0) >= 2 && (item.actionability ?? 0) >= 2;
}
