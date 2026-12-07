import { useEffect, useRef, useState, type ReactNode } from "react";
import { fireConfetti } from "@/lib/confetti";
import { createMissingPictures, matchesRhythm, MINI_ROUNDS, RHYTHMS, trafficTap } from "@/lib/focus-mini-rules";

const actionClass = "min-h-16 w-full rounded-3xl bg-brand px-5 text-xl font-bold text-primary-foreground";

function RoundFrame({ round, children }: { round: number; children: ReactNode }) {
  return <div className="space-y-5 text-center">
    <p className="font-display text-lg font-semibold text-muted-foreground">Runda {round}/{MINI_ROUNDS}</p>
    <div className="flex justify-center gap-2" aria-hidden="true">{[1, 2, 3].map(n => <span key={n} className={`h-3 w-12 rounded-full ${n <= round ? "bg-brand" : "bg-muted"}`} />)}</div>
    {children}
  </div>;
}

function Finish({ restart }: { restart: () => void }) {
  useEffect(() => { fireConfetti(); }, []);
  return <div className="space-y-6 py-4 text-center">
    <div className="text-8xl" aria-hidden="true">🎉</div>
    <p role="status" className="font-display text-2xl font-semibold text-ink">Bra jobbat tillsammans!</p>
    <p className="text-muted-foreground">Alla tre rundor är klara.</p>
    <button className={actionClass} onClick={restart}>Spela igen</button>
  </div>;
}

export function TrafficGame() {
  const [phase, setPhase] = useState<"idle" | "green" | "red" | "next" | "done">("idle");
  const [round, setRound] = useState(1);
  const [count, setCount] = useState(0);
  const [hint, setHint] = useState(false);
  const countRef = useRef(0);
  useEffect(() => {
    if (phase !== "red") return;
    const timer = window.setTimeout(() => setPhase("next"), 2200);
    return () => window.clearTimeout(timer);
  }, [phase]);
  const go = () => { countRef.current = 0; setCount(0); setHint(false); setPhase("green"); };
  const tap = () => {
    if (phase !== "green" && phase !== "red") return;
    countRef.current = trafficTap(phase, countRef.current);
    setCount(countRef.current);
    if (phase === "red") { setHint(true); setPhase("idle"); }
    else if (countRef.current === 3) setPhase("red");
  };
  if (phase === "done") return <Finish restart={() => { setRound(1); setPhase("idle"); setHint(false); }} />;
  return <RoundFrame round={round}>
    <p role="status" className="min-h-16 font-display text-2xl font-semibold text-ink">
      {phase === "green" ? "Grönt! Tryck tre gånger" : phase === "red" ? "Rött! Händerna stilla" : phase === "next" ? "Snyggt! Ni kunde stanna" : hint ? "Oj! På rött vilar vi. Prova igen" : "Tryck på grönt. Vila på rött"}
    </p>
    <button aria-label={phase === "red" ? "Rött ljus – vänta" : "Grönt ljus – tryck"} disabled={phase !== "green" && phase !== "red"} onClick={tap}
      className={`mx-auto flex min-h-64 w-full max-w-sm flex-col items-center justify-center gap-4 rounded-[36px] ring-4 ring-border ${phase === "red" ? "bg-kid-rose-soft" : "bg-kid-green-soft"}`}>
      <span className="text-8xl" aria-hidden="true">{phase === "red" ? "🛑" : "👣"}</span>
      <span className="text-2xl font-bold text-ink">{phase === "red" ? "STOPP" : "TRYCK"}</span>
    </button>
    <p className="min-h-8 text-2xl" aria-label={`${count} av 3 tryck`}>{phase === "green" ? "●".repeat(count) + "○".repeat(3 - count) : ""}</p>
    {(phase === "idle" || phase === "next") && <button className={actionClass} onClick={() => {
      if (phase === "next" && round === MINI_ROUNDS) { setPhase("done"); return; }
      if (phase === "next") setRound(round + 1);
      go();
    }}>{phase === "next" ? round === MINI_ROUNDS ? "Klart! 🎉" : "Nästa runda" : hint ? "Försök igen" : "Starta"}</button>}
    {(phase === "green" || phase === "red") && <button className="min-h-12 px-4 font-semibold text-muted-foreground" onClick={() => { setPhase("idle"); setHint(false); }}>Avbryt</button>}
  </RoundFrame>;
}

