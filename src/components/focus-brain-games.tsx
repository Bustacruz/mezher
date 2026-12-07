import { useEffect, useRef, useState, type CSSProperties } from "react";
import { MemoryGame } from "@/components/focus-memory-game";
import { MissingGame, RhythmGame, TrafficGame } from "@/components/focus-mini-games";
import { useNow } from "@/hooks/use-now";
import { playFocusChime } from "@/lib/celebrate";
import { fireConfetti } from "@/lib/confetti";
import { awardFocusStars } from "@/lib/family-store";
import { createDetectiveMission, type DetectiveItem, FOCUS_RULES } from "@/lib/focus-rules";

type GameId = "statue" | "memory" | "detective" | "traffic" | "missing" | "rhythm";

const GAMES: {
  id: GameId;
  emoji: string;
  title: string;
  detail: string;
  stars?: number;
  color: string;
}[] = [
  { id: "traffic", emoji: "🚦", title: "Rött ljus, grönt ljus", detail: "3 korta rundor", color: "bg-kid-green-soft" },
  { id: "missing", emoji: "🕵️", title: "Vad försvann?", detail: "3 bildrundor", color: "bg-kid-amber-soft" },
  { id: "rhythm", emoji: "👏", title: "Härma rytmen", detail: "2–4 klappar", color: "bg-kid-violet-soft" },
  {
    id: "statue",
    emoji: "🗿",
    title: "Staty-utmaningen",
    detail: "2 min",
    stars: FOCUS_RULES.statueStars,
    color: "bg-kid-blue-soft",
  },
  {
    id: "memory",
    emoji: "🧠",
    title: "Kom ihåg ordningen",
    detail: "3 nivåer",
    stars: FOCUS_RULES.memoryStars,
    color: "bg-kid-violet-soft",
  },
  {
    id: "detective",
    emoji: "🔍",
    title: "Detektiv-uppdraget",
    detail: "3 saker",
    stars: FOCUS_RULES.detectiveStars,
    color: "bg-kid-amber-soft",
  },
];

