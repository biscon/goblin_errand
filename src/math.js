export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function rangeOverlap(minA, maxA, minB, maxB) {
  return minA <= maxB && maxA >= minB;
}
