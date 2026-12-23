// Illustrative, not a psychometric model. Signed intensity with absolute magnitude;
// equal-magnitude ties use the first moment. No time weighting without duration data.
export function scoreTimeline(moments) {
  if (!Array.isArray(moments) || moments.length < 2 || moments.some(m=>!Number.isFinite(m.intensity)||Math.abs(m.intensity)>10)) throw new Error('Invalid timeline');
  const peakIndex=moments.reduce((best,m,i)=>Math.abs(m.intensity)>Math.abs(moments[best].intensity)?i:best,0);
  const peak=moments[peakIndex].intensity, end=moments.at(-1).intensity;
  return {peakIndex,peak,end,memoryScore:(peak+end)/2,experienceScore:moments.reduce((sum,m)=>sum+m.intensity,0)/moments.length};
}
