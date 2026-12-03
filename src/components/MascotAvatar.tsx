import { Check, X } from "@phosphor-icons/react";
import rapiMascotImg from "../assets/mascot-rapi-rh.jpg";
import type { MascotMood } from "../types/nikke";

export interface MascotAvatarProps {
  mood: MascotMood;
  ariaLabel: string;
  className?: string;
}

export function MascotAvatar({
  mood,
  ariaLabel,
  className = "",
}: MascotAvatarProps) {
  const frameTone =
    mood === "correct"
      ? "border-emerald-600 ring-2 ring-emerald-500/25"
      : mood === "wrong"
        ? "border-red-600 ring-2 ring-red-500/25"
        : "border-slate-300";

  return (
    <div
      data-mascot-avatar=""
      data-mood={mood}
      className={`relative overflow-hidden rounded-2xl border-2 bg-white shadow-xs transition-colors ${frameTone} ${className}`}
    >
      <img
        src={rapiMascotImg}
        alt={ariaLabel}
        width={96}
        height={96}
        decoding="async"
        fetchPriority="high"
        className="h-full w-full object-contain p-0.5 select-none"
      />

      {mood === "correct" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xs"
        >
          <Check size={12} weight="bold" />
        </span>
      )}

      {mood === "wrong" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-white shadow-xs"
        >
          <X size={12} weight="bold" />
        </span>
      )}
    </div>
  );
}
