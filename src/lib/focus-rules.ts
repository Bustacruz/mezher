export const FOCUS_RULES = {
  timerOptionsMinutes: [5, 10, 15] as const,
  timeBonusStars: 5,
  quietMinutes: 5,
  talkMinutes: 3,
  quietStars: 2,
  statueMinutes: 2,
  statueStars: 5,
  memoryLevels: 3,
  memoryFirstSequenceLength: 3,
  memoryStars: 10,
  detectiveItemCount: 3,
  detectiveStars: 5,
} as const;

export const MEMORY_ICONS = ["⛺", "🌳", "🐶", "☀️"] as const;

export const DETECTIVE_ITEMS = [
  { emoji: "🧦", label: "En strumpa" },
  { emoji: "🥄", label: "En sked" },
  { emoji: "📕", label: "En bok" },
  { emoji: "🧸", label: "En nalle" },
  { emoji: "🖍️", label: "En krita" },
  { emoji: "🧢", label: "En mössa" },
  { emoji: "🍎", label: "Ett äpple" },
  { emoji: "👟", label: "En sko" },
] as const;

export type DetectiveItem = (typeof DETECTIVE_ITEMS)[number];

export function earnsTimeBonus(now: number, deadline: number): boolean {
  return now < deadline;
}

export function memorySequenceLength(level: number): number {
  return FOCUS_RULES.memoryFirstSequenceLength + level - 1;
}

export function createMemorySequence(level: number, random: () => number = Math.random): number[] {
  return Array.from({ length: memorySequenceLength(level) }, () =>
    Math.min(MEMORY_ICONS.length - 1, Math.floor(random() * MEMORY_ICONS.length)),
  );
}

export function createDetectiveMission(random: () => number = Math.random): DetectiveItem[] {
  const pool: DetectiveItem[] = [...DETECTIVE_ITEMS];
  const mission: DetectiveItem[] = [];
  while (mission.length < FOCUS_RULES.detectiveItemCount && pool.length > 0) {
    const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
    const [item] = pool.splice(index, 1);
    if (item) mission.push(item);
  }
  return mission;
}

export const QUIET_OPTIONS = {
  quietMinutes: [2, 3, 4, 5, 6],
  talkMinutes: [2, 3, 5],
  rounds: [1, 2, 3, 4, 5],
  starsPerRound: [2, 5, 10],
} as const;
