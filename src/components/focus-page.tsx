import { useState } from "react";
import { BrainGames } from "@/components/focus-brain-games";
import { QuietChews } from "@/components/focus-quiet-chews";
import { OneThingMode } from "@/components/focus-one-thing";
import { useFamily } from "@/lib/family-store";

type FocusMode = "one" | "quiet" | "games";

export function FocusPage() {
  const state = useFamily();
  const [mode, setMode] = useState<FocusMode>("one");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section
        aria-label="Familjens stjärnor"
        className="flex items-center justify-center gap-3 rounded-[28px] bg-card px-4 py-4 ring-2 ring-border"
      >
        <span className="text-4xl" aria-hidden="true">
          👨‍👩‍👧‍👦
        </span>
        <span className="font-display text-xl font-semibold text-ink">Tillsammans</span>
        <span className="rounded-full bg-accent px-4 py-1 text-lg font-bold text-accent-strong">
          {state.familyPoints} ⭐
        </span>
      </section>

      <div
        className="grid grid-cols-3 gap-2 rounded-[28px] bg-muted p-2"
        role="tablist"
        aria-label="Fokusläge"
      >
        <button
          role="tab"
          aria-selected={mode === "one"}
          onClick={() => setMode("one")}
          className={`min-h-16 rounded-[22px] px-3 font-display text-lg font-semibold transition-all ${
            mode === "one" ? "bg-card text-brand shadow-sm" : "text-muted-foreground"
          }`}
        >
          ☝️ En sak i taget
        </button>
        <button
          role="tab"
          aria-selected={mode === "quiet"}
          onClick={() => setMode("quiet")}
          className={`min-h-16 rounded-[22px] px-3 font-display text-lg font-semibold transition-all ${
            mode === "quiet" ? "bg-card text-kid-blue shadow-sm" : "text-muted-foreground"
          }`}
        >
          🤫 Tysta tuggor
        </button>
        <button
          role="tab"
          aria-selected={mode === "games"}
          onClick={() => setMode("games")}
          className={`min-h-16 rounded-[22px] px-3 font-display text-lg font-semibold transition-all ${
            mode === "games" ? "bg-card text-kid-violet shadow-sm" : "text-muted-foreground"
          }`}
        >
          🧠 Hjärngympa
        </button>
      </div>

      <main key={mode}>{mode === "one" ? <OneThingMode /> : mode === "quiet" ? <QuietChews /> : <BrainGames />}</main>
    </div>
  );
}
