import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { EmojiPicker } from "@/components/emoji-picker";
import {
  addChild,
  addChallenge,
  addGoal,
  addReward,
  addTask,
  addHouseStars,
  approvePending,
  awardSuperpower,
  checkParentPin,
  completedToday,
  contributeToGoal,
  downloadBackup,
  rejectPending,
  removeChallenge,
  removeChild,
  removeGoal,
  removeReward,
  removeSuperpowerAward,
  removeTask,
  resetHouse,
  resetProgress,
  moveTask,
  restoreBackupFromFile,
  setFamilyName,
  setHouseLevel,
  setParentPin,
  uncompleteTask,
  updateChallenge,
  updateChild,
  updateGoal,
  updateReward,
  updateTask,
  addTimeBlock,
  updateTimeBlock,
  removeTimeBlock,
  toggleBlockTask,
  useFamily,
} from "@/lib/family-store";
import type {
  BlockColor,
  Challenge,
  ChallengeMetric,
  ChallengePeriod,
  Frequency,
  KidColor,
  RoutineSlot,
  ScheduleKey,
  TimeBlock,
} from "@/lib/family-types";
import { BLOCK_COLOR, COLOR_MAP, METRIC_LABEL, PERIOD_LABEL, SLOT_LABEL } from "@/lib/family-types";
import { SCHEDULE_LABEL } from "@/lib/clock";
import { ChildAvatar, fileToCompressedDataUrl } from "@/components/child-avatar";
import { HOUSE_LEVELS, houseLevelFor } from "@/lib/house";
import { MarkenTab } from "@/components/badges-admin";

export const Route = createFileRoute("/foralder")({
  head: () => ({
    meta: [
      { title: "Föräldraläge – Vår Familj" },
      {
        name: "description",
        content:
          "Hantera barn, uppgifter, belöningar och godkännanden i föräldraläget.",
      },
    ],
  }),
  component: ForalderPage,
});

const COLORS: KidColor[] = ["pink", "blue", "amber", "violet", "green", "rose"];
const EMOJIS = ["👧", "🧒", "👦", "🧑", "🦄", "🐻", "🦊", "🐼", "🦁", "🐸"];

