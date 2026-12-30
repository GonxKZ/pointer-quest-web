import { decorative } from '../decorative';

const take = (seed: number, count: number) => {
  const random = decorative(seed);
  return Array.from({ length: count }, random);
};

describe('decorative', () => {
  it('always gives the same numbers for a seed, and others for another', () => {
    expect(take(7, 50)).toEqual(take(7, 50));
    expect(take(7, 50)).not.toEqual(take(8, 50));
  });

  it('spreads them between 0 and 1, like Math.random', () => {
    const numbers = take(1, 10_000);
    const inEachTenth = Array.from(
      { length: 10 },
      (_, tenth) => numbers.filter((number) => Math.floor(number * 10) === tenth).length,
    );
    expect(inEachTenth.reduce((sum, count) => sum + count)).toBe(numbers.length);
    expect(Math.min(...inEachTenth)).toBeGreaterThan(900);
  });
});
