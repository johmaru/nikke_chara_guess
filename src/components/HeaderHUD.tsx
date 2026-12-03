import {
  CheckCircle,
  Copy,
  ShareNetwork,
  Translate,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildShareText, buildTweetUrl } from "../i18n";
import type { I18nDictionary } from "../i18n/types";
import type {
  DifficultyId,
  GamePhase,
  Locale,
  MascotMood,
} from "../types/nikke";
import { MascotAvatar } from "./MascotAvatar";

export interface HeaderHUDProps {
  headerRef?: React.RefObject<HTMLElement | null>;
  locale: Locale;
  onChangeLocale: (next: Locale) => void;
  dict: I18nDictionary;
  phase: GamePhase;
  difficulty: DifficultyId | null;
  onSelectDifficulty: (diff: DifficultyId) => void;
  score: number;
  total: number;
  formattedTime: string;
  elapsedSeconds: number;
  mascotMood: MascotMood;
  mascotMessage: string;
}

const DIFFICULTY_ORDER: readonly DifficultyId[] = ["normal", "hard", "kyoshu"];

function legacyCopy(text: string): boolean {
  const previousFocus =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

export function HeaderHUD({
  headerRef,
  locale,
  onChangeLocale,
  dict,
  phase,
  difficulty,
  onSelectDifficulty,
  score,
  total,
  formattedTime,
  elapsedSeconds,
  mascotMood,
  mascotMessage,
}: HeaderHUDProps) {
  const [copiedState, setCopiedState] = useState<"idle" | "copied" | "failed">(
    "idle"
  );
  const [copyAnnouncement, setCopyAnnouncement] = useState<string>("");
  const copyTimerRef = useRef<number | null>(null);
  const lastAnnouncementRef = useRef<string>("");

  const isPlaying = phase === "countdown" || phase === "playing";
  const isDifficultyDisabled = isPlaying;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const shareText = useMemo(
    () =>
      buildShareText({
        locale,
        phase,
        difficulty,
        score,
        total,
        elapsedSeconds,
      }),
    [locale, phase, difficulty, score, total, elapsedSeconds]
  );

  const pageUrl =
    typeof window !== "undefined" ? window.location.href : "";
  const tweetUrl = useMemo(
    () => buildTweetUrl(shareText, pageUrl),
    [shareText, pageUrl]
  );

  const handleCopyResult = useCallback(async () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        ok = true;
      } else {
        ok = legacyCopy(shareText);
      }
    } catch {
      ok = legacyCopy(shareText);
    }

    setCopiedState(ok ? "copied" : "failed");
    let message = ok
      ? dict.controls.copiedFeedback
      : locale === "ja"
        ? "コピーに失敗しました"
        : "Copy failed";
    if (message === lastAnnouncementRef.current) {
      message += "\u00A0";
    }
    lastAnnouncementRef.current = message;
    setCopyAnnouncement(message);

    copyTimerRef.current = window.setTimeout(() => {
      setCopiedState("idle");
      setCopyAnnouncement("");
    }, 2200);
  }, [shareText, dict.controls.copiedFeedback, locale]);

  const activeDiffIndex =
    difficulty === null ? -1 : DIFFICULTY_ORDER.indexOf(difficulty);
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;

  const bubbleTone =
    mascotMood === "correct"
      ? "border-emerald-600/50 bg-emerald-50/90 text-slate-900"
      : mascotMood === "wrong"
        ? "border-red-600/45 bg-red-50/90 text-slate-900"
        : "border-slate-300 bg-slate-50 text-slate-900";

  return (
    <header
      id="sticky-header"
      ref={headerRef}
      className="border-b border-slate-300 bg-white/95 backdrop-blur-md"
    >
      <div className="sticky-header-inner mx-auto max-w-6xl px-3 py-2.5 sm:px-5 sm:py-3">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-[minmax(0,1fr)_14.5rem] md:items-start md:gap-4">
          {/* Left Pane: Title + Lang Toggle + Mascot/Bubble + Collapsible Controls */}
          <div className="min-w-0">
            {/* Title bar + always-enabled JP/EN Language Switcher */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="hidden font-mono text-[11px] font-semibold tracking-wider text-orange-700 uppercase sm:block">
                  {dict.header.subtitle}
                </p>
                <h1 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-xl wrap-anywhere">
                  {dict.header.title}
                </h1>
              </div>

              <button
                id="lang-toggle-btn"
                type="button"
                onClick={() => onChangeLocale(locale === "ja" ? "en" : "ja")}
                aria-label={dict.header.langToggleAriaLabel}
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-900 transition-colors hover:border-orange-500 hover:bg-orange-50 sm:text-sm"
              >
                <Translate size={18} weight="bold" aria-hidden="true" />
                <span>{dict.header.langToggleLabel}</span>
              </button>
            </div>

            {/* Mascot + Speech Bubble */}
            <div className="mt-2 flex items-center gap-2.5 sm:gap-3">
              <MascotAvatar
                mood={mascotMood}
                ariaLabel={dict.mascot.ariaLabel}
                className="h-14 w-14 shrink-0 sm:h-20 sm:w-20 md:h-24 md:w-24"
              />
              <div
                id="mascot-speech-bubble"
                role="status"
                aria-live="polite"
                aria-atomic="true"
                className={`min-w-0 flex-1 rounded-xl border px-3 py-2 text-xs leading-relaxed font-medium shadow-xs transition-colors sm:px-3.5 sm:py-2.5 sm:text-sm wrap-anywhere ${bubbleTone}`}
              >
                {mascotMessage}
              </div>
            </div>

            {/* Collapsible bottom row: Difficulty selector + Share/Copy */}
            <div
              className={`left-bottom-row mt-2 ${isPlaying ? "is-playing" : ""}`}
              aria-hidden={isPlaying || undefined}
              inert={isPlaying ? true : undefined}
            >
              <div className="left-bottom-row-inner">
                <div className="flex flex-col gap-2 pt-0.5 sm:flex-row sm:items-center sm:justify-between">
                  {/* Difficulty Radio Selector with sliding indicator */}
                  <fieldset
                    className="min-w-0 flex-1 border-0 p-0 m-0"
                    disabled={isDifficultyDisabled}
                  >
                    <legend className="visually-hidden">
                      {dict.difficulties.sectionLabel}
                    </legend>
                    <div className="diff-track grid grid-cols-3 rounded-xl border border-slate-300 bg-slate-100 p-[3px]">
                      <div
                        aria-hidden="true"
                        className="diff-sliding-indicator"
                        style={{
                          opacity: activeDiffIndex >= 0 ? 1 : 0,
                          transform: `translateX(${Math.max(0, activeDiffIndex) * 100}%)`,
                        }}
                      />
                      {DIFFICULTY_ORDER.map((diffId) => {
                        const diffText = dict.difficulties[diffId];
                        const isChecked = difficulty === diffId;
                        return (
                          <label
                            key={diffId}
                            htmlFor={`diff-${diffId}`}
                            title={diffText.description}
                            className={`relative z-10 flex min-h-11 min-w-0 flex-col items-center justify-center rounded-lg px-1.5 py-1 text-center transition-colors select-none has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-orange-600 has-[:focus-visible]:outline-offset-2 ${
                              isDifficultyDisabled
                                ? "cursor-not-allowed opacity-60"
                                : "cursor-pointer hover:text-orange-800"
                            } ${
                              isChecked
                                ? "font-bold text-orange-800"
                                : "font-semibold text-slate-700"
                            }`}
                          >
                            <input
                              id={`diff-${diffId}`}
                              type="radio"
                              name="difficulty"
                              value={diffId}
                              checked={isChecked}
                              disabled={isDifficultyDisabled}
                              onChange={() => onSelectDifficulty(diffId)}
                              className="sr-only"
                            />
                            <span className="truncate max-w-full text-xs sm:text-sm">
                              {diffText.label}
                            </span>
                            <span className="truncate max-w-full font-mono text-[10px] font-medium text-slate-600">
                              {diffText.badge}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Share on X + Copy Result */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <a
                      id="share-x-link"
                      href={tweetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                    >
                      <ShareNetwork
                        size={16}
                        weight="bold"
                        aria-hidden="true"
                      />
                      <span>{dict.controls.shareXBtn}</span>
                    </a>

                    <span className="relative inline-flex items-center">
                      <button
                        id="copy-result-btn"
                        type="button"
                        onClick={handleCopyResult}
                        data-copied={copiedState === "copied" ? "" : undefined}
                        data-failed={copiedState === "failed" ? "" : undefined}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
                      >
                        {copiedState === "copied" ? (
                          <CheckCircle
                            size={16}
                            weight="bold"
                            className="text-emerald-700"
                            aria-hidden="true"
                          />
                        ) : (
                          <Copy size={16} weight="bold" aria-hidden="true" />
                        )}
                        <span>
                          {copiedState === "copied"
                            ? dict.controls.copiedFeedback
                            : dict.controls.copyResultBtn}
                        </span>
                      </button>
                      <span role="status" className="visually-hidden">
                        {copyAnnouncement}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Pane: Status Box (Timer + Solved Counter + Progress %) */}
          <div className="status-box grid grid-cols-3 gap-2 rounded-xl border border-slate-300 bg-slate-100 p-2 md:grid-cols-1 md:gap-2 md:p-3">
            <div className="min-w-0 rounded-lg bg-white px-2.5 py-1.5 text-center shadow-2xs md:flex md:items-center md:justify-between md:text-left">
              <span className="block text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
                {dict.header.timerLabel}
              </span>
              <span
                id="hud-timer"
                className="font-mono text-sm font-bold text-slate-900 tabular-nums sm:text-base"
              >
                {formattedTime}
              </span>
            </div>

            <div className="min-w-0 rounded-lg bg-white px-2.5 py-1.5 text-center shadow-2xs md:flex md:items-center md:justify-between md:text-left">
              <span className="block text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
                {dict.header.scoreLabel}
              </span>
              <span
                id="hud-score"
                className="font-mono text-sm font-bold text-slate-900 tabular-nums sm:text-base"
              >
                {score} / {total}
              </span>
            </div>

            <div className="min-w-0 rounded-lg bg-white px-2.5 py-1.5 text-center shadow-2xs md:flex md:items-center md:justify-between md:text-left">
              <span className="block text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
                {dict.header.progressLabel}
              </span>
              <span
                id="hud-progress"
                className="font-mono text-sm font-bold text-orange-700 tabular-nums sm:text-base"
              >
                {pct}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
