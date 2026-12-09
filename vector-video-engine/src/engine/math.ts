export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeOutCubic(t: number): number {
  const c = clamp(t);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutBack(t: number): number {
  const c = clamp(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

export function computeShake(
  frame: number,
  triggerFrame?: number,
  intensity = 0
): { dx: number; dy: number } {
  if (triggerFrame === undefined || intensity <= 0 || frame < triggerFrame) {
    return { dx: 0, dy: 0 };
  }
  const dt = frame - triggerFrame;
  if (dt > 24) return { dx: 0, dy: 0 };
  const decay = Math.exp(-dt * 0.16);
  const dx = Math.sin(dt * 2.7) * intensity * decay;
  const dy = Math.cos(dt * 3.4) * intensity * 0.7 * decay;
  return { dx, dy };
}
