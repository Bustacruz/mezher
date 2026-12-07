import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useHydrated } from "@tanstack/react-router";
import { useNow } from "@/hooks/use-now";
import { celebrateTask } from "@/lib/celebrate";
import { fireConfetti } from "@/lib/confetti";
import {
  completeFocusTaskForAll,
  isFocusTaskDoneForAll,
  sharedFocusTasks,
  updateFocusSettings,
  useFamily,
} from "@/lib/family-store";
import { earnsTimeBonus } from "@/lib/focus-rules";

export function OneThingMode() {
  const state = useFamily();
  const hydrated = useHydrated();
  const { minutes, bonusStars } = state.focusSettings;
  const [deadline, setDeadline] = useState(() => Date.now() + minutes * 60 * 1000);
  const [selectedId, setSelectedId] = useState<string>("");
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tasks = sharedFocusTasks(state).filter((task) => !isFocusTaskDoneForAll(state, task.id));
  const current = tasks.find((t) => t.id === selectedId) ?? tasks[0];
  const currentId = current?.id;
  const now = useNow(Boolean(current));
  const durationMs = minutes * 60 * 1000;
  const remaining = Math.max(0, deadline - now);
  const progress = hydrated ? Math.max(0, Math.min(100, (remaining / durationMs) * 100)) : 100;

  useEffect(() => {
    setDeadline(Date.now() + minutes * 60 * 1000);
  }, [currentId, minutes]);

  const finish = () => {
    if (!current) return;
    const bonus = earnsTimeBonus(Date.now(), deadline);
    completeFocusTaskForAll(current.id, bonus ? bonusStars : 0);
    if (bonus && bonusStars > 0) fireConfetti();
    celebrateTask(buttonRef.current);
    setSelectedId("");
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberSetting
          label="⏱️ Tid (minuter)"
          value={minutes}
          min={1}
          max={120}
          onChange={(value) => updateFocusSettings({ minutes: value })}
        />
        <NumberSetting
          label="⭐ Tidsbonus (stjärnor)"
          value={bonusStars}
          min={0}
          max={100}
          onChange={(value) => updateFocusSettings({ bonusStars: value })}
        />
      </div>

      {current ? (
        <div
          className="focus-timer-ring rounded-[40px] p-2.5 shadow-sm"
          style={{ "--focus-progress": progress } as CSSProperties}
          aria-label="Visuell tidsring"
        >
          <div className="flex min-h-[390px] flex-col items-center justify-center gap-6 rounded-[32px] bg-card px-6 py-8 text-center">
            <label className="w-full max-w-md">
              <span className="sr-only">Välj uppgift</span>
              <select
                value={current.id}
                onChange={(e) => setSelectedId(e.target.value)}
                className="h-14 w-full rounded-2xl bg-muted px-4 text-lg font-semibold text-ink ring-2 ring-border"
              >
                {tasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.emoji} {t.title} (+{t.points} ⭐)
                  </option>
                ))}
              </select>
            </label>
            <div key={current.id} className="animate-focus-slide space-y-4">
              <div className="text-[7rem] leading-none" aria-hidden="true">
                {current.emoji}
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
                  {current.title}
                </h3>
                <p className="text-sm font-semibold text-accent-strong">
                  +{current.points} ⭐{bonusStars > 0 ? ` • +${bonusStars} ⭐ tidsbonus` : ""}
                </p>
              </div>
            </div>
            <button
              ref={buttonRef}
              onClick={finish}
              className="min-h-20 w-full max-w-md rounded-3xl bg-kid-green px-6 py-5 text-2xl font-bold text-primary-foreground shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              Alla är klara! ✓
            </button>
          </div>
        </div>
      ) : (
        <div className="flex min-h-[390px] flex-col items-center justify-center gap-5 rounded-[40px] bg-card p-8 text-center ring-2 ring-border">
          <div className="text-[7rem] leading-none" aria-hidden="true">
            🎉
          </div>
          <h3 className="font-display text-3xl font-semibold text-ink">Alla klara!</h3>
        </div>
      )}

    </div>
  );
}

function NumberSetting({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const clamp = (n: number) => Math.max(min, Math.min(max, Math.round(n)));
  const commit = (text: string) => {
    const n = Number(text);
    if (text.trim() === "" || !Number.isFinite(n)) {
      setDraft(String(value));
      return;
    }
    onChange(clamp(n));
  };
  const id = `focus-${label.replace(/[^a-zåäö]/gi, "")}`;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[24px] bg-card p-3 ring-2 ring-border">
      <label htmlFor={id} className="min-w-0 truncate pl-2 font-semibold text-ink">
        {label}
      </label>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(clamp(value - 1))}
          aria-label={`Minska ${label}`}
          className="size-12 rounded-2xl bg-muted text-2xl font-bold text-ink active:scale-95"
        >
          −
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={(e) => commit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit(e.currentTarget.value);
          }}
          className="h-12 w-16 rounded-2xl bg-muted text-center text-xl font-bold text-ink"
        />
        <button
          type="button"
          onClick={() => onChange(clamp(value + 1))}
          aria-label={`Öka ${label}`}
          className="size-12 rounded-2xl bg-muted text-2xl font-bold text-ink active:scale-95"
        >
          +
        </button>
      </div>
    </div>
  );
}

