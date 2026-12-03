import {
  ArrowCounterClockwise,
  Flag,
  Lightbulb,
  PaperPlaneTilt,
  Play,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import type { I18nDictionary } from "../i18n/types";
import type {
  DifficultyId,
  GamePhase,
  GuessEvaluation,
  NikkeCharacter,
} from "../types/nikke";

export interface ControlsBarProps {
  dict: I18nDictionary;
  phase: GamePhase;
  difficulty: DifficultyId | null;
  hintsRemaining: number;
  shakeKey: number;
  onStartQuiz: () => void;
  onSubmitAnswer: (rawInput: string) => GuessEvaluation | null;
  onRequestHint: () => NikkeCharacter | null;
  onOpenGiveUp: () => void;
}

export function ControlsBar({
  dict,
  phase,
  difficulty,
  hintsRemaining,
  shakeKey,
  onStartQuiz,
  onSubmitAnswer,
  onRequestHint,
  onOpenGiveUp,
}: ControlsBarProps) {
  const [inputValue, setInputValue] = useState<string>("");
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const prevPhaseRef = useRef<GamePhase>(phase);
  const shakeTimerRef = useRef<number | null>(null);

  const isPlaying = phase === "playing";
  const isCountdown = phase === "countdown";
  const isFinished = phase === "finished";

  const canStart = difficulty !== null && !isPlaying && !isCountdown;
  const canHint = isPlaying && hintsRemaining !== 0;
  const canGiveUp = isPlaying;

  // Auto-focus #answer-input when transitioning into "playing" and clear stale text on new run
  useEffect(() => {
    const prev = prevPhaseRef.current;
    prevPhaseRef.current = phase;

    if (phase === "countdown") {
      setInputValue("");
      setIsShaking(false);
    } else if (phase === "playing" && prev !== "playing") {
      setInputValue("");
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [phase]);

  // Trigger CSS .shake on #answer-form without remounting <input> (preserves focus & selection)
  useEffect(() => {
    if (shakeKey === 0) {
      return;
    }

    setIsShaking(false);
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
    }

    const raf = window.requestAnimationFrame(() => {
      setIsShaking(true);
      shakeTimerRef.current = window.setTimeout(() => {
        setIsShaking(false);
      }, 380);
    });

    return () => {
      window.cancelAnimationFrame(raf);
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
    };
  }, [shakeKey]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isPlaying) {
      return;
    }

    const evaluation = onSubmitAnswer(inputValue);
    if (!evaluation || evaluation.outcome === "empty") {
      inputRef.current?.focus();
      return;
    }

    if (evaluation.shouldClearInput) {
      setInputValue("");
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    } else if (evaluation.shouldSelectInput) {
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    }
  };

  const handleHintClick = () => {
    if (!canHint) {
      return;
    }
    onRequestHint();
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const hintBadgeText =
    difficulty === "kyoshu" || (difficulty !== null && hintsRemaining === 0)
      ? dict.controls.hintsDisabledLabel
      : hintsRemaining < 0
        ? dict.controls.hintsUnlimitedLabel
        : difficulty === null
          ? "-"
          : `${dict.controls.hintsRemainingLabel} ${hintsRemaining}`;

  const placeholderText = isPlaying
    ? dict.controls.inputPlaceholderPlaying
    : isFinished
      ? dict.controls.inputPlaceholderFinished
      : dict.controls.inputPlaceholderIdle;

  return (
    <section
      aria-label="Quiz controls"
      className="rounded-2xl border border-slate-300 bg-white p-3 shadow-xs sm:p-4"
    >
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-3">
        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="start-btn"
            type="button"
            disabled={!canStart}
            onClick={onStartQuiz}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl bg-[#C2410C] px-4 py-2 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#9A3412] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
          >
            {isFinished ? (
              <ArrowCounterClockwise
                size={18}
                weight="bold"
                aria-hidden="true"
              />
            ) : (
              <Play size={18} weight="fill" aria-hidden="true" />
            )}
            <span>
              {isFinished
                ? dict.controls.playAgainBtn
                : dict.controls.startBtn}
            </span>
          </button>

          <button
            id="hint-btn"
            type="button"
            disabled={!canHint}
            onClick={handleHintClick}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-sky-700/30 bg-sky-50 px-3.5 py-2 text-sm font-semibold text-sky-900 transition-colors hover:bg-sky-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-500"
          >
            <Lightbulb size={18} weight="bold" aria-hidden="true" />
            <span>{dict.controls.hintBtn}</span>
            <span className="rounded-md bg-white/90 px-1.5 py-0.5 font-mono text-xs font-bold tabular-nums ring-1 ring-slate-300/70">
              {hintBadgeText}
            </span>
          </button>

          <button
            id="giveup-btn"
            type="button"
            disabled={!canGiveUp}
            onClick={onOpenGiveUp}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-red-700/30 bg-red-50 px-3.5 py-2 text-sm font-semibold text-red-900 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-500"
          >
            <Flag size={18} weight="bold" aria-hidden="true" />
            <span>{dict.controls.giveUpBtn}</span>
          </button>
        </div>

        {/* Answer Submission Form */}
        <form
          id="answer-form"
          onSubmit={handleSubmit}
          className={`flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 p-1 transition-colors focus-within:border-orange-600 focus-within:bg-white ${
            isShaking ? "shake" : ""
          }`}
        >
          <label htmlFor="answer-input" className="visually-hidden">
            {dict.controls.inputAriaLabel}
          </label>
          <input
            ref={inputRef}
            id="answer-input"
            type="text"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            disabled={!isPlaying}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={placeholderText}
            className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-sm font-medium text-slate-900 placeholder:text-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:text-slate-500 sm:text-base"
          />
          <button
            id="submit-btn"
            type="submit"
            disabled={!isPlaying}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
          >
            <PaperPlaneTilt size={16} weight="bold" aria-hidden="true" />
            <span>{dict.controls.submitBtn}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
