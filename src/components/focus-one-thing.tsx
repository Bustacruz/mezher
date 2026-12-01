import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ChildAvatar } from "@/components/child-avatar";
import { useNow } from "@/hooks/use-now";
import { celebrateTask, playFocusChime } from "@/lib/celebrate";
import { fireConfetti } from "@/lib/confetti";
import {
  awardFocusStars,
  completeTask,
  isTaskDoneToday,
  isTaskPending,
  tasksForChild,
  useFamily,
} from "@/lib/family-store";
import type { Child } from "@/lib/family-types";
import { earnsTimeBonus, FOCUS_RULES } from "@/lib/focus-rules";

type TimerMinutes = (typeof FOCUS_RULES.timerOptionsMinutes)[number];

export function OneThingMode({ child }: { child: Child }) {
  const state = useFamily();
  const [minutes, setMinutes] = useState<TimerMinutes>(5);
  const [deadline, setDeadline] = useState(() => Date.now() + 5 * 60 * 1000);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const completedTaskRef = useRef<string | null>(null);
  const tasks = tasksForChild(state, child.id).filter(
    (task) => !isTaskDoneToday(task, child.id) && !isTaskPending(task, child.id),
  );
  const current = tasks[0];
  const currentId = current?.id;
  const now = useNow(Boolean(current));
  const durationMs = minutes * 60 * 1000;
  const remaining = Math.max(0, deadline - now);
  const progress = Math.max(0, Math.min(100, (remaining / durationMs) * 100));

  useEffect(() => {
    setDeadline(Date.now() + minutes * 60 * 1000);
  }, [currentId, minutes]);

  const finish = () => {
    if (!current || completedTaskRef.current === current.id) return;
    completedTaskRef.current = current.id;
    const bonus = earnsTimeBonus(Date.now(), deadline);
    completeTask(current.id, child.id);
    if (bonus) {
      awardFocusStars(child.id, "tidsbonus", FOCUS_RULES.timeBonusStars);
      fireConfetti();
    }
    celebrateTask(buttonRef.current);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-center gap-2" aria-label="Välj tid">
        {FOCUS_RULES.timerOptionsMinutes.map((option) => (
          <button
            key={option}
            onClick={() => setMinutes(option)}
            aria-pressed={minutes === option}
            className={`min-h-12 min-w-20 rounded-2xl px-4 text-base font-bold transition-transform active:scale-95 ${
              minutes === option
                ? "bg-brand text-primary-foreground"
                : "bg-card text-muted-foreground ring-2 ring-border"
            }`}
          >
            {option} min
          </button>
        ))}
      </div>

      {current ? (
        <div
          key={current.id}
          className="focus-timer-ring animate-focus-slide rounded-[40px] p-2.5 shadow-sm"
          style={{ "--focus-progress": progress } as CSSProperties}
          aria-label="Visuell tidsring"
        >
          <div className="flex min-h-[390px] flex-col items-center justify-center gap-6 rounded-[32px] bg-card px-6 py-8 text-center">
            <div className="text-[7rem] leading-none" aria-hidden="true">
              {current.emoji}
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
                {current.title}
              </h3>
              <p className="text-sm font-semibold text-accent-strong">
                +{FOCUS_RULES.timeBonusStars} ⭐ tidsbonus
              </p>
            </div>
            <button
              ref={buttonRef}
              onClick={finish}
              className="min-h-20 w-full max-w-md rounded-3xl bg-kid-green px-6 py-5 text-2xl font-bold text-primary-foreground shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              Jag är klar! ✓
            </button>
          </div>
        </div>
      ) : (
        <div className="flex min-h-[390px] flex-col items-center justify-center gap-5 rounded-[40px] bg-card p-8 text-center ring-2 ring-border">
          <div className="text-[7rem] leading-none" aria-hidden="true">
            🎉
          </div>
          <h3 className="font-display text-3xl font-semibold text-ink">Alla klara!</h3>
          <ChildAvatar child={child} size={72} />
        </div>
      )}

      <QuietChews child={child} />
    </div>
  );
}

type QuietPhase = "idle" | "quiet" | "talk";

function QuietChews({ child }: { child: Child }) {
  const [phase, setPhase] = useState<QuietPhase>("idle");
  const [endAt, setEndAt] = useState(0);
  const awarded = useRef(false);
  const active = phase !== "idle";
  const now = useNow(active);
  const durationMinutes = phase === "talk" ? FOCUS_RULES.talkMinutes : FOCUS_RULES.quietMinutes;
  const progress = active
    ? Math.max(0, Math.min(100, ((endAt - now) / (durationMinutes * 60 * 1000)) * 100))
    : 100;

  useEffect(() => {
    if (phase === "idle" || now < endAt) return;
    if (phase === "quiet") {
      if (!awarded.current) {
        awarded.current = true;
        awardFocusStars(child.id, "tysta-tuggor", FOCUS_RULES.quietStars);
      }
      playFocusChime(true);
      setPhase("talk");
      setEndAt(Date.now() + FOCUS_RULES.talkMinutes * 60 * 1000);
      return;
    }
    playFocusChime(true);
    setPhase("idle");
  }, [child.id, endAt, now, phase]);

  const toggle = () => {
    if (active) {
      setPhase("idle");
      return;
    }
    awarded.current = false;
    setPhase("quiet");
    setEndAt(Date.now() + FOCUS_RULES.quietMinutes * 60 * 1000);
  };

  const label =
    phase === "quiet"
      ? "🤫 Tysta tuggor"
      : phase === "talk"
        ? `💬 Prat-paus (${FOCUS_RULES.talkMinutes} min)`
        : `🤫 Tysta tuggor (${FOCUS_RULES.quietMinutes} min)`;

  return (
    <div className="rounded-[28px] bg-card p-3 ring-2 ring-border">
      <button
        onClick={toggle}
        aria-pressed={active}
        aria-label={active ? `${label}. Tryck för att stoppa` : label}
        className={`flex min-h-16 w-full items-center justify-center gap-3 rounded-3xl px-5 text-lg font-bold transition-transform active:scale-[0.98] ${
          phase === "talk"
            ? "bg-kid-amber-soft text-kid-amber"
            : phase === "quiet"
              ? "bg-kid-blue-soft text-kid-blue"
              : "bg-brand-light text-brand"
        }`}
      >
        <span className={active ? "animate-focus-breathe text-3xl" : "text-3xl"}>
          {phase === "talk" ? "💬" : "🤫"}
        </span>
        {label.replace(/^🤫 |^💬 /, "")}
      </button>
      {active && (
        <div className="px-3 pb-1 pt-3" role="status" aria-live="polite">
          <div className="h-3 overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${
                phase === "talk" ? "bg-kid-amber" : "bg-kid-blue"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="pt-2 text-center text-xs font-semibold text-muted-foreground">
            {phase === "quiet" ? `Tyst tid • +${FOCUS_RULES.quietStars} ⭐` : "Nu får vi prata"}
          </p>
        </div>
      )}
    </div>
  );
}