export function BrainGames() {
  const [selected, setSelected] = useState<GameId | null>(null);

  if (selected) {
    const game = GAMES.find((item) => item.id === selected);
    return (
      <div className="space-y-5">
        <button
          onClick={() => setSelected(null)}
          className="min-h-12 rounded-2xl bg-card px-5 font-semibold text-muted-foreground ring-2 ring-border"
        >
          ← Alla övningar
        </button>
        <div className="rounded-[36px] bg-card p-5 ring-2 ring-border sm:p-8">
          <div className="mb-6 text-center">
            <div className="text-6xl leading-none" aria-hidden="true">
              {game?.emoji}
            </div>
            <h3 className="mt-3 font-display text-2xl font-semibold text-ink">{game?.title}</h3>
          </div>
          {selected === "statue" && <StatueGame />}
          {selected === "memory" && <MemoryGame />}
          {selected === "detective" && <DetectiveGame />}
          {selected === "traffic" && <TrafficGame />}
          {selected === "missing" && <MissingGame />}
          {selected === "rhythm" && <RhythmGame />}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {GAMES.map((game) => (
        <button
          key={game.id}
          onClick={() => setSelected(game.id)}
          className={`flex min-h-64 flex-col items-center justify-center gap-4 rounded-[32px] p-5 text-center ring-2 ring-border transition-transform hover:scale-[1.02] active:scale-[0.98] ${game.color}`}
        >
          <span className="text-7xl leading-none" aria-hidden="true">
            {game.emoji}
          </span>
          <span className="font-display text-xl font-semibold text-ink">{game.title}</span>
          <span className="rounded-full bg-card px-3 py-1 text-sm font-bold text-muted-foreground">
            {game.detail}
          </span>
          {game.stars !== undefined && <span className="text-lg font-bold text-accent-strong">+{game.stars} ⭐</span>}
        </button>
      ))}
    </div>
  );
}

function StatueGame() {
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [endAt, setEndAt] = useState(0);
  const awarded = useRef(false);
  const now = useNow(running);
  const duration = FOCUS_RULES.statueMinutes * 60 * 1000;
  const progress = running
    ? Math.max(0, Math.min(100, ((endAt - now) / duration) * 100))
    : done
      ? 0
      : 100;

  useEffect(() => {
    if (!running || now < endAt) return;
    setRunning(false);
    setDone(true);
    if (!awarded.current) {
      awarded.current = true;
      awardFocusStars("staty", FOCUS_RULES.statueStars);
    }
    playFocusChime();
    fireConfetti();
  }, [endAt, now, running]);

  const toggle = () => {
    if (running) {
      setRunning(false);
      return;
    }
    awarded.current = false;
    setDone(false);
    setEndAt(Date.now() + duration);
    setRunning(true);
  };

  return (
    <div className="space-y-6 text-center">
      <div
        className="focus-timer-ring mx-auto grid size-64 place-items-center rounded-full p-3"
        style={{ "--focus-progress": progress } as CSSProperties}
      >
        <div className="grid size-full place-items-center rounded-full bg-kid-blue-soft text-[7rem]">
          <span className={running ? "animate-focus-breathe" : ""} aria-hidden="true">
            {done ? "🌟" : "🗿"}
          </span>
        </div>
      </div>
      <p className="font-display text-2xl font-semibold text-ink" role="status">
        {running
          ? "Sitt stilla och tyst"
          : done
            ? `Bra! +${FOCUS_RULES.statueStars} ⭐`
            : "Kan du vara en staty?"}
      </p>
      <button
        onClick={toggle}
        className={`min-h-16 w-full rounded-3xl px-6 text-xl font-bold transition-transform active:scale-[0.98] ${
          running ? "bg-muted text-ink" : "bg-kid-blue text-primary-foreground"
        }`}
      >
        {running ? "Stoppa" : done ? "En gång till" : `Starta ${FOCUS_RULES.statueMinutes} min`}
      </button>
    </div>
  );
}

function DetectiveGame() {
  const [mission, setMission] = useState<DetectiveItem[]>([]);
  const [done, setDone] = useState(false);
  const awarded = useRef(false);

  const newMission = () => {
    awarded.current = false;
    setMission(createDetectiveMission());
    setDone(false);
  };

  const complete = () => {
    if (awarded.current || mission.length !== FOCUS_RULES.detectiveItemCount) return;
    awarded.current = true;
    awardFocusStars("detektiv", FOCUS_RULES.detectiveStars);
    setDone(true);
    fireConfetti();
    playFocusChime();
  };

  if (mission.length === 0) {
    return (
      <div className="space-y-6 text-center">
        <div className="text-8xl" aria-hidden="true">
          🔎
        </div>
        <p className="font-display text-2xl font-semibold text-ink">
          Hitta tre saker i rätt ordning
        </p>
        <button
          onClick={newMission}
          className="min-h-16 w-full rounded-3xl bg-kid-amber px-6 text-xl font-bold text-primary-foreground"
        >
          Starta uppdraget
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        {mission.map((item, index) => (
          <div
            key={item.label}
            className="flex items-center gap-4 rounded-3xl bg-kid-amber-soft p-4"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card font-display text-xl font-bold text-ink">
              {index + 1}
            </span>
            <span className="text-5xl" aria-hidden="true">
              {item.emoji}
            </span>
            <span className="font-display text-xl font-semibold text-ink">{item.label}</span>
          </div>
        ))}
      </div>
      {done && (
        <p className="text-center font-display text-2xl font-semibold text-brand" role="status">
          Bra detektivarbete! +{FOCUS_RULES.detectiveStars} ⭐
        </p>
      )}
      <button
        onClick={done ? newMission : complete}
        className="min-h-16 w-full rounded-3xl bg-kid-green px-6 text-xl font-bold text-primary-foreground transition-transform active:scale-[0.98]"
      >
        {done ? "Nytt uppdrag" : "Alla är hämtade ✓"}
      </button>
    </div>
  );
}
