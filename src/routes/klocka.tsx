import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { DayTimeline, RoutineClock } from "@/components/routine-clock";
import { TaskCard } from "@/components/task-card";
import { ChildAvatar } from "@/components/child-avatar";
import { useFamily } from "@/lib/family-store";
import { BLOCK_COLOR, COLOR_MAP } from "@/lib/family-types";
import {
  SCHEDULE_LABEL,
  blocksForSchedule,
  clockStatus,
  scheduleKeyForDate,
} from "@/lib/clock";

export const Route = createFileRoute("/klocka")({
  head: () => ({
    meta: [
      { title: "Rutinklocka – Vår Familj" },
      {
        name: "description",
        content:
          "En stor analog rutinklocka som visar dagens tidsblock i färg, hur lång tid som är kvar och vilka uppgifter som hör till just nu.",
      },
      { property: "og:title", content: "Rutinklocka – Vår Familj" },
      {
        property: "og:description",
        content:
          "Visuell rutinklocka för barn: färgade tidsblock, nedräkning och dagens uppgifter.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: KlockaPage,
});

function KlockaPage() {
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
    <AppShell>
      <section className="space-y-2 px-1">
        <p className="text-xs font-bold uppercase tracking-widest text-brand">
          ⏰ Rutinklocka · {SCHEDULE_LABEL[key]}
        </p>
        <h2 className="text-2xl md:text-3xl font-semibold font-display">
          Vad händer just nu?
        </h2>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-8 items-start">
        <div className="bg-white ring-1 ring-black/5 rounded-[36px] p-4 md:p-8">
          <RoutineClock />
        </div>

        <div className="space-y-6">
          {status.next && (
            <div
              className="rounded-[28px] p-5 flex items-center gap-4 ring-1 ring-black/5"
              style={{ background: BLOCK_COLOR[status.next.color].soft }}
            >
              <div className="text-7xl leading-none animate-float-bob">
                {status.next.emoji}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                  Sedan
                </p>
                <p
                  className="text-2xl font-bold font-display"
                  style={{ color: BLOCK_COLOR[status.next.color].ink }}
                >
                  {status.next.title}
                </p>
                <p className="text-sm font-bold text-zinc-600 tabular-nums">
                  {status.next.start}–{status.next.end}
                </p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-xl font-semibold font-display px-1">
              Dagens tider
            </h3>
            <DayTimeline />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4 flex-wrap px-1">
          <h3 className="text-xl md:text-2xl font-semibold font-display">
            {block
              ? `${block.emoji} ${block.title} – dina uppgifter`
              : "Inga tidsblock ännu"}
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
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        {child && visibleTasks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleTasks.map((t) => (
              <TaskCard key={t.id} task={t} child={child} />
            ))}
          </div>
        ) : (
          <div className="bg-white ring-1 ring-black/5 rounded-[24px] p-10 text-center space-y-2">
            <div className="text-6xl">🎈</div>
            <p className="font-semibold font-display text-lg">
              Inga uppgifter i det här tidsblocket
            </p>
            <p className="text-sm text-zinc-500">
              Föräldrarna kopplar uppgifter till tidsblock i föräldraläget.
            </p>
          </div>
        )}
      </section>
    </AppShell>
  );
}
