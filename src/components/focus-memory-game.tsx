import { useEffect, useRef, useState } from "react";
import { playFocusChime } from "@/lib/celebrate";
import { fireConfetti } from "@/lib/confetti";
import { awardFocusStars } from "@/lib/family-store";
import type { Child } from "@/lib/family-types";
import { createMemorySequence, FOCUS_RULES, MEMORY_ICONS } from "@/lib/focus-rules";

type MemoryPhase = "idle" | "showing" | "input" | "levelDone" | "lost" | "won";

const BUTTON_COLORS = [
  "bg-kid-blue-soft",
  "bg-kid-green-soft",
  "bg-kid-amber-soft",
  "bg-kid-pink-soft",
] as const;

export function MemoryGame({ child }: { child: Child }) {
  const [phase, setPhase] = useState<MemoryPhase>("idle");
  const [level, setLevel] = useState(1);
  const [sequence, setSequence] = useState<number[]>([]);
  const [inputCount, setInputCount] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const awarded = useRef(false);

  useEffect(() => {
    if (phase !== "showing") return;
    const timers: number[] = [];
    sequence.forEach((icon, index) => {
      timers.push(window.setTimeout(() => setActive(icon), 300 + index * 650));
      timers.push(window.setTimeout(() => setActive(null), 750 + index * 650));
    });
    timers.push(
      window.setTimeout(
        () => {
          setActive(null);
          setPhase("input");
        },
        sequence.length * 650 + 450,
      ),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [phase, sequence]);

  useEffect(() => {
    if (phase !== "levelDone") return;
    const timer = window.setTimeout(() => {
      const nextLevel = level + 1;
      setLevel(nextLevel);
      setSequence(createMemorySequence(nextLevel));
      setInputCount(0);
      setPhase("showing");
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [level, phase]);

  const start = () => {
    awarded.current = false;
    setLevel(1);
    setSequence(createMemorySequence(1));
    setInputCount(0);
    setActive(null);
    setPhase("showing");
  };

  const choose = (icon: number) => {
    if (phase !== "input") return;
    if (sequence[inputCount] !== icon) {
      setPhase("lost");
      return;
    }
    const nextCount = inputCount + 1;
    if (nextCount < sequence.length) {
      setInputCount(nextCount);
      return;
    }
    if (level < FOCUS_RULES.memoryLevels) {
      setPhase("levelDone");
      return;
    }
    if (!awarded.current) {
      awarded.current = true;
      awardFocusStars(child.id, "minnesleken", FOCUS_RULES.memoryStars);
    }
    setPhase("won");
    fireConfetti();
    playFocusChime();
  };

  const status =
    phase === "showing"
      ? "👀 Titta"
      : phase === "input"
        ? "👆 Din tur"
        : phase === "levelDone"
          ? "🌟 Bra!"
          : phase === "lost"
            ? "Försök igen!"
            : phase === "won"
              ? `Du klarade alla tre! +${FOCUS_RULES.memoryStars} ⭐`
              : "Titta och tryck i samma ordning";

  return (
    <div className="space-y-6 text-center">
      <div className="space-y-3">
        <div className="flex justify-center gap-2" aria-label={`Nivå ${level} av 3`}>
          {[1, 2, 3].map((step) => (
            <span
              key={step}
              className={`h-3 w-10 rounded-full ${
                step <= level && phase !== "idle" ? "bg-brand" : "bg-muted"
              }`}
            />
          ))}
        </div>
        <p className="min-h-8 font-display text-2xl font-semibold text-ink" role="status">
          {status}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {MEMORY_ICONS.map((icon, index) => (
          <button
            key={icon}
            onClick={() => choose(index)}
            disabled={phase !== "input"}
            aria-label={`Ikon ${index + 1}: ${icon}`}
            className={`grid aspect-square max-h-44 place-items-center rounded-[32px] text-7xl ring-border transition-all duration-150 sm:text-8xl ${BUTTON_COLORS[index]} ${
              active === index
                ? "scale-95 ring-8 ring-brand"
                : "ring-2 hover:scale-[1.02] active:scale-95"
            } ${phase === "input" ? "cursor-pointer" : "cursor-default"}`}
          >
            <span aria-hidden="true">{icon}</span>
          </button>
        ))}
      </div>

      {(phase === "idle" || phase === "lost" || phase === "won") && (
        <button
          onClick={start}
          className="min-h-16 w-full rounded-3xl bg-kid-violet px-6 text-xl font-bold text-primary-foreground transition-transform active:scale-[0.98]"
        >
          {phase === "idle" ? "Starta" : "Spela igen"}
        </button>
      )}
    </div>
  );
}
