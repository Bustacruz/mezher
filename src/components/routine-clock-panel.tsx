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
    <div className="bg-card-soft ring-1 ring-black/5 p-4 landscape:p-3 rounded-[24px] flex items-center gap-4 landscape:gap-3">
      <div className="size-16 landscape:size-14 shrink-0 bg-white rounded-2xl ring-1 ring-black/5 grid place-items-center text-4xl landscape:text-3xl leading-none shadow-sm">
        {task.emoji}
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <h4 className="text-base landscape:text-sm font-semibold font-display truncate">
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
    <section className="space-y-3 landscape:space-y-2">
      <div className="space-y-1 px-1 text-center landscape:pb-1">
        <p className="text-xs font-bold uppercase tracking-widest text-brand">
          ⏰ Rutinklocka · {SCHEDULE_LABEL[key]}
        </p>
      </div>

      {/* Huvudlayout: porträtt = staplad, landscape = klocka vänster + info höger */}
      <div className="flex flex-col landscape:flex-row landscape:items-start landscape:gap-5 landscape:lg:gap-8">
        {/* Vänster kolumn: info + klocka */}
        <div className="flex-1 landscape:flex-[1.55] landscape:min-w-0 space-y-3 landscape:space-y-2">
          {/* Liten informationsruta ovanför klockan så den analoga klockan får mest plats. */}
          {mounted && (
            <div className="max-w-[480px] landscape:max-w-none mx-auto landscape:mx-0">
              {status.active ? (
                <div
                  className="rounded-[24px] p-3 landscape:p-2 flex items-center justify-center gap-3 landscape:gap-2 ring-1 ring-black/5"
                  style={{ background: BLOCK_COLOR[status.active.color].soft }}
                >
                  <div className="text-4xl landscape:text-3xl leading-none animate-float-bob shrink-0">
                    {status.active.emoji}
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-[10px] landscape:text-[9px] font-bold uppercase tracking-widest text-zinc-500">
                      Nu
                    </p>
                    <p
                      className="text-xl landscape:text-lg font-bold font-display leading-tight truncate"
                      style={{ color: BLOCK_COLOR[status.active.color].ink }}
                    >
                      {status.active.title}
                    </p>
                    <p className="text-sm landscape:text-xs font-bold text-zinc-600">
                      {minutesLabel(status.remaining)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-[24px] p-3 landscape:p-2 bg-white ring-1 ring-black/5 text-center">
                  <p className="text-4xl landscape:text-3xl leading-none">🎈</p>
                  <p className="mt-1 text-xl landscape:text-lg font-bold font-display text-zinc-600">
                    Ledig stund
                  </p>
                  {status.next && (
                    <p className="text-sm landscape:text-xs font-semibold text-zinc-500">
                      {status.next.emoji} {status.next.title} om {status.untilNext} min
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="routine-clock-stage bg-white ring-1 ring-black/5 rounded-[32px] p-2 md:p-3 mx-auto landscape:mx-0">
            <RoutineClock />
          </div>
        </div>

        {/* Höger kolumn: uppgifter nu + dagens tider */}
        {mounted && (
          <div className="flex-1 landscape:w-[36%] landscape:min-w-[260px] landscape:max-w-[420px] space-y-4 landscape:space-y-3 pt-2 landscape:pt-0">
            {block && (
              <div className="space-y-3 landscape:space-y-2">
                <div className="px-1">
                  <h3 className="text-xl landscape:text-lg font-semibold font-display min-w-0 truncate">
                    {block.emoji} {block.title} – uppgifter nu
                  </h3>
                </div>

                {blockTasks.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 landscape:grid-cols-1 gap-4 landscape:gap-3">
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
                  <div className="bg-white ring-1 ring-black/5 rounded-[24px] p-8 landscape:p-6 text-center space-y-2">
                    <div className="text-6xl landscape:text-5xl">🎈</div>
                    <p className="font-semibold font-display text-lg landscape:text-base">
                      Inga uppgifter i det här tidsblocket
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-3 landscape:space-y-2">
              <h3 className="text-xl landscape:text-lg font-semibold font-display px-1">Dagens tider</h3>
              <DayTimeline />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
