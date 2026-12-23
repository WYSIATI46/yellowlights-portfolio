// Keep the table and its displayed synthesis synchronized, including saved entries.
export const selectionKey = symbols => [...new Set(symbols)].sort().join('|');
export function formulaSymbols(formula, allowed) {
  if (typeof formula !== 'string') return null;
  const parts = formula.split('+').map(x=>x.trim());
  if(parts.length<2 || parts.length>4 || new Set(parts).size!==parts.length || parts.some(x=>!allowed.includes(x))) return null;
  return parts;
}
export function resultMatchesSelection(result, selected, allowed) {
  const parts = formulaSymbols(result?.formula, allowed);
  return !!parts && selectionKey(parts)===selectionKey(selected);
}
export function parseNotebook(raw) {
  if (raw===null) return [];
  const data=JSON.parse(raw);
  if (!Array.isArray(data) || data.some(entry=>!entry || !['id','name','formula','description','useCase','type'].every(k=>typeof entry[k]==='string' && entry[k].trim()) || !['Archetype','Phenomenon','Paradox','Compound'].includes(entry.type))) throw new Error('Unreadable notebook');
  return data;
}
