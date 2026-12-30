/**
 * Numbers between 0 and 1 for the ornaments of a scene. They look random, but a seed always gives the same ones, so two
 * screenshots of the scene can be compared: `const random = decorative(7)`, and then `random()` in place of
 * `Math.random()`. The formula is mulberry32, by Tommy Ettinger, who left it in the public domain.
 */
export function decorative(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}
