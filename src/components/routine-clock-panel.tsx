import { useEffect, useState } from "react";
import { DayTimeline, RoutineClock } from "@/components/routine-clock";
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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);

  const key = now ? scheduleKeyForDate(now) : "vardag";
  const blocks = blocksForSchedule(state, key);
  if (blocks.length === 0) return null;

  const status = clockStatus(blocks, now ?? new Date(0));
  const block = mounted ? (status.active ?? status.next) : null;
  const blockTasks = block
    ? block.taskIds
        .map((id) => state.tasks.find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t))
    : [];

  return (
    <section className="space-y-3">
      <div className="space-y-1 px-1 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-brand">
          ⏰ Rutinklocka · {SCHEDULE_LABEL[key]}
        </p>
      </div>

      {/* Liten informationsruta ovanför klockan så den analoga klockan får mest plats. */}
      {mounted && (
        <div className="max-w-[480px] mx-auto">
          {status.active ? (
            <div
              className="rounded-[24px] p-3 md:p-4 flex items-center justify-center gap-3 md:gap-4 ring-1 ring-black/5"
              style={{ background: BLOCK_COLOR[status.active.color].soft }}
            >
              <div className="text-4xl md:text-5xl leading-none animate-float-bob shrink-0">
                {status.active.emoji}
              </div>
              <div className="text-left min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                  Nu
                </p>
                <p
                  className="text-xl md:text-2xl font-bold font-display leading-tight truncate"
                  style={{ color: BLOCK_COLOR[status.active.color].ink }}
                >
                  {status.active.title}
                </p>
                <p className="text-sm md:text-base font-bold text-zinc-600">
                  {minutesLabel(status.remaining)}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-[24px] p-3 md:p-4 bg-white ring-1 ring-black/5 text-center">
              <p className="text-4xl md:text-5xl leading-none">🎈</p>
              <p className="mt-1 text-xl md:text-2xl font-bold font-display text-zinc-600">
                Ledig stund
              </p>
              {status.next && (
                <p className="text-sm md:text-base font-semibold text-zinc-500">
                  {status.next.emoji} {status.next.title} om {status.untilNext} min
                </p>
              )}
            </div>
          )}
        </div>
      )}

      <div className="routine-clock-stage bg-white ring-1 ring-black/5 rounded-[32px] p-2 md:p-3 mx-auto max-w-[980px]">
        <RoutineClock />
      </div>

      {/* Information under klockan, utan barnväljare eller avbockning. */}
      {mounted && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start pt-2">
          {block && (
            <div className="space-y-4">
              <div className="px-1">
                <h3 className="text-xl md:text-2xl font-semibold font-display min-w-0 truncate">
                  {block.emoji} {block.title} – uppgifter nu
                </h3>
              </div>

              {blockTasks.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {blockTasks.map((task) => {
                    const child =
                      state.children.find((item) => item.id === task.childId) ??
                      state.children[0];
                    return child ? (
                      <ReadOnlyTaskCard key={task.id} task={task} child={child} />
                    ) : null;
                  })}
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

          <div className="space-y-3">
            <h3 className="text-xl font-semibold font-display px-1">Dagens tider</h3>
            <DayTimeline />
          </div>
        </div>
      )}
    </section>
  );
}
