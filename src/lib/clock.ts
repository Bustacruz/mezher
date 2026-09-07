import type { FamilyState, ScheduleKey, TimeBlock } from "./family-types";

/** "06:30" -> 390 minuter efter midnatt. */
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map((n) => parseInt(n, 10));
  return (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m);
}

export function fromMinutes(min: number): string {
  const m = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export function scheduleKeyForDate(d: Date): ScheduleKey {
  const day = d.getDay();
  if (day === 6) return "lordag";
  if (day === 0) return "sondag";
  return "vardag";
}

/** Alla tidsblock som gäller ett visst schema, sorterade efter starttid. */
export function blocksForSchedule(
  state: FamilyState,
  key: ScheduleKey,
): TimeBlock[] {
  return (state.timeBlocks ?? [])
    .filter((b) => b.schedules.includes(key))
    .slice()
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
}

export function blockLength(b: TimeBlock): number {
  const len = toMinutes(b.end) - toMinutes(b.start);
  return len <= 0 ? len + 1440 : len;
}

export interface ClockStatus {
  active: TimeBlock | null;
  next: TimeBlock | null;
  /** Minuter kvar av aktivt block (uppåtavrundat). */
  remaining: number;
  /** 0-1 hur mycket av blocket som gått. */
  elapsedRatio: number;
  /** Minuter tills nästa block börjar. */
  untilNext: number;
}

export function clockStatus(blocks: TimeBlock[], now: Date): ClockStatus {
  const nowMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  let active: TimeBlock | null = null;
  for (const b of blocks) {
    const s = toMinutes(b.start);
    const e = s + blockLength(b);
    if (nowMin >= s && nowMin < e) {
      active = b;
      break;
    }
  }
  const upcoming = blocks.filter((b) => toMinutes(b.start) > nowMin);
  const next = active
    ? (blocks.find((b) => toMinutes(b.start) >= toMinutes(active!.start) + blockLength(active!)) ??
      upcoming[0] ??
      null)
    : (upcoming[0] ?? blocks[0] ?? null);

  let remaining = 0;
  let elapsedRatio = 0;
  if (active) {
    const s = toMinutes(active.start);
    const len = blockLength(active);
    remaining = Math.max(0, Math.ceil(s + len - nowMin));
    elapsedRatio = Math.min(1, Math.max(0, (nowMin - s) / len));
  }
  const untilNext = next ? Math.max(0, Math.ceil(toMinutes(next.start) - nowMin)) : 0;
  return { active, next, remaining, elapsedRatio, untilNext };
}

/** Formaterar minuter som barnvänlig text. */
export function minutesLabel(min: number): string {
  if (min <= 0) return "strax klart";
  if (min < 60) return `${min} minut${min === 1 ? "" : "er"} kvar`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h} timme${h === 1 ? "" : "s"} kvar` : `${h} h ${m} min kvar`;
}

export const SCHEDULE_LABEL: Record<ScheduleKey, string> = {
  vardag: "Vardagar",
  lordag: "Lördag",
  sondag: "Söndag",
};