export function MissingGame() {
  const [round, setRound] = useState(1);
  const [mission, setMission] = useState<ReturnType<typeof createMissingPictures> | null>(null);
  const [phase, setPhase] = useState<"idle" | "show" | "guess" | "correct" | "done">("idle");
  const [wrong, setWrong] = useState(false);
  const startRound = (n: number) => { setRound(n); setMission(createMissingPictures(n)); setWrong(false); setPhase("show"); };
  if (phase === "done") return <Finish restart={() => startRound(1)} />;
  return <RoundFrame round={round}>
    <p role="status" className="font-display text-2xl font-semibold text-ink">{phase === "correct" ? "Rätt! Bra spanat" : phase === "guess" ? wrong ? "Inte den. Titta och prova igen" : "Vilken bild försvann?" : "Titta noga på bilderna"}</p>
    {!mission ? <div className="py-8 text-8xl" aria-hidden="true">🕵️</div> : <>
      <div aria-label="Bilder att minnas" className="grid grid-cols-3 gap-3">
        {mission.pictures.map((item, i) => <div key={item.name} className="flex aspect-square flex-col items-center justify-center gap-2 rounded-3xl bg-kid-amber-soft">
          <span className="text-5xl sm:text-7xl" aria-hidden="true">{phase === "guess" && i === mission.missing ? "❓" : item.emoji}</span>
          <span className="text-sm font-semibold text-ink">{phase === "guess" && i === mission.missing ? "Borta" : item.name}</span>
        </div>)}
      </div>
      {phase === "guess" && <div role="group" aria-label="Välj bilden som försvann" className="grid grid-cols-3 gap-3">
        {mission.pictures.map((item, i) => <button key={item.name} aria-label={`Välj ${item.name}`} onClick={() => { if (i === mission.missing) { setWrong(false); setPhase("correct"); } else setWrong(true); }} className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-3xl bg-kid-blue-soft p-3 ring-2 ring-border">
          <span className="text-5xl sm:text-6xl" aria-hidden="true">{item.emoji}</span><span className="font-semibold text-ink">{item.name}</span>
        </button>)}
      </div>}
    </>}
    {phase === "idle" && <button className={actionClass} onClick={() => startRound(1)}>Starta</button>}
    {phase === "show" && <button className={actionClass} onClick={() => setPhase("guess")}>Jag är redo! Dölj en bild</button>}
    {phase === "correct" && <button className={actionClass} onClick={() => round === MINI_ROUNDS ? setPhase("done") : startRound(round + 1)}>{round === MINI_ROUNDS ? "Klart! 🎉" : "Nästa runda"}</button>}
  </RoundFrame>;
}

export function RhythmGame() {
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<"idle" | "show" | "input" | "retry" | "correct" | "done">("idle");
  const [active, setActive] = useState(-1);
  const [count, setCount] = useState(0);
  const taps = useRef<number[]>([]);
  const audio = useRef<AudioContext | null>(null);
  const beats = RHYTHMS[round - 1] ?? RHYTHMS[0];
  const tone = () => {
    try {
      const ctx = audio.current;
      if (!ctx || ctx.state !== "running") return;
      const oscillator = ctx.createOscillator(); const gain = ctx.createGain();
      oscillator.type = "triangle"; oscillator.frequency.value = 660;
      gain.gain.setValueAtTime(0.12, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
      oscillator.connect(gain).connect(ctx.destination); oscillator.start(); oscillator.stop(ctx.currentTime + 0.15);
    } catch { /* Visual beats work without sound. */ }
  };
  useEffect(() => () => { void audio.current?.close(); }, []);
  useEffect(() => {
    if (phase !== "show") return;
    const timers: number[] = [];
    beats.forEach((beat, i) => {
      timers.push(window.setTimeout(() => { setActive(i); tone(); }, 500 + beat));
      timers.push(window.setTimeout(() => setActive(-1), 750 + beat));
    });
    timers.push(window.setTimeout(() => { taps.current = []; setCount(0); setPhase("input"); }, (beats[beats.length - 1] ?? 0) + 1200));
    return () => timers.forEach(timer => window.clearTimeout(timer));
  }, [phase, beats]);
  const listen = () => {
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audio.current) audio.current = new AC();
      void audio.current.resume().catch(() => {});
    } catch { /* Sound is optional. */ }
    taps.current = []; setCount(0); setActive(-1); setPhase("show");
  };
  const clap = () => {
    if (phase !== "input" || taps.current.length >= beats.length) return;
    tone(); taps.current.push(Date.now()); setCount(taps.current.length);
    if (taps.current.length === beats.length) setPhase(matchesRhythm(taps.current, beats) ? "correct" : "retry");
  };
  if (phase === "done") return <Finish restart={() => { setRound(1); setPhase("idle"); setCount(0); }} />;
  return <RoundFrame round={round}>
    <p role="status" className="font-display text-2xl font-semibold text-ink">{phase === "show" ? "Titta och lyssna" : phase === "input" ? "Din tur! Tryck i samma takt" : phase === "correct" ? "Snygg rytm!" : phase === "retry" ? "Nästan! Vi lyssnar en gång till" : "Lyssna, titta och härma"}</p>
    <p className="text-muted-foreground">Bilderna visar takten även utan ljud.</p>
    <div className="flex justify-center gap-3" aria-label={`${beats.length} klappar`}>
      {beats.map((beat, i) => <span key={beat} aria-label={`Slag ${i + 1}`} className={`grid size-12 place-items-center rounded-full text-xl font-bold ${active === i || (phase === "input" && i < count) ? "bg-brand text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{i + 1}</span>)}
    </div>
    <button aria-label="Klappa" disabled={phase !== "input"} onClick={clap} className={`mx-auto grid min-h-64 w-full max-w-sm place-items-center rounded-[36px] bg-kid-violet-soft text-8xl ring-border ${active >= 0 ? "ring-8 ring-brand" : "ring-2"}`}><span aria-hidden="true">👏</span></button>
    {(phase === "idle" || phase === "retry") && <button className={actionClass} onClick={listen}>{phase === "idle" ? "Starta" : "Lyssna igen"}</button>}
    {phase === "input" && <button className="min-h-12 px-4 font-semibold text-muted-foreground" onClick={listen}>Lyssna igen</button>}
    {phase === "show" && <button className="min-h-12 px-4 font-semibold text-muted-foreground" onClick={() => { setPhase("idle"); setActive(-1); }}>Avbryt</button>}
    {phase === "correct" && <button className={actionClass} onClick={() => { if (round === MINI_ROUNDS) setPhase("done"); else { setRound(round + 1); setPhase("idle"); setCount(0); } }}>{round === MINI_ROUNDS ? "Klart! 🎉" : "Nästa runda"}</button>}
  </RoundFrame>;
}