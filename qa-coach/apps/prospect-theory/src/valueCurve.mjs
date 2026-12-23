// Illustrative value function. Parameters are not personal estimates.
export const illustrativeValue = x => x >= 0 ? Math.pow(x, 0.88) : -2.25 * Math.pow(-x, 0.88);
export const plotPoint = x => ({ x: 200 + x * 1.1, y: 200 - illustrativeValue(x) * 0.85 });