function ForalderPage() {
  const state = useFamily();
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState<
    | "barn"
    | "uppgifter"
    | "beloningar"
    | "godkann"
    | "angra"
    | "superkrafter"
    | "marken"
    | "mal"
    | "huset"
    | "statistik"
    | "backup"
    | "klocka"
    | "kod"
  >("barn");

  const pending = state.tasks.flatMap((t) =>
    t.pendingApproval.map((p) => ({ task: t, ...p })),
  );

  if (!unlocked) {
    return (
      <AppShell>
        <PinGate onUnlock={() => setUnlocked(true)} />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-2 px-1">
        <p className="text-xs font-bold uppercase tracking-widest text-brand">
          👨‍👩‍👧 Föräldraläge
        </p>
        <h2 className="text-2xl md:text-3xl font-semibold font-display">
          Hantera familjen
        </h2>
      </div>

      <div className="flex gap-2 flex-wrap">
        {(
          [
            ["barn", "👶 Barn"],
            ["uppgifter", "🎯 Uppgifter"],
            ["beloningar", "🎁 Belöningar"],
            ["godkann", `✅ Godkänn${pending.length ? ` (${pending.length})` : ""}`],
            ["angra", "↩️ Ångra avbockning"],
            ["superkrafter", "🦸 Superkrafter"],
            ["marken", "🎖️ Märken"],
            ["mal", "🏆 Familjemål"],
            ["huset", "🏰 Huset"],
            ["klocka", "⏰ Rutinklocka"],
            ["statistik", "📊 Statistik"],
            ["backup", "💾 Backup"],
            ["kod", "🔒 Kod"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-2xl font-semibold text-sm transition-all ${
              tab === key
                ? "bg-ink text-white"
                : "bg-white ring-1 ring-black/5 text-zinc-500 hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "barn" && <BarnTab state={state} />}
      {tab === "uppgifter" && <UppgifterTab state={state} />}
      {tab === "beloningar" && <BeloningarTab state={state} />}
      {tab === "godkann" && (
        <GodkannTab
          items={pending.map((p) => ({
            taskId: p.task.id,
            title: p.task.title,
            emoji: p.task.emoji,
            points: p.task.points,
            childId: p.childId,
            childName:
              state.children.find((c) => c.id === p.childId)?.name ?? "?",
          }))}
        />
      )}
      {tab === "mal" && <MalTab state={state} />}
      {tab === "angra" && <AngraTab state={state} />}
      {tab === "superkrafter" && <SuperkrafterTab state={state} />}
      {tab === "marken" && <MarkenTab state={state} />}
      {tab === "huset" && <HusetTab state={state} />}
      {tab === "klocka" && <KlockaTab state={state} />}
      {tab === "kod" && <KodTab />}
      {tab === "backup" && <BackupTab />}
      {tab === "statistik" && <StatistikTab state={state} />}

      <div className="pt-8 border-t border-zinc-950/5 flex flex-wrap gap-6">
        <button
          onClick={() => {
            if (
              confirm(
                "Nollställ barnens poäng och progress? Namn, bilder, uppgifter och belöningar behålls.",
              )
            ) {
              resetProgress();
            }
          }}
          className="text-xs text-zinc-400 hover:text-red-500 underline"
        >
          Nollställ barnens poäng &amp; progress
        </button>
        <button
          onClick={() => {
            if (confirm("Nollställ husets progress till nivå 0?")) resetHouse();
          }}
          className="text-xs text-zinc-400 hover:text-red-500 underline"
        >
          Nollställ husets progress
        </button>
      </div>
    </AppShell>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return SectionImpl({ title, children });
}

function BackupTab() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  return (
    <div className="space-y-4">
      <Section title="💾 Backup på enheten">
        <p className="text-sm text-zinc-500 max-w-prose">
          All data sparas lokalt på den här enheten. Ta en backupfil regelbundet
          – särskilt före en ny version – så kan du ladda upp den igen och få
          tillbaka barn, bilder, poäng och husets progress.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            onClick={() => {
              downloadBackup();
              setMsg({ ok: true, text: "Backupfil nedladdad ✅" });
            }}
            className="px-5 py-3 rounded-2xl bg-ink text-white font-semibold"
          >
            ⬇️ Ladda ner backup
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="px-5 py-3 rounded-2xl bg-white ring-1 ring-black/5 font-semibold"
          >
            ⬆️ Återställ från fil
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              if (
                !confirm(
                  "Ersätt all nuvarande data med innehållet i backupfilen?",
                )
              )
                return;
              try {
                await restoreBackupFromFile(file);
                setMsg({ ok: true, text: "Backup återställd ✅" });
              } catch (err) {
                setMsg({
                  ok: false,
                  text: err instanceof Error ? err.message : "Kunde inte läsa filen.",
                });
              }
            }}
          />
        </div>
        {msg && (
          <p
            className={`text-sm font-semibold pt-2 ${msg.ok ? "text-green-600" : "text-red-500"}`}
          >
            {msg.text}
          </p>
        )}
      </Section>
    </div>
  );
}

function SectionImpl({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h3 className="text-lg font-semibold font-display px-1">{title}</h3>
      {children}
    </section>
  );
}

function HusetTab({ state }: { state: ReturnType<typeof useFamily> }) {
  const level = houseLevelFor(state.lifetimeStars);
  const [stars, setStars] = useState("");
  return (
    <div className="space-y-8">
      <Section title="🏰 Husets progress">
        <div className="bg-white ring-1 ring-black/5 rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                Nuvarande nivå
              </p>
              <p className="text-2xl font-semibold font-display">
                Nivå {level} · {state.lifetimeStars} ⭐
              </p>
            </div>
            <div className="flex gap-2 items-end">
              <Field label="Justera stjärnor">
                <input
                  type="number"
                  value={stars}
                  onChange={(e) => setStars(e.target.value)}
                  className={input}
                  placeholder="t.ex. 250 eller -100"
                />
              </Field>
              <button
                onClick={() => {
                  const n = parseInt(stars);
                  if (!isNaN(n)) addHouseStars(n);
                  setStars("");
                }}
                className="bg-brand text-white font-semibold rounded-xl px-4 py-2.5 shrink-0"
              >
                Spara
              </button>
            </div>
          </div>
          <button
            onClick={() => {
              if (confirm("Nollställ husets progress till nivå 0?"))
                resetHouse();
            }}
            className="text-xs text-zinc-400 hover:text-red-500 underline"
          >
            Nollställ husets progress
          </button>
        </div>
      </Section>

      <Section title="Lås upp / lås nivåer">
        <p className="text-xs text-zinc-500 px-1">
          Klicka på en nivå för att sätta huset till den nivån.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {HOUSE_LEVELS.map((l) => {
            const done = l.level <= level;
            return (
              <button
                key={l.level}
                onClick={() => {
                  if (
                    confirm(
                      `Sätt huset till nivå ${l.level} (${l.threshold} ⭐)?`,
                    )
                  )
                    setHouseLevel(l.level);
                }}
                className={`rounded-2xl p-3 text-center space-y-1 ring-1 ring-black/5 transition-transform hover:scale-[1.03] ${
                  done ? "bg-white" : "bg-zinc-100 opacity-70"
                }`}
              >
                <div className="text-4xl leading-none">
                  {done ? l.unlockEmoji : "🔒"}
                </div>
                <p className="font-semibold text-xs font-display">
                  Nivå {l.level}
                </p>
                <p className="text-[11px] text-zinc-500">{l.threshold} ⭐</p>
              </button>
            );
          })}
        </div>
      </Section>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="space-y-1 block">
      <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
        {label}
      </span>
      {children}
    </label>
  );
}

const input =
  "w-full bg-white ring-1 ring-black/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand";

function BarnTab({ state }: { state: ReturnType<typeof useFamily> }) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("👧");
  const [color, setColor] = useState<KidColor>("violet");

  return (
    <div className="space-y-8">
      <Section title="Familjens namn">
        <div className="bg-white ring-1 ring-black/5 rounded-[24px] p-5 flex items-center gap-3">
          <span className="text-5xl leading-none">🏡</span>
          <input
            value={state.familyName}
            onChange={(e) => setFamilyName(e.target.value)}
            placeholder="Vår Familj"
            className={`${input} font-semibold text-lg`}
          />
        </div>
      </Section>
      <Section title="Barnprofiler">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.children.map((c) => (
            <ChildEditor key={c.id} childId={c.id} />
          ))}
        </div>
      </Section>

      <Section title="Lägg till nytt barn">
        <div className="bg-white ring-1 ring-black/5 rounded-[24px] p-5 space-y-4">
          <Field label="Namn">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={input}
              placeholder="T.ex. Astrid"
            />
          </Field>
          <Field label="Avatar">
            <div className="flex gap-2 flex-wrap">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  onClick={() => setEmoji(e)}
                  className={`size-12 rounded-xl text-2xl grid place-items-center ring-1 ${
                    emoji === e
                      ? "ring-2 ring-brand bg-brand-light"
                      : "ring-black/10 bg-white"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Färg">
            <div className="flex gap-3 flex-wrap">
              {COLORS.map((c) => {
                const col = COLOR_MAP[c];
                return (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`size-10 rounded-full ${col.bg} ring-4 ${
                      color === c ? "ring-black/20" : "ring-transparent"
                    }`}
                    aria-label={c}
                  />
                );
              })}
            </div>
          </Field>
          <button
            onClick={() => {
              if (!name.trim()) return;
              addChild({ name: name.trim(), emoji, color });
              setName("");
            }}
            className="bg-brand text-white font-semibold rounded-xl px-4 py-2.5 hover:bg-brand/90"
          >
            + Lägg till barn
          </button>
        </div>
      </Section>
    </div>
  );
}

function ChildEditor({ childId }: { childId: string }) {
  const state = useFamily();
  const child = state.children.find((c) => c.id === childId);
  if (!child) return null;
  const col = COLOR_MAP[child.color];

  const onPhoto = async (file: File | null) => {
    if (!file) return;
    try {
      const url = await fileToCompressedDataUrl(file);
      updateChild(child.id, { photoUrl: url });
    } catch {
      alert("Kunde inte läsa bilden");
    }
  };

  return (
    <div
      className={`${col.soft} ring-1 ring-black/5 rounded-[24px] p-5 space-y-4`}
    >
      <div className="flex items-center gap-4">
        <ChildAvatar child={child} size={80} />
        <div className="flex-1 min-w-0 space-y-2">
          <input
            value={child.name}
            onChange={(e) => updateChild(child.id, { name: e.target.value })}
            className={`${input} font-semibold`}
            placeholder="Namn"
          />
          <p className="text-xs text-zinc-500">{child.points} ⭐ intjänade</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <label className="cursor-pointer bg-white ring-1 ring-black/10 hover:ring-black/20 rounded-xl px-3 py-2 text-sm font-medium">
          📷 Ladda upp bild
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onPhoto(e.target.files?.[0] ?? null)}
          />
        </label>
        {child.photoUrl && (
          <button
            onClick={() => updateChild(child.id, { photoUrl: undefined })}
            className="bg-white ring-1 ring-black/10 rounded-xl px-3 py-2 text-sm text-zinc-500 hover:text-red-500"
          >
            Ta bort bild
          </button>
        )}
      </div>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-1.5">
          Emoji (används om ingen bild)
        </p>
        <div className="flex gap-1.5 flex-wrap">
          {EMOJIS.map((e) => (
            <button
              key={e}
              onClick={() => updateChild(child.id, { emoji: e })}
              className={`size-10 rounded-lg text-xl grid place-items-center ring-1 ${
                child.emoji === e
                  ? "ring-2 ring-brand bg-brand-light"
                  : "ring-black/10 bg-white"
              }`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-1.5">
          Färg
        </p>
        <div className="flex gap-2 flex-wrap">
          {COLORS.map((k) => {
            const cc = COLOR_MAP[k];
            return (
              <button
                key={k}
                onClick={() => updateChild(child.id, { color: k })}
                className={`size-8 rounded-full ${cc.bg} ring-4 ${
                  child.color === k ? "ring-black/20" : "ring-transparent"
                }`}
                aria-label={k}
              />
            );
          })}
        </div>
      </div>

      <button
        onClick={() => {
          if (confirm(`Ta bort ${child.name}?`)) removeChild(child.id);
        }}
        className="text-xs text-zinc-400 hover:text-red-500"
      >
        Ta bort barn
      </button>
    </div>
  );
}

function UppgifterTab({ state }: { state: ReturnType<typeof useFamily> }) {
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("⭐");
  const [points, setPoints] = useState(10);
  const [slot, setSlot] = useState<RoutineSlot>("morgon");
  const [frequency, setFrequency] = useState<Frequency>("daglig");
  const [childId, setChildId] = useState<string>("all");
  const [requiresApproval, setRequiresApproval] = useState(false);

  return (
    <div className="space-y-8">
      <Section title="Alla uppgifter">
        <p className="text-xs text-zinc-500 mb-3">
          Använd ↑ / ↓ för att ändra ordningen – samma ordning visas på
          förstasidan.
        </p>
        {(["morgon", "dag", "kvall"] as RoutineSlot[]).map((slotKey) => {
          const list = state.tasks.filter((t) => t.slot === slotKey);
          if (list.length === 0) return null;
          return (
            <div key={slotKey} className="mb-6">
              <h4 className="font-bold text-sm text-zinc-500 mb-2">
                {slotKey === "morgon"
                  ? "🌅 Morgon"
                  : slotKey === "dag"
                    ? "☀️ Dag"
                    : "🌙 Kväll"}
              </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {list.map((t, i) => (
            <div
              key={t.id}
              className="bg-white ring-1 ring-black/5 rounded-2xl p-4 space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    onClick={() => moveTask(t.id, -1)}
                    disabled={i === 0}
                    className="size-7 rounded-lg bg-card-soft text-sm disabled:opacity-30"
                    aria-label="Flytta upp"
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => moveTask(t.id, 1)}
                    disabled={i === list.length - 1}
                    className="size-7 rounded-lg bg-card-soft text-sm disabled:opacity-30"
                    aria-label="Flytta ner"
                  >
                    ↓
                  </button>
                </div>
                <EmojiPicker
                  value={t.emoji}
                  onChange={(v) => updateTask(t.id, { emoji: v })}
                  className="shrink-0"
                />
                <input
                  value={t.title}
                  onChange={(e) => updateTask(t.id, { title: e.target.value })}
                  className={`${input} flex-1 font-semibold`}
                />
                <button
                  onClick={() => removeTask(t.id)}
                  className="text-xs text-zinc-400 hover:text-red-500 shrink-0"
                >
                  Ta bort
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  value={t.points}
                  onChange={(e) =>
                    updateTask(t.id, { points: parseInt(e.target.value) || 0 })
                  }
                  className={input}
                />
                <select
                  value={t.slot}
                  onChange={(e) =>
                    updateTask(t.id, { slot: e.target.value as RoutineSlot })
                  }
                  className={input}
                >
                  <option value="morgon">Morgon</option>
                  <option value="dag">Dag</option>
                  <option value="kvall">Kväll</option>
                </select>
                <select
                  value={t.frequency}
                  onChange={(e) =>
                    updateTask(t.id, { frequency: e.target.value as Frequency })
                  }
                  className={input}
                >
                  <option value="daglig">Daglig</option>
                  <option value="veckovis">Veckovis</option>
                  <option value="manatlig">Månatlig</option>
                  <option value="engangs">Engångs</option>
                </select>
                <select
                  value={t.childId}
                  onChange={(e) => updateTask(t.id, { childId: e.target.value })}
                  className={input}
                >
                  <option value="all">Alla barn</option>
                  {state.children.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 text-xs text-zinc-500">
                <input
                  type="checkbox"
                  checked={t.requiresApproval}
                  onChange={(e) =>
                    updateTask(t.id, { requiresApproval: e.target.checked })
                  }
                  className="size-4 accent-brand"
                />
                Kräver godkännande
              </label>
            </div>
          ))}
        </div>
            </div>
          );
        })}
      </Section>

      <Section title="Skapa ny uppgift">
        <div className="bg-white ring-1 ring-black/5 rounded-[24px] p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Titel">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={input}
              placeholder="T.ex. Vattna blommor"
            />
          </Field>
          <Field label="Emoji">
            <EmojiPicker value={emoji} onChange={setEmoji} />
          </Field>
          <Field label="Poäng">
            <input
              type="number"
              value={points}
              onChange={(e) => setPoints(parseInt(e.target.value) || 0)}
              className={input}
              min={1}
            />
          </Field>
          <Field label="Tid på dagen">
            <select
              value={slot}
              onChange={(e) => setSlot(e.target.value as RoutineSlot)}
              className={input}
            >
              <option value="morgon">Morgon</option>
              <option value="dag">Dag</option>
              <option value="kvall">Kväll</option>
            </select>
          </Field>
          <Field label="Frekvens">
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as Frequency)}
              className={input}
            >
              <option value="daglig">Daglig</option>
              <option value="veckovis">Veckovis</option>
              <option value="manatlig">Månatlig</option>
              <option value="engangs">Engångs</option>
            </select>
          </Field>
          <Field label="För vem">
            <select
              value={childId}
              onChange={(e) => setChildId(e.target.value)}
              className={input}
            >
              <option value="all">Alla barn</option>
              {state.children.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm md:col-span-2">
            <input
              type="checkbox"
              checked={requiresApproval}
              onChange={(e) => setRequiresApproval(e.target.checked)}
              className="size-4 accent-brand"
            />
            Kräver föräldragodkännande innan poäng delas ut
          </label>
          <div className="md:col-span-2">
            <button
              onClick={() => {
                if (!title.trim()) return;
                addTask({
                  title: title.trim(),
                  emoji,
                  points,
                  slot,
                  frequency,
                  childId,
                  requiresApproval,
                });
                setTitle("");
              }}
              className="bg-brand text-white font-semibold rounded-xl px-4 py-2.5 hover:bg-brand/90"
            >
              + Lägg till uppgift
            </button>
          </div>
        </div>
      </Section>
    </div>
  );
}

function BeloningarTab({ state }: { state: ReturnType<typeof useFamily> }) {
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("🎁");
  const [cost, setCost] = useState(25);
  const [childId, setChildId] = useState<string>("all");

  return (
    <div className="space-y-8">
      <Section title="Alla belöningar">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {state.rewards.map((r) => (
            <div
              key={r.id}
              className="bg-white ring-1 ring-black/5 rounded-2xl p-4 space-y-2"
            >
              <EmojiPicker
                value={r.emoji}
                size={72}
                onChange={(v) => updateReward(r.id, { emoji: v })}
                className="mx-auto w-fit"
              />
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Namn
              </label>
              <input
                value={r.title}
                onChange={(e) => updateReward(r.id, { title: e.target.value })}
                className={`${input} font-semibold text-sm w-full`}
              />
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Kostnad ⭐ / För vem
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  value={r.cost}
                  onChange={(e) =>
                    updateReward(r.id, { cost: parseInt(e.target.value) || 0 })
                  }
                  className={`${input} flex-1`}
                />
                <select
                  value={r.childId}
                  onChange={(e) =>
                    updateReward(r.id, { childId: e.target.value })
                  }
                  className={`${input} flex-1`}
                >
                  <option value="all">Alla</option>
                  {state.children.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => removeReward(r.id)}
                className="text-[11px] text-zinc-400 hover:text-red-500"
              >
                Ta bort
              </button>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Skapa ny belöning">
        <div className="bg-white ring-1 ring-black/5 rounded-[24px] p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Titel">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={input}
            />
          </Field>
          <Field label="Emoji">
            <EmojiPicker value={emoji} onChange={setEmoji} />
          </Field>
          <Field label="Poäng">
            <input
              type="number"
              value={cost}
              onChange={(e) => setCost(parseInt(e.target.value) || 0)}
              className={input}
              min={1}
            />
          </Field>
          <Field label="För vem">
            <select
              value={childId}
              onChange={(e) => setChildId(e.target.value)}
              className={input}
            >
              <option value="all">Alla barn</option>
              {state.children.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <div className="md:col-span-2">
            <button
              onClick={() => {
                if (!title.trim()) return;
                addReward({ title: title.trim(), emoji, cost, childId });
                setTitle("");
              }}
              className="bg-brand text-white font-semibold rounded-xl px-4 py-2.5 hover:bg-brand/90"
            >
              + Lägg till belöning
            </button>
          </div>
        </div>
      </Section>
    </div>
  );
}

function GodkannTab({
  items,
}: {
  items: {
    taskId: string;
    title: string;
    emoji: string;
    points: number;
    childId: string;
    childName: string;
  }[];
}) {
  if (items.length === 0) {
    return (
      <div className="bg-white ring-1 ring-black/5 rounded-[24px] p-10 text-center space-y-2">
        <div className="text-5xl">🎉</div>
        <p className="font-semibold font-display text-lg">Inget att godkänna</p>
        <p className="text-sm text-zinc-500">Alla uppgifter är hanterade.</p>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {items.map((it) => (
        <div
          key={`${it.taskId}-${it.childId}`}
          className="bg-white ring-1 ring-black/5 rounded-2xl p-4 flex items-center gap-4"
        >
          <div className="size-12 rounded-xl bg-card-soft grid place-items-center text-2xl">
            {it.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">{it.title}</p>
            <p className="text-xs text-zinc-500">
              {it.childName} · +{it.points} ⭐
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => rejectPending(it.taskId, it.childId)}
              className="px-3 py-2 rounded-xl bg-zinc-100 text-zinc-600 font-semibold text-sm"
            >
              Neka
            </button>
            <button
              onClick={() => approvePending(it.taskId, it.childId)}
              className="px-3 py-2 rounded-xl bg-green-500 text-white font-semibold text-sm"
            >
              ✅ Godkänn
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function MalTab({ state }: { state: ReturnType<typeof useFamily> }) {
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("🏆");
  const [target, setTarget] = useState(500);

  return (
    <div className="space-y-8">
      <Section title="Alla familjemål">
        <div className="space-y-3">
          {state.goals.map((g) => (
            <div
              key={g.id}
              className="bg-white ring-1 ring-black/5 rounded-2xl p-4 flex flex-wrap items-center gap-3"
            >
              <EmojiPicker
                value={g.emoji}
                size={56}
                onChange={(v) => updateGoal(g.id, { emoji: v })}
                className="shrink-0"
              />
              <input
                value={g.title}
                onChange={(e) => updateGoal(g.id, { title: e.target.value })}
                className={`${input} flex-1 min-w-40 font-semibold`}
              />
              <div className="flex items-center gap-2">
                <Field label="Klart">
                  <input
                    type="number"
                    value={g.progress}
                    onChange={(e) =>
                      updateGoal(g.id, { progress: parseInt(e.target.value) || 0 })
                    }
                    className={`${input} w-24`}
                  />
                </Field>
                <Field label="Mål">
                  <input
                    type="number"
                    value={g.target}
                    onChange={(e) =>
                      updateGoal(g.id, { target: parseInt(e.target.value) || 1 })
                    }
                    className={`${input} w-24`}
                  />
                </Field>
              </div>
              <button
                onClick={() => contributeToGoal(g.id, 50)}
                className="px-3 py-2 rounded-xl bg-accent text-white font-semibold text-xs shrink-0"
              >
                +50
              </button>
              <button
                onClick={() => removeGoal(g.id)}
                className="text-xs text-zinc-400 hover:text-red-500 shrink-0"
              >
                Ta bort
              </button>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Skapa nytt familjemål">
        <div className="bg-white ring-1 ring-black/5 rounded-[24px] p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Titel">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={input}
            />
          </Field>
          <Field label="Emoji">
            <EmojiPicker value={emoji} onChange={setEmoji} />
          </Field>
          <Field label="Målpoäng">
            <input
              type="number"
              value={target}
              onChange={(e) => setTarget(parseInt(e.target.value) || 0)}
              className={input}
              min={1}
            />
          </Field>
          <div className="md:col-span-3">
            <button
              onClick={() => {
                if (!title.trim()) return;
                addGoal({ title: title.trim(), emoji, target });
                setTitle("");
              }}
              className="bg-brand text-white font-semibold rounded-xl px-4 py-2.5 hover:bg-brand/90"
            >
              + Lägg till familjemål
            </button>
          </div>
        </div>
      </Section>
    </div>
  );
}

function StatistikTab({ state }: { state: ReturnType<typeof useFamily> }) {
  const totalDone = state.tasks.reduce(
    (s, t) => s + t.completedDates.length,
    0,
  );
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <StatBox label="Familjens poäng" value={state.familyPoints} />
      <StatBox label="Antal barn" value={state.children.length} />
      <StatBox label="Uppgifter totalt" value={state.tasks.length} />
      <StatBox label="Genomförda" value={totalDone} />
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white ring-1 ring-black/5 rounded-[20px] p-5 space-y-1">
      <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">
        {label}
      </p>
      <p className="text-3xl font-bold font-display text-brand">{value}</p>
    </div>
  );
}

function PinGate({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const press = (d: string) => {
    const next = (pin + d).slice(0, 6);
    setPin(next);
    setError(false);
  };

  const submit = () => {
    if (checkParentPin(pin)) onUnlock();
    else {
      setError(true);
      setPin("");
    }
  };

  return (
    <div className="max-w-sm mx-auto bg-white ring-1 ring-black/5 rounded-[32px] p-8 space-y-6 text-center">
      <div className="text-7xl leading-none">🔒</div>
      <div>
        <h2 className="text-2xl font-semibold font-display">Föräldraläge</h2>
        <p className="text-sm text-zinc-500">Ange föräldrakoden</p>
      </div>
      <div className="flex justify-center gap-2">
        {Array.from({ length: Math.max(4, pin.length) }).map((_, i) => (
          <span
            key={i}
            className={`size-4 rounded-full ${
              i < pin.length ? "bg-brand" : "bg-zinc-200"
            }`}
          />
        ))}
      </div>
      {error && (
        <p className="text-sm font-semibold text-red-500">Fel kod, försök igen</p>
      )}
      <div className="grid grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button
            key={d}
            onClick={() => press(d)}
            className="bg-card-soft rounded-2xl py-4 text-2xl font-bold hover:bg-zinc-200"
          >
            {d}
          </button>
        ))}
        <button
          onClick={() => setPin("")}
          className="bg-card-soft rounded-2xl py-4 text-xl"
        >
          ✖
        </button>
        <button
          onClick={() => press("0")}
          className="bg-card-soft rounded-2xl py-4 text-2xl font-bold hover:bg-zinc-200"
        >
          0
        </button>
        <button
          onClick={submit}
          className="bg-brand text-white rounded-2xl py-4 text-xl font-bold"
        >
          ✓
        </button>
      </div>
      <p className="text-[11px] text-zinc-400">Standardkod är 1234</p>
    </div>
  );
}

function KodTab() {
  const state = useFamily();
  const [pin, setPin] = useState(state.parentPin);
  const [saved, setSaved] = useState(false);

  return (
    <Section title="Föräldrakod">
      <div className="bg-white ring-1 ring-black/5 rounded-[24px] p-5 space-y-4 max-w-sm">
        <Field label="Kod (4–6 siffror)">
          <input
            value={pin}
            inputMode="numeric"
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, "").slice(0, 6));
              setSaved(false);
            }}
            className={input}
          />
        </Field>
        <button
          onClick={() => {
            if (pin.length < 4) return;
            setParentPin(pin);
            setSaved(true);
          }}
          className="bg-brand text-white font-semibold rounded-xl px-4 py-2.5"
        >
          Spara kod
        </button>
        {saved && <p className="text-sm text-green-600 font-semibold">Sparat ✅</p>}
      </div>
    </Section>
  );
}

function AngraTab({ state }: { state: ReturnType<typeof useFamily> }) {
  const items = completedToday(state);
  if (items.length === 0) {
    return (
      <div className="bg-white ring-1 ring-black/5 rounded-[24px] p-10 text-center space-y-2">
        <div className="text-6xl">🙌</div>
        <p className="font-semibold font-display text-lg">
          Inga avbockade uppgifter idag
        </p>
      </div>
    );
  }
  return (
    <Section title="Avbockat idag – tryck för att ångra">
      <div className="space-y-3">
        {items.map(({ task, childId }) => {
          const child = state.children.find((c) => c.id === childId);
          return (
            <div
              key={`${task.id}-${childId}`}
              className="bg-white ring-1 ring-black/5 rounded-2xl p-4 flex items-center gap-4"
            >
              <div className="size-16 rounded-2xl bg-card-soft grid place-items-center text-4xl">
                {task.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{task.title}</p>
                <p className="text-xs text-zinc-500">
                  {child?.name ?? "?"} · +{task.points} ⭐
                </p>
              </div>
              <button
                onClick={() => uncompleteTask(task.id, childId)}
                className="px-4 py-2 rounded-xl bg-zinc-100 text-zinc-700 font-semibold text-sm hover:bg-red-50 hover:text-red-600 shrink-0"
              >
                ↩️ Ångra
              </button>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function SuperkrafterTab({ state }: { state: ReturnType<typeof useFamily> }) {
  const [draft, setDraft] = useState<Omit<Challenge, "id">>({
    title: "",
    emoji: "🦸",
    description: "",
    childId: "all",
    metric: "karaktar",
    period: "manad",
    bronze: 1,
    silver: 3,
    gold: 6,
    points: 10,
    awards: [],
  });

  return (
    <div className="space-y-8">
      <Section title="Ge en superkraft">
        <div className="space-y-3">
          {state.challenges.length === 0 && (
            <p className="text-sm text-zinc-500">
              Skapa en superkraft nedan.
            </p>
          )}
          {state.challenges.map((ch) => (
              <div
                key={ch.id}
                className="bg-white ring-1 ring-black/5 rounded-2xl p-4 flex flex-wrap items-center gap-3"
              >
                <span className="text-5xl leading-none">{ch.emoji}</span>
                <div className="min-w-[8rem] flex-1">
                  <p className="font-semibold font-display">{ch.title}</p>
                  {ch.description && (
                    <p className="text-xs text-zinc-500">{ch.description}</p>
                  )}
                  <p className="text-xs font-bold text-accent-strong">
                    +{ch.points ?? 0} ⭐ per gång
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                    ⭐
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={ch.points ?? 0}
                    onChange={(e) =>
                      updateChallenge(ch.id, {
                        points: Math.max(0, parseInt(e.target.value) || 0),
                      })
                    }
                    className={`${input} w-20`}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {state.children
                    .filter((c) => ch.childId === "all" || ch.childId === c.id)
                    .map((c) => {
                      const count = (ch.awards ?? []).filter(
                        (a) => a.childId === c.id,
                      ).length;
                      return (
                        <div key={c.id} className="flex items-center gap-1">
                          <button
                            onClick={() => awardSuperpower(ch.id, c.id)}
                            className="px-3 py-2 rounded-xl bg-brand text-white font-semibold text-sm"
                          >
                            + {c.name}
                          </button>
                          <span className="text-xs font-bold text-zinc-500 w-6 text-center">
                            {count}
                          </span>
                          {count > 0 && (
                            <button
                              onClick={() => removeSuperpowerAward(ch.id, c.id)}
                              className="px-2 py-2 rounded-xl bg-zinc-100 text-zinc-500 text-sm"
                            >
                              −
                            </button>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
        </div>
      </Section>

      <Section title="Alla superkrafter">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {state.challenges.map((ch) => (
            <div
              key={ch.id}
              className="bg-white ring-1 ring-black/5 rounded-2xl p-4 space-y-3"
            >
              <div className="flex items-center gap-3">
                <EmojiPicker
                  value={ch.emoji}
                  size={56}
                  onChange={(v) => updateChallenge(ch.id, { emoji: v })}
                />
                <input
                  value={ch.title}
                  onChange={(e) =>
                    updateChallenge(ch.id, { title: e.target.value })
                  }
                  className={`${input} font-semibold`}
                />
              </div>
              <input
                value={ch.description ?? ""}
                placeholder="Beskrivning, t.ex. Du vågade prova nytt"
                onChange={(e) =>
                  updateChallenge(ch.id, { description: e.target.value })
                }
                className={input}
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={ch.metric}
                  onChange={(e) =>
                    updateChallenge(ch.id, {
                      metric: e.target.value as ChallengeMetric,
                    })
                  }
                  className={input}
                >
                  {(["karaktar", "uppgifter", "poang", "streak"] as ChallengeMetric[]).map(
                    (m) => (
                      <option key={m} value={m}>
                        {METRIC_LABEL[m]}
                      </option>
                    ),
                  )}
                </select>
                <select
                  value={ch.period}
                  onChange={(e) =>
                    updateChallenge(ch.id, {
                      period: e.target.value as ChallengePeriod,
                    })
                  }
                  className={input}
                >
                  {(["vecka", "manad", "total"] as ChallengePeriod[]).map((p) => (
                    <option key={p} value={p}>
                      {PERIOD_LABEL[p]}
                    </option>
                  ))}
                </select>
                <select
                  value={ch.childId}
                  onChange={(e) =>
                    updateChallenge(ch.id, { childId: e.target.value })
                  }
                  className={`${input} col-span-2`}
                >
                  <option value="all">Alla barn</option>
                  {state.children.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(["bronze", "silver", "gold"] as const).map((k) => (
                  <Field
                    key={k}
                    label={k === "bronze" ? "🥉 Brons" : k === "silver" ? "🥈 Silver" : "🥇 Guld"}
                  >
                    <input
                      type="number"
                      value={ch[k]}
                      min={1}
                      onChange={(e) =>
                        updateChallenge(ch.id, {
                          [k]: parseInt(e.target.value) || 0,
                        } as Partial<Challenge>)
                      }
                      className={input}
                    />
                  </Field>
                ))}
              </div>
              <Field label="⭐ Stjärnor per gång">
                <input
                  type="number"
                  min={0}
                  value={ch.points ?? 0}
                  onChange={(e) =>
                    updateChallenge(ch.id, {
                      points: Math.max(0, parseInt(e.target.value) || 0),
                    })
                  }
                  className={input}
                />
              </Field>
              <button
                onClick={() => removeChallenge(ch.id)}
                className="text-xs text-zinc-400 hover:text-red-500"
              >
                Ta bort superkraft
              </button>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Skapa ny superkraft">
        <div className="bg-white ring-1 ring-black/5 rounded-[24px] p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Titel">
            <input
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className={input}
              placeholder="T.ex. Modig"
            />
          </Field>
          <Field label="Emoji">
            <EmojiPicker
              value={draft.emoji}
              onChange={(v) => setDraft({ ...draft, emoji: v })}
            />
          </Field>
          <Field label="För vem">
            <select
              value={draft.childId}
              onChange={(e) => setDraft({ ...draft, childId: e.target.value })}
              className={input}
            >
              <option value="all">Alla barn</option>
              {state.children.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Mäter">
            <select
              value={draft.metric}
              onChange={(e) =>
                setDraft({ ...draft, metric: e.target.value as ChallengeMetric })
              }
              className={input}
            >
              {(["karaktar", "uppgifter", "poang", "streak"] as ChallengeMetric[]).map((m) => (
                <option key={m} value={m}>
                  {METRIC_LABEL[m]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Period">
            <select
              value={draft.period}
              onChange={(e) =>
                setDraft({ ...draft, period: e.target.value as ChallengePeriod })
              }
              className={input}
            >
              {(["vecka", "manad", "total"] as ChallengePeriod[]).map((p) => (
                <option key={p} value={p}>
                  {PERIOD_LABEL[p]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Beskrivning">
            <input
              value={draft.description ?? ""}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className={input}
              placeholder="Du vågade prova något nytt"
            />
          </Field>
          <Field label="🥉 Brons">
            <input
              type="number"
              value={draft.bronze}
              onChange={(e) =>
                setDraft({ ...draft, bronze: parseInt(e.target.value) || 0 })
              }
              className={input}
            />
          </Field>
          <Field label="🥈 Silver">
            <input
              type="number"
              value={draft.silver}
              onChange={(e) =>
                setDraft({ ...draft, silver: parseInt(e.target.value) || 0 })
              }
              className={input}
            />
          </Field>
          <Field label="🥇 Guld">
            <input
              type="number"
              value={draft.gold}
              onChange={(e) =>
                setDraft({ ...draft, gold: parseInt(e.target.value) || 0 })
              }
              className={input}
            />
          </Field>
          <Field label="⭐ Stjärnor per gång">
            <input
              type="number"
              min={0}
              value={draft.points ?? 0}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  points: Math.max(0, parseInt(e.target.value) || 0),
                })
              }
              className={input}
            />
          </Field>
          <div className="md:col-span-3">
            <button
              onClick={() => {
                if (!draft.title.trim()) return;
                addChallenge({ ...draft, title: draft.title.trim() });
                setDraft({ ...draft, title: "" });
              }}
              className="bg-brand text-white font-semibold rounded-xl px-4 py-2.5"
            >
              + Lägg till superkraft
            </button>
          </div>
        </div>
      </Section>
    </div>
  );
}
// ---------- Rutinklocka ----------

const SCHEDULES: ScheduleKey[] = ["vardag", "lordag", "sondag"];
const BLOCK_COLORS = Object.keys(BLOCK_COLOR) as BlockColor[];

function KlockaTab({ state }: { state: ReturnType<typeof useFamily> }) {
  const [schedule, setSchedule] = useState<ScheduleKey>("vardag");
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("🌞");
  const [start, setStart] = useState("07:00");
  const [end, setEnd] = useState("07:30");
  const [color, setColor] = useState<BlockColor>("blue");

  const blocks = state.timeBlocks
    .filter((b) => b.schedules.includes(schedule))
    .slice()
    .sort((a, b) => a.start.localeCompare(b.start));

  return (
    <div className="space-y-6">
      <div className="flex gap-2 flex-wrap">
        {SCHEDULES.map((s) => (
          <button
            key={s}
            onClick={() => setSchedule(s)}
            className={`px-4 py-2 rounded-2xl font-semibold text-sm ${
              schedule === s
                ? "bg-brand text-white"
                : "bg-white ring-1 ring-black/5 text-zinc-500"
            }`}
          >
            {SCHEDULE_LABEL[s]}
          </button>
        ))}
      </div>

      <div className="bg-white ring-1 ring-black/5 rounded-[24px] p-5 space-y-4">
        <p className="font-semibold font-display">Nytt tidsblock</p>
        <div className="flex flex-wrap gap-3 items-center">
          <EmojiPicker value={emoji} onChange={setEmoji} />
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Namn, t.ex. Morgonrutin"
            className="flex-1 min-w-48 bg-card-soft rounded-xl px-4 py-3 text-sm"
          />
          <input
            type="time"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="bg-card-soft rounded-xl px-3 py-3 text-sm tabular-nums"
          />
          <input
            type="time"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="bg-card-soft rounded-xl px-3 py-3 text-sm tabular-nums"
          />
        </div>
        <ColorRow value={color} onChange={setColor} />
        <button
          onClick={() => {
            if (!title.trim()) return;
            addTimeBlock({
              title: title.trim(),
              emoji,
              color,
              start,
              end,
              schedules: [schedule],
              taskIds: [],
            });
            setTitle("");
          }}
          className="bg-ink text-white px-5 py-3 rounded-2xl font-semibold text-sm"
        >
          ➕ Lägg till tidsblock
        </button>
      </div>

      <div className="space-y-4">
        {blocks.map((b) => (
          <BlockRow key={b.id} block={b} state={state} />
        ))}
        {blocks.length === 0 && (
          <p className="text-sm text-zinc-500 px-1">
            Inga tidsblock för {SCHEDULE_LABEL[schedule].toLowerCase()} ännu.
          </p>
        )}
      </div>
    </div>
  );
}

function ColorRow({
  value,
  onChange,
}: {
  value: BlockColor;
  onChange: (c: BlockColor) => void;
}) {
  return (
    <div className="flex gap-2 flex-wrap">
      {BLOCK_COLORS.map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          title={BLOCK_COLOR[c].label}
          style={{ background: BLOCK_COLOR[c].hex }}
          className={`size-10 rounded-full transition-transform ${
            value === c ? "ring-4 ring-ink/60 scale-110" : "ring-1 ring-black/10"
          }`}
        />
      ))}
    </div>
  );
}

function BlockRow({
  block,
  state,
}: {
  block: TimeBlock;
  state: ReturnType<typeof useFamily>;
}) {
  const [open, setOpen] = useState(false);
  const style = BLOCK_COLOR[block.color];

  return (
    <div
      className="rounded-[24px] p-5 space-y-4 ring-1 ring-black/5"
      style={{ background: style.soft }}
    >
      <div className="flex items-center gap-4 flex-wrap">
        <EmojiPicker
          value={block.emoji}
          onChange={(e) => updateTimeBlock(block.id, { emoji: e })}
          size={56}
        />
        <input
          value={block.title}
          onChange={(e) => updateTimeBlock(block.id, { title: e.target.value })}
          className="flex-1 min-w-40 bg-white/80 rounded-xl px-4 py-3 font-semibold"
        />
        <input
          type="time"
          value={block.start}
          onChange={(e) => updateTimeBlock(block.id, { start: e.target.value })}
          className="bg-white/80 rounded-xl px-3 py-3 text-sm tabular-nums"
        />
        <input
          type="time"
          value={block.end}
          onChange={(e) => updateTimeBlock(block.id, { end: e.target.value })}
          className="bg-white/80 rounded-xl px-3 py-3 text-sm tabular-nums"
        />
        <button
          onClick={() => setOpen((o) => !o)}
          className="bg-white/80 rounded-xl px-4 py-3 text-sm font-semibold"
        >
          {open ? "Stäng" : `Uppgifter (${block.taskIds.length})`}
        </button>
        <button
          onClick={() => {
            if (confirm(`Ta bort ${block.title}?`)) removeTimeBlock(block.id);
          }}
          className="text-2xl"
          aria-label="Ta bort"
        >
          🗑️
        </button>
      </div>

      <ColorRow
        value={block.color}
        onChange={(c) => updateTimeBlock(block.id, { color: c })}
      />

      <div className="flex gap-2 flex-wrap">
        {SCHEDULES.map((s) => {
          const on = block.schedules.includes(s);
          return (
            <button
              key={s}
              onClick={() =>
                updateTimeBlock(block.id, {
                  schedules: on
                    ? block.schedules.filter((x) => x !== s)
                    : [...block.schedules, s],
                })
              }
              className={`px-3 py-2 rounded-xl text-sm font-semibold ${
                on ? "bg-ink text-white" : "bg-white/80 text-zinc-500"
              }`}
            >
              {on ? "✓ " : ""}
              {SCHEDULE_LABEL[s]}
            </button>
          );
        })}
      </div>

      {open && (
        <div className="bg-white/80 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-2">
          {state.tasks.map((t) => {
            const on = block.taskIds.includes(t.id);
            return (
              <button
                key={t.id}
                onClick={() => toggleBlockTask(block.id, t.id)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold ${
                  on ? "bg-ink text-white" : "bg-card-soft text-zinc-600"
                }`}
              >
                <span className="text-2xl">{t.emoji}</span>
                <span className="flex-1 truncate">{t.title}</span>
                <span>{on ? "✓" : "+"}</span>
              </button>
            );
          })}
          {state.tasks.length === 0 && (
            <p className="text-sm text-zinc-500">Inga uppgifter skapade ännu.</p>
          )}
        </div>
      )}
    </div>
  );
}
