import { useEffect, useState } from "react";
import { DayTimeline, RoutineClock } from "@/components/routine-clock";
import { ChildAvatar } from "@/components/child-avatar";
import { useFamily } from "@/lib/family-store";
import { BLOCK_COLOR, COLOR_MAP } from "@/lib/family-types";
import type { Child, Task } from "@/lib/family-types";
import {
  SCHEDULE_LABEL,
  blocksForSchedule,
  clockStatus,
  minutesLabel,
  scheduleKeyForDate,
} from "@/lib/clock";

/** Visar en uppgift utan att den kan klickas av. */
function ReadOnlyTaskCard({ task, child }: { task: Task; child: Child }) {
  const c = COLOR_MAP[child.color];
  return (
    <div className="bg-card-soft ring-1 ring-black/5 p-4 rounded-[24px] flex items-center gap-4">
      <div className="size-16 shrink-0 bg-white rounded-2xl ring-1 ring-black/5 grid place-items-center text-4xl leading-none shadow-sm">
        {task.emoji}
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <h4 className="text-base font-semibold font-display truncate">
          {task.title}
        </h4>
        <div className={`inline-flex ${c.soft} ${c.text} px-2.5 py-1 rounded-full text-xs font-bold`}>
          +{task.points} ⭐
        </div>
      </div>
    </div>
  );
}

/** Rutinklockan som en sektion. */
export function RoutineClockPanel() {
  const state = useFamily();
  const [now, setNow] = useState<Date | null>(null);
  const [childId, setChildId] = useState<string>("");

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);

  const key = now ? scheduleKeyForDate(now) : "vardag";
  const blocks = blocksForSchedule(state, key);
  if (blocks.length === 0) return null;

  const status = clockStatus(blocks, now ?? new Date(0));
  const block = status.active ?? status.next;
  const blockTasks = block
    ? block.taskIds
        .map((id) => state.tasks.find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t))
    : [];

  const child =
    state.children.find((c) => c.id === childId) ?? state.children[0] ?? null;
  const visibleTasks = child
    ? blockTasks.filter((t) => t.childId === "all" || t.childId === child.id)
    : [];

  return (
    <section className="space-y-6">
      <div className="space-y-1 px-1 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-brand">
          ⏰ Rutinklocka · {SCHEDULE_LABEL[key]}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Vänster kolumn: aktuellt block + klocka */}
        <div className="space-y-5">
          {/* Aktuellt block – ovanför klockan */}
          <div className="max-w-[720px] mx-auto lg:mx-0">
            {status.active ? (
              <div
                className="rounded-[32px] p-5 md:p-6 flex items-center justify-center gap-5 ring-1 ring-black/5"
                style={{ background: BLOCK_COLOR[status.active.color].soft }}
              >
                <div className="text-7xl md:text-8xl leading-none animate-float-bob shrink-0">
                  {status.active.emoji}
                </div>
                <div className="text-left min-w-0">
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                    Nu
                  </p>
                  <p
                    className="text-3xl md:text-4xl font-bold font-display leading-tight truncate"
                    style={{ color: BLOCK_COLOR[status.active.color].ink }}
                  >
                    {status.active.title}
                  </p>
                  <p className="text-lg md:text-xl font-bold text-zinc-600">
                    {minutesLabel(status.remaining)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-[32px] p-5 md:p-6 bg-white ring-1 ring-black/5 text-center">
                <p className="text-6xl md:text-7xl leading-none">🎈</p>
                <p className="mt-2 text-2xl md:text-3xl font-bold font-display text-zinc-600">
                  Ledig stund
                </p>
                {status.next && (
                  <p className="text-lg font-semibold text-zinc-500">
                    {status.next.emoji} {status.next.title} om {status.untilNext} min
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Stor klocka */}
          <div className="bg-white ring-1 ring-black/5 rounded-[40px] p-4 md:p-6">
            <RoutineClock />
          </div>
        </div>

        {/* Höger kolumn: uppgifter + dagens tider */}
        <div className="space-y-5">
          {block && (
            <div className="space-y-4">
              <div className="flex items-end justify-between gap-4 flex-wrap px-1">
                <h3 className="text-xl md:text-2xl font-semibold font-display min-w-0 truncate">
                  {block.emoji} {block.title} – uppgifter nu
                </h3>
                <div className="flex gap-2 flex-wrap">
                  {state.children.map((c) => {
                    const active = child?.id === c.id;
                    return (
                      <button
                        key={c.id}
                        onClick={() => setChildId(c.id)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-2xl font-semibold text-sm ${
                          active
                            ? `${COLOR_MAP[c.color].bg} text-white`
                            : "bg-white ring-1 ring-black/5 text-zinc-500"
                        }`}
                      >
                        <ChildAvatar child={c} size={40} />
                        <span className="truncate max-w-[80px]">{c.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {child && visibleTasks.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
                  {visibleTasks.map((t) => (
                    <ReadOnlyTaskCard key={t.id} task={t} child={child} />
                  ))}
                </div>
              ) : (
                <div className="bg-white ring-1 ring-black/5 rounded-[24px] p-8 text-center space-y-2">
                  <div className="text-6xl">🎈</div>
                  <p className="font-semibold font-display text-lg">
                    Inga uppgifter i det här tidsblocket
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Dagens tider */}
          <div className="space-y-3">
            <h3 className="text-xl font-semibold font-display px-1">Dagens tider</h3>
            <DayTimeline />
          </div>
        </div>
      </div>
    </section>
  );
}
