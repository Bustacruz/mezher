import { useRef, useState } from "react";
import type { Child, Task } from "@/lib/family-types";
import { COLOR_MAP } from "@/lib/family-types";
import {
  completeTask,
  getFamily,
  isTaskDoneToday,
  isTaskPending,
  progressToday,
} from "@/lib/family-store";
import { celebrateDay, celebrateTask } from "@/lib/celebrate";
import { SpeakButton } from "@/components/speak-button";

export function TaskCard({ task, child }: { task: Task; child: Child }) {
  const [justDone, setJustDone] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const done = isTaskDoneToday(task, child.id);
  const pending = isTaskPending(task, child.id);
  const c = COLOR_MAP[child.color];

  const handle = () => {
    if (done || pending) return;
    completeTask(task.id, child.id);
    if (!task.requiresApproval) {
      setJustDone(true);
      celebrateTask(ref.current);
      const { done: d, total } = progressToday(getFamily(), child.id);
      if (total > 0 && d === total) {
        setTimeout(
          () =>
            celebrateDay({
              childName: child.name,
              childEmoji: child.emoji,
              total,
            }),
          600,
        );
      }
    }
  };

  if (done) {
    return (
      <div className="bg-zinc-50 ring-1 ring-black/5 p-6 rounded-[28px] flex flex-col gap-6 opacity-70">
        <div className="flex justify-between items-start">
          <div className="size-28 bg-white rounded-3xl ring-1 ring-black/5 grid place-items-center text-7xl leading-none">
            {task.emoji}
          </div>
          <div className="flex items-center gap-2">
          <SpeakButton text={task.title} size="sm" />
          <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
            ✅ Klar
          </div>
          </div>
        </div>
        <div className="space-y-1">
          <h4 className="text-base font-semibold font-display line-through text-zinc-500">
            {task.title}
          </h4>
          <p className="text-xs text-zinc-400">+{task.points} ⭐ intjänat</p>
        </div>
      </div>
    );
  }

  if (pending) {
    return (
      <div className="bg-amber-50 ring-1 ring-amber-200 p-6 rounded-[28px] flex flex-col gap-6">
        <div className="flex justify-between items-start">
          <div className="size-28 bg-white rounded-3xl ring-1 ring-black/5 grid place-items-center text-7xl leading-none">
            {task.emoji}
          </div>
          <div className="flex items-center gap-2">
          <SpeakButton text={task.title} size="sm" />
          <div className="bg-amber-200 text-amber-800 px-3 py-1 rounded-full text-xs font-bold">
            ⏳ Väntar
          </div>
          </div>
        </div>
        <div className="space-y-1">
          <h4 className="text-base font-semibold font-display">{task.title}</h4>
          <p className="text-xs text-amber-700">Väntar på förälder</p>
        </div>
      </div>
    );
  }

  return (
    <button
      ref={ref}
      onClick={handle}
      className={`text-left bg-card-soft ring-1 ring-black/5 p-6 rounded-[28px] flex flex-col gap-6 transition-transform hover:scale-[1.02] active:scale-[0.98] ${justDone ? "animate-task-pop" : ""}`}
    >
      <div className="flex justify-between items-start">
        <div className="size-28 bg-white rounded-3xl ring-1 ring-black/5 grid place-items-center text-7xl leading-none shadow-sm">
          {task.emoji}
        </div>
        <div className="flex items-center gap-2">
          <SpeakButton text={task.title} size="sm" />
          <div className={`${c.soft} ${c.text} px-3 py-1.5 rounded-full text-sm font-bold`}>
            +{task.points} ⭐
          </div>
        </div>
      </div>
      <div className="space-y-1">
        <h4 className="text-base font-semibold font-display">{task.title}</h4>
        {task.requiresApproval && (
          <p className="text-xs text-zinc-500">Kräver godkännande</p>
        )}
      </div>
      <div
        className={`w-full py-4 ${c.bg} text-white rounded-2xl font-semibold text-lg text-center shadow-lg shadow-black/5`}
      >
        Klar!
      </div>
    </button>
  );
}