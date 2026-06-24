export function generateInstanceSeeds(
  count: number,
  areaSize: number
): Float32Array {
  const arr = new Float32Array(count * 3);
  let state = 0x6d2b79f5;
  const random = () => {
    state = Math.imul(state ^ (state >>> 15), 1 | state);
    state ^= state + Math.imul(state ^ (state >>> 7), 61 | state);
    return ((state ^ (state >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    arr[i * 3 + 0] = (random() - 0.5) * areaSize;
    arr[i * 3 + 1] = (random() - 0.5) * areaSize;
    arr[i * 3 + 2] = random() * Math.PI * 2;
  }
  return arr;
}
