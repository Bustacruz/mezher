import { useState } from "react";
import { BrainGames } from "@/components/focus-brain-games";
import { ChildAvatar } from "@/components/child-avatar";
import { OneThingMode } from "@/components/focus-one-thing";
import { useFamily } from "@/lib/family-store";
import { COLOR_MAP } from "@/lib/family-types";

type FocusMode = "one" | "games";

export function FocusPage() {
  const state = useFamily();
  const [selectedId, setSelectedId] = useState("");
  const [mode, setMode] = useState<FocusMode>("one");
  const child = state.children.find((item) => item.id === selectedId) ?? state.children[0];

  if (!child) {
    return (
      <div className="rounded-[32px] bg-card p-10 text-center ring-2 ring-border">
        <div className="text-7xl">🎯</div>
        <p className="mt-4 font-display text-2xl font-semibold text-ink">
          Lägg till ett barn i föräldraläget först
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section aria-label="Välj barn" className="space-y-3">
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {state.children.map((item) => {
            const selected = item.id === child.id;
            const colors = COLOR_MAP[item.color];
            return (
              <button
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                aria-pressed={selected}
                className={`flex min-w-0 flex-col items-center gap-2 rounded-[28px] px-2 py-4 ring-2 transition-transform active:scale-[0.98] sm:flex-row sm:justify-center sm:gap-3 sm:px-4 ${
                  selected ? `${colors.soft} ${colors.ring}` : "bg-card ring-border"
                }`}
              >
                <ChildAvatar child={item} size={64} />
                <span className="min-w-0 text-center sm:text-left">
                  <span
                    className={`block truncate font-display text-lg font-semibold ${selected ? colors.text : "text-ink"}`}
                  >
                    {item.name}
                  </span>
                  <span className="block text-sm font-bold text-accent-strong">
                    {item.points} ⭐
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div
        className="grid grid-cols-2 gap-2 rounded-[28px] bg-muted p-2"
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
          aria-selected={mode === "games"}
          onClick={() => setMode("games")}
          className={`min-h-16 rounded-[22px] px-3 font-display text-lg font-semibold transition-all ${
            mode === "games" ? "bg-card text-kid-violet shadow-sm" : "text-muted-foreground"
          }`}
        >
          🧠 Hjärngympa
        </button>
      </div>

      <main key={`${child.id}-${mode}`}>
        {mode === "one" ? <OneThingMode child={child} /> : <BrainGames child={child} />}
      </main>
    </div>
  );
}
