import { useState } from "react";
import { speak, speechSupported } from "@/lib/speak";

/**
 * Liten högtalarknapp som läser upp text.
 * Renderas som en <span role="button"> så den kan ligga inuti ett <button>-kort.
 */
export function SpeakButton({
  text,
  className = "",
  size = "md",
}: {
  text: string;
  className?: string;
  size?: "sm" | "md";
}) {
  const [active, setActive] = useState(false);
  if (!speechSupported()) return null;

  const dims = size === "sm" ? "size-10 text-lg" : "size-14 text-2xl";

  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={`Läs upp: ${text}`}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        speak(text);
        setActive(true);
        window.setTimeout(() => setActive(false), 1200);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.stopPropagation();
          e.preventDefault();
          speak(text);
        }
      }}
      className={`${dims} shrink-0 grid place-items-center rounded-full bg-white ring-1 ring-black/10 shadow-sm select-none transition-transform active:scale-90 ${active ? "animate-task-pop" : ""} ${className}`}
    >
      {active ? "🔈" : "🔊"}
    </span>
  );
}
