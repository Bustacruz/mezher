export const MINI_ROUNDS = 3;
export const PICTURE_ITEMS = [
  { emoji: "🍎", name: "Äpple" },
  { emoji: "🐶", name: "Hund" },
  { emoji: "⚽", name: "Boll" },
  { emoji: "🚗", name: "Bil" },
  { emoji: "🌳", name: "Träd" },
  { emoji: "🧸", name: "Nalle" },
] as const;

export function createMissingPictures(round: number, random: () => number = Math.random) {
  const pool = [...PICTURE_ITEMS];
  const pictures: (typeof PICTURE_ITEMS)[number][] = [];
  const count = Math.min(5, Math.max(3, round + 2));
  while (pictures.length < count) {
    const index = Math.min(pool.length - 1, Math.max(0, Math.floor(random() * pool.length)));
    const item = pool.splice(index, 1)[0];
    if (item) pictures.push(item);
  }
  return { pictures, missing: Math.min(count - 1, Math.max(0, Math.floor(random() * count))) };
}

// Times relative to the first clap; each round adds one beat.
export const RHYTHMS = [[0, 800], [0, 800, 1600], [0, 800, 2000, 2800]] as const;

export function matchesRhythm(taps: readonly number[], beats: readonly number[]): boolean {
  if (taps.length !== beats.length || taps.length === 0) return false;
  const first = taps[0] ?? 0;
  return taps.every((tap, i) => {
    if (i === 0) return true;
    const gap = tap - (taps[i - 1] ?? first);
    const expected = (beats[i] ?? 0) - (beats[i - 1] ?? 0);
    return gap >= Math.max(150, expected - 500) && gap <= expected + 500;
  });
}

export function trafficTap(light: "green" | "red", count: number) {
  return light === "green" ? Math.min(3, count + 1) : 0;
}