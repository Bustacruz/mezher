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
    <div className="bg-card-soft ring-1 ring-black/5 p-2.5 rounded-[18px] flex items-center gap-2.5 min-w-[150px]">
      <div className="size-11 shrink-0 bg-white rounded-xl ring-1 ring-black/5 grid place-items-center text-3xl leading-none shadow-sm">
        {task.emoji}
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="text-sm font-semibold font-display truncate">
          {task.title}
        </h4>
        <div className={`inline-flex ${c.soft} ${c.text} px-2 py-0.5 rounded-full text-[11px] font-bold`}>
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
    <section className="clock-panel h-full min-h-0 flex flex-col gap-1.5">
      <div className="shrink-0 px-1 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-brand">
          ⏰ Rutinklocka · {SCHEDULE_LABEL[key]}
        </p>
      </div>

      {/* Huvudlayout: porträtt = staplad, landscape = klocka vänster + info höger */}
      <div className="clock-layout min-h-0 flex-1 flex flex-col landscape:flex-row landscape:items-stretch landscape:gap-4 landscape:lg:gap-6">
        {/* Vänster kolumn: info + klocka */}
        <div className="clock-primary min-h-0 flex-1 landscape:flex-[1.7] landscape:min-w-0 flex flex-col gap-1.5">
          {/* Liten informationsruta ovanför klockan så den analoga klockan får mest plats. */}
          {mounted && (
            <div className="max-w-[420px] landscape:max-w-none mx-auto landscape:mx-0 shrink-0">
              {status.active ? (
                <div
                  className="rounded-[18px] px-3 py-1.5 landscape:py-1 flex items-center justify-center gap-2 ring-1 ring-black/5"
                  style={{ background: BLOCK_COLOR[status.active.color].soft }}
                >
                  <div className="text-3xl landscape:text-2xl leading-none shrink-0">
                    {status.active.emoji}
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-[10px] landscape:text-[9px] font-bold uppercase tracking-widest text-zinc-500">
                      Nu
                    </p>
                    <p
                      className="text-base landscape:text-sm font-bold font-display leading-tight truncate"
                      style={{ color: BLOCK_COLOR[status.active.color].ink }}
                    >
                      {status.active.title}
                    </p>
                    <p className="text-xs landscape:text-[11px] font-bold text-zinc-600 leading-tight">
                      {minutesLabel(status.remaining)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-[18px] px-3 py-1.5 landscape:py-1 bg-white ring-1 ring-black/5 text-center">
                  <p className="text-2xl landscape:text-xl leading-none">🎈</p>
                  <p className="text-base landscape:text-sm font-bold font-display text-zinc-600">
                    Ledig stund
                  </p>
                  {status.next && (
                    <p className="text-xs landscape:text-[11px] font-semibold text-zinc-500">
                      {status.next.emoji} {status.next.title} om {status.untilNext} min
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="routine-clock-stage min-h-0 bg-white ring-1 ring-black/5 rounded-[24px] p-1.5 md:p-2 mx-auto landscape:mx-auto">
            <RoutineClock />
          </div>
        </div>

        {/* Höger kolumn: uppgifter nu + dagens tider */}
        {mounted && (
          <div className="clock-details min-h-0 shrink-0 landscape:flex-1 landscape:min-w-[240px] landscape:max-w-[390px] flex flex-col gap-2 pt-1 landscape:pt-0 overflow-hidden">
            {block && (
              <div className="min-h-0 flex flex-col gap-1.5">
                <div className="px-1">
                  <h3 className="text-base font-semibold font-display min-w-0 truncate">
                    {block.emoji} {block.title} – uppgifter nu
                  </h3>
                </div>

                {blockTasks.length > 0 ? (
                  <div className="flex landscape:grid landscape:grid-cols-1 gap-2 overflow-x-auto landscape:overflow-y-auto pb-1 min-h-0">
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
                  <div className="bg-white ring-1 ring-black/5 rounded-[18px] p-3 text-center">
                    <div className="text-3xl">🎈</div>
                    <p className="font-semibold font-display text-sm">
                      Inga uppgifter i det här tidsblocket
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="shrink-0 space-y-1.5">
              <h3 className="text-base font-semibold font-display px-1">Dagens tider</h3>
              <DayTimeline />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
