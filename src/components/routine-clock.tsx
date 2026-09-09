import { useEffect, useMemo, useRef, useState } from "react";
import { BLOCK_COLOR } from "@/lib/family-types";
import type { TimeBlock } from "@/lib/family-types";
import {
  blockLength,
  blocksForSchedule,
  clockStatus,
  minutesLabel,
  scheduleKeyForDate,
  toMinutes,
} from "@/lib/clock";
import { useFamily } from "@/lib/family-store";

const R = 100;
const OUTER = 92;
const INNER = 70;

function pt(angleDeg: number, r: number) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [R + r * Math.cos(a), R + r * Math.sin(a)] as const;
}

/**
 * Ringsegment mellan två minuter av den AKTUELLA timmen (0-60),
 * så att segmenten följer minutvisaren.
 */
function arcPath(startMin: number, endMin: number) {
  const span = Math.max(0.01, Math.min(60, endMin - startMin));
  const a0 = (startMin / 60) * 360;
  const a1 = a0 + (span / 60) * 360;
  const [x0, y0] = pt(a0, OUTER);
  const [x1, y1] = pt(a1, OUTER);
  const [x2, y2] = pt(a1, INNER);
  const [x3, y3] = pt(a0, INNER);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${x0} ${y0} A ${OUTER} ${OUTER} 0 ${large} 1 ${x1} ${y1} L ${x2} ${y2} A ${INNER} ${INNER} 0 ${large} 0 ${x3} ${y3} Z`;
}

export function RoutineClock() {
  const state = useFamily();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const scheduleKey = now ? scheduleKeyForDate(now) : "vardag";
  const blocks = useMemo(
    () => blocksForSchedule(state, scheduleKey),
    [state, scheduleKey],
  );
  const status = useMemo(
    () => clockStatus(blocks, now ?? new Date(0)),
    [blocks, now],
  );

  // Övergångsanimation när ett nytt block startar
  const prevActive = useRef<string | null>(null);
  const [transition, setTransition] = useState<TimeBlock | null>(null);
  useEffect(() => {
    if (!now) return;
    const id = status.active?.id ?? null;
    if (prevActive.current !== null && id !== prevActive.current && status.active) {
      setTransition(status.active);
      const t = setTimeout(() => setTransition(null), 4500);
      prevActive.current = id;
      return () => clearTimeout(t);
    }
    prevActive.current = id;
  }, [status.active?.id, now]);

  if (!now) {
    return (
      <div className="aspect-square w-full max-w-[560px] mx-auto rounded-full bg-white ring-1 ring-black/5" />
    );
  }

  const h = now.getHours();
  const m = now.getMinutes();
  const s = now.getSeconds();
  const nowMin = h * 60 + m + s / 60;
  const hourAngle = ((nowMin % 720) / 720) * 360;
  const minAngle = ((m + s / 60) / 60) * 360;

  // Block som överlappar den aktuella timmen, klippta till 0-60 minuter
  const hourStart = h * 60;
  const hourSegments: { block: TimeBlock; from: number; to: number }[] = blocks
    .map((b) => {
      const s0 = toMinutes(b.start);
      const e0 = s0 + blockLength(b);
      const from = Math.max(s0, hourStart) - hourStart;
      const to = Math.min(e0, hourStart + 60) - hourStart;
      return { block: b, from, to };
    })
    .filter((seg) => seg.to > seg.from);


  return (
    <div className="relative w-full max-w-[560px] mx-auto">
      <svg viewBox="0 0 200 200" className="w-full drop-shadow-sm">
        <circle cx={R} cy={R} r={98} fill="#ffffff" />
        <circle cx={R} cy={R} r={98} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="2" />

        {/* Tidsblock för den aktuella timmen – följer minutvisaren */}
        {hourSegments.map((seg) => {
          const col = BLOCK_COLOR[seg.block.color];
          const nowInHour = m + s / 60;
          const isActive = nowInHour >= seg.from && nowInHour < seg.to;
          const done = nowInHour >= seg.to;
          const drainedStart = isActive ? nowInHour : seg.from;
          return (
            <g key={seg.block.id}>
              <path
                d={arcPath(seg.from, seg.to)}
                fill={col.hex}
                opacity={done ? 0.16 : isActive ? 0.28 : 0.55}
              />
              {isActive && (
                <path
                  d={arcPath(drainedStart, seg.to)}
                  fill={col.hex}
                  stroke="#ffffff"
                  strokeWidth="1"
                />
              )}
            </g>
          );
        })}

        {/* Ikoner på segmenten */}
        {hourSegments.map((seg) => {
          const mid = (seg.from + seg.to) / 2;
          const [x, y] = pt((mid / 60) * 360, (OUTER + INNER) / 2);
          const nowInHour = m + s / 60;
          const isActive = nowInHour >= seg.from && nowInHour < seg.to;
          return (
            <text
              key={`i-${seg.block.id}`}
              x={x}
              y={y + 3}
              textAnchor="middle"
              fontSize={isActive ? 11 : 8}
            >
              {seg.block.emoji}
            </text>
          );
        })}


        {/* Timmarkeringar */}
        {Array.from({ length: 12 }).map((_, i) => {
          const [x, y] = pt(i * 30, 62);
          return (
            <text
              key={i}
              x={x}
              y={y + 3.5}
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="#a1a1aa"
            >
              {i === 0 ? 12 : i}
            </text>
          );
        })}

        {/* Visare */}
        <g transform={`rotate(${hourAngle} ${R} ${R})`}>
          <rect x={R - 3} y={R - 40} width="6" height="46" rx="3" fill="#18181b" />
        </g>
        <g transform={`rotate(${minAngle} ${R} ${R})`}>
          <rect x={R - 2} y={R - 58} width="4" height="64" rx="2" fill="#3f3f46" />
        </g>
        <circle cx={R} cy={R} r="4" fill="#18181b" />
      </svg>

      {/* Mittinfo */}
      <div className="absolute inset-0 grid place-items-center pointer-events-none">
        <div className="text-center px-6 translate-y-[26%]">
          {status.active ? (
            <>
              <div
                className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-bold text-sm md:text-lg"
                style={{
                  background: BLOCK_COLOR[status.active.color].soft,
                  color: BLOCK_COLOR[status.active.color].ink,
                }}
              >
                <span className="text-xl md:text-3xl">{status.active.emoji}</span>
                {status.active.title}
              </div>
              <p className="mt-1 text-lg md:text-2xl font-bold font-display text-ink">
                {minutesLabel(status.remaining)}
              </p>
            </>
          ) : (
            <>
              <p className="text-base md:text-xl font-bold font-display text-zinc-500">
                Ledig stund 🎈
              </p>
              {status.next && (
                <p className="text-sm md:text-lg font-semibold text-zinc-500">
                  {status.next.emoji} {status.next.title} om {status.untilNext} min
                </p>
              )}
            </>
          )}
          <p className="mt-0.5 text-2xl md:text-4xl font-bold font-display tabular-nums">
            {String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}
          </p>
        </div>
      </div>

      {transition && (
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <div
            className="animate-pop-in rounded-[32px] px-8 py-6 text-center shadow-xl ring-1 ring-black/5"
            style={{ background: BLOCK_COLOR[transition.color].soft }}
          >
            <p className="text-2xl font-bold font-display">Bra jobbat! 🎉</p>
            <p className="text-8xl my-2 animate-float-bob">{transition.emoji}</p>
            <p className="text-xl font-semibold">Nu börjar {transition.title}</p>
          </div>
        </div>
      )}
    </div>
  );
}

/** Vågrät tidslinje över dagens block – bra på liggande iPad och mobil. */
export function DayTimeline() {
  const state = useFamily();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  const key = now ? scheduleKeyForDate(now) : "vardag";
  const blocks = blocksForSchedule(state, key);
  const status = clockStatus(blocks, now ?? new Date(0));

  if (blocks.length === 0) return null;

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
      {blocks.map((b) => {
        const col = BLOCK_COLOR[b.color];
        const active = status.active?.id === b.id;
        return (
          <div
            key={b.id}
            className={`shrink-0 rounded-[24px] px-4 py-3 min-w-[140px] text-center ${
              active ? "ring-4 scale-[1.03]" : "ring-1 ring-black/5 opacity-80"
            } transition-transform`}
            style={{
              background: col.soft,
              ...(active ? { boxShadow: `0 0 0 4px ${col.hex}` } : {}),
            }}
          >
            <div className="text-5xl leading-none">{b.emoji}</div>
            <p className="mt-1 font-bold font-display text-sm" style={{ color: col.ink }}>
              {b.title}
            </p>
            <p className="text-xs font-bold text-zinc-500 tabular-nums">
              {b.start}–{b.end}
            </p>
          </div>
        );
      })}
    </div>
  );
}
