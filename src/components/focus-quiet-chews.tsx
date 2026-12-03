import { useEffect, useRef, useState } from "react";
import { useNow } from "@/hooks/use-now";
import { playFocusChime } from "@/lib/celebrate";
import { awardFocusStars } from "@/lib/family-store";
import { QUIET_OPTIONS } from "@/lib/focus-rules";

type Phase = "idle" | "quiet" | "talk";

export function QuietChews() {
  const [quietMin, setQuietMin] = useState(5);
  const [talkMin, setTalkMin] = useState(3);
  const [rounds, setRounds] = useState(2);
  const [stars, setStars] = useState(2);
  const [phase, setPhase] = useState<Phase>("idle");
  const [round, setRound] = useState(1);
  const [endAt, setEndAt] = useState(0);
  const awardedRound = useRef(0);
  const active = phase !== "idle";
  const now = useNow(active);
  const durationMs = (phase === "talk" ? talkMin : quietMin) * 60 * 1000;
  const progress = active ? Math.max(0, Math.min(100, ((endAt - now) / durationMs) * 100)) : 100;

  useEffect(() => {
    if (!active || now < endAt) return;
    if (phase === "quiet") {
      if (awardedRound.current < round) {
        awardedRound.current = round;
        awardFocusStars("tysta-tuggor", stars);
      }
      playFocusChime(true);
      setPhase("talk");
      setEndAt(Date.now() + talkMin * 60 * 1000);
      return;
    }
    playFocusChime(true);
    if (round < rounds) {
      setRound(round + 1);
      setPhase("quiet");
      setEndAt(Date.now() + quietMin * 60 * 1000);
    } else {
      setPhase("idle");
    }
  }, [active, endAt, now, phase, round, rounds, stars, talkMin, quietMin]);

  const start = () => {
    awardedRound.current = 0;
    setRound(1);
    setPhase("quiet");
    setEndAt(Date.now() + quietMin * 60 * 1000);
  };

  const cancel = () => {
    if (window.confirm("Vill ni avbryta Tysta tuggor?")) setPhase("idle");
  };

  if (active) {
    const quiet = phase === "quiet";
    return (
      <section
        aria-label="Tysta tuggor pågår"
        className={`flex min-h-[420px] flex-col items-center justify-center gap-6 rounded-[40px] p-8 text-center ring-2 ring-border ${
          quiet ? "bg-kid-blue-soft" : "bg-kid-amber-soft"
        }`}
      >
        <p className={`font-display text-2xl font-semibold ${quiet ? "text-kid-blue" : "text-kid-amber"}`}>
          Runda {round}/{rounds}
        </p>
        <div className="animate-focus-breathe text-[8rem] leading-none" aria-hidden="true">
          {quiet ? "🤫" : "💬"}
        </div>
        <div className="w-full max-w-lg" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} aria-label={quiet ? "Tyst tid" : "Prat-paus"}>
          <div className="h-8 overflow-hidden rounded-full bg-card/80">
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${quiet ? "bg-kid-blue" : "bg-kid-amber"}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={cancel}
          className="rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground underline-offset-4 hover:underline"
        >
          Avbryt
        </button>
      </section>
    );
  }

  return (
    <section aria-label="Tysta tuggor" className="space-y-5 rounded-[40px] bg-card p-6 ring-2 ring-border">
      <div className="flex items-center gap-3">
        <span className="text-5xl" aria-hidden="true">🤫</span>
        <h3 className="font-display text-2xl font-semibold text-ink">Tysta tuggor</h3>
      </div>
      <OptionRow label="🤫 Tyst tid" options={QUIET_OPTIONS.quietMinutes} value={quietMin} onChange={setQuietMin} suffix=" min" />
      <OptionRow label="💬 Prat-paus" options={QUIET_OPTIONS.talkMinutes} value={talkMin} onChange={setTalkMin} suffix=" min" />
      <OptionRow label="🔁 Rundor" options={QUIET_OPTIONS.rounds} value={rounds} onChange={setRounds} />
      <OptionRow label="⭐ Stjärnor per runda" options={QUIET_OPTIONS.starsPerRound} value={stars} onChange={setStars} suffix=" ⭐" />
      <button
        type="button"
        onClick={start}
        className="min-h-20 w-full rounded-3xl bg-kid-blue px-6 py-5 text-2xl font-bold text-primary-foreground shadow-lg transition-transform active:scale-[0.98]"
      >
        Start ▶
      </button>
    </section>
  );
}

function OptionRow({
  label,
  options,
  value,
  onChange,
  suffix = "",
}: {
  label: string;
  options: readonly number[];
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
}) {
  return (
    <div role="group" aria-label={label} className="space-y-2">
      <p className="pl-1 font-semibold text-ink">{label}</p>
      <div className="grid grid-cols-4 gap-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            onClick={() => onChange(o)}
            className={`min-h-14 rounded-2xl text-lg font-bold transition-all active:scale-95 ${
              value === o ? "bg-kid-blue text-primary-foreground shadow-sm" : "bg-muted text-ink"
            }`}
          >
            {o}
            {suffix}
          </button>
        ))}
      </div>
    </div>
  );
}
