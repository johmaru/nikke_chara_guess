import type { CountdownStep } from "../hooks/useNikkeQuiz";
import type { I18nDictionary } from "../i18n/types";

export interface CountdownOverlayProps {
  visible: boolean;
  step: CountdownStep;
  dict: I18nDictionary;
}

export function CountdownOverlay({
  visible,
  step,
  dict,
}: CountdownOverlayProps) {
  if (!visible || step === null) {
    return null;
  }

  const displayText =
    step === "START!" ? dict.countdown.startLabel : step;

  const isStart = step === "START!";

  return (
    <div
      id="countdown-overlay"
      role="status"
      aria-live="assertive"
      aria-atomic="true"
      aria-label={dict.countdown.ariaLabel}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 px-4 backdrop-blur-sm"
    >
      <div className="flex min-w-52 flex-col items-center justify-center rounded-2xl border border-orange-500/40 bg-slate-900/95 px-8 py-7 text-center shadow-2xl">
        <span className="mb-2 font-mono text-xs font-semibold tracking-widest text-orange-400 uppercase">
          TACTICAL DEPLOY
        </span>
        <span
          className={`font-mono font-extrabold tracking-tight select-none tabular-nums ${
            isStart
              ? "text-4xl text-orange-400 sm:text-5xl"
              : "text-6xl text-white sm:text-7xl"
          }`}
        >
          {displayText}
        </span>
      </div>
    </div>
  );
}
