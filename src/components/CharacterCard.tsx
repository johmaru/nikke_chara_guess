import { CheckCircle, XCircle } from "@phosphor-icons/react";
import type { I18nDictionary } from "../i18n/types";
import type { GamePhase, Locale, NikkeCharacter } from "../types/nikke";

export interface CharacterCardProps {
  character: NikkeCharacter;
  locale: Locale;
  dict: I18nDictionary;
  phase: GamePhase;
  isSolved: boolean;
}

export function CharacterCard({
  character,
  locale,
  dict,
  phase,
  isSolved,
}: CharacterCardProps) {
  const isMissed = phase === "finished" && !isSolved;
  const isRevealed = isSolved || isMissed;

  const displayName = locale === "ja" ? character.nameJp : character.nameEn;
  const displaySquad = locale === "ja" ? character.squadJp : character.squadEn;
  const displayManufacturer =
    locale === "ja" ? character.manufacturerJp : character.manufacturerEn;
  const displayClass =
    locale === "ja" ? character.classJp : character.classEn;

  const isUpcoming = character.implementationStatus === "upcoming_2026-12-10";

  if (isRevealed) {
    const stateClass = isSolved
      ? "solved border-[#15803D]/55 bg-[#DCFCE7] text-[#15803D]"
      : "missed border-[#DC2626]/55 bg-[#FEE2E2] text-[#991B1B]";

    const ariaLabel = isSolved
      ? `${dict.board.cardSolvedAria}: ${displayName}`
      : `${dict.board.cardMissedAria}: ${displayName}`;

    return (
      <article
        aria-label={ariaLabel}
        data-character-id={character.id}
        data-state={isSolved ? "solved" : "missed"}
        className={`flex min-w-0 flex-col justify-between gap-1 rounded-xl border p-2.5 shadow-2xs transition-colors ${stateClass}`}
      >
        <div className="flex items-start justify-between gap-1.5">
          <h3 className="min-w-0 text-xs font-extrabold leading-snug text-slate-900 sm:text-sm wrap-anywhere">
            {displayName}
          </h3>
          {isSolved ? (
            <CheckCircle
              size={16}
              weight="fill"
              className="mt-0.5 shrink-0 text-[#15803D]"
              aria-hidden="true"
            />
          ) : (
            <XCircle
              size={16}
              weight="fill"
              className="mt-0.5 shrink-0 text-[#B91C1C]"
              aria-hidden="true"
            />
          )}
        </div>

        <p className="min-w-0 text-[11px] font-semibold leading-tight wrap-anywhere">
          {displaySquad}
        </p>

        <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[10px] font-medium text-slate-700">
          <span>{displayManufacturer}</span>
          <span aria-hidden="true">/</span>
          <span>{character.weapon}</span>
          {character.isOverspec && (
            <span className="rounded bg-amber-200/90 px-1 py-0.5 font-mono text-[9px] font-bold text-amber-950">
              {dict.board.overspecTag}
            </span>
          )}
          {isUpcoming && (
            <span className="rounded bg-sky-200/90 px-1 py-0.5 font-mono text-[9px] font-bold text-sky-950">
              {dict.board.upcomingTag}
            </span>
          )}
        </div>
      </article>
    );
  }

  // Hidden card: factual 2-line passive clues without spoiling the character name
  return (
    <article
      aria-label={dict.board.cardHiddenAria}
      data-character-id={character.id}
      data-state="hidden"
      className="flex min-w-0 flex-col justify-between gap-1 rounded-xl border border-slate-300 bg-white p-2.5 shadow-2xs"
    >
      <div className="flex items-start justify-between gap-1">
        <p className="min-w-0 text-xs font-bold leading-snug text-slate-800 wrap-anywhere">
          {displayManufacturer}
        </p>
        {character.pool !== "base" && (
          <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-slate-700 ring-1 ring-slate-300/70">
            {dict.board.poolTags[character.pool]}
          </span>
        )}
      </div>

      <p className="min-w-0 text-[11px] font-medium leading-tight text-slate-600 wrap-anywhere">
        {displayClass} · {character.weapon}
      </p>

      {(character.isOverspec || isUpcoming) && (
        <div className="mt-0.5 flex flex-wrap gap-1">
          {character.isOverspec && (
            <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-900">
              {dict.board.overspecTag}
            </span>
          )}
          {isUpcoming && (
            <span className="rounded bg-sky-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-sky-900">
              {dict.board.upcomingTag}
            </span>
          )}
        </div>
      )}
    </article>
  );
}
