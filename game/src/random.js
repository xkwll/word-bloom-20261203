// Seeded randomness: the same seed always grows the same garden, so a
// screenshot staged with ?seed=N is the same frame every time.

/** A small deterministic generator (mulberry32) from a 32-bit seed. */
export function createRandom(seed) {
  let state = (Number(seed) >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick an integer in [0, count) from the generator. */
export function pickInt(random, count) {
  return Math.floor(random() * count);
}

/** A shuffled copy of an array, using the given generator. */
export function shuffle(items, random) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = pickInt(random, index + 1);
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}
