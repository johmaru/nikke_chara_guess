import { Info } from "@phosphor-icons/react";
import type { I18nDictionary } from "../i18n/types";
import type {
  DifficultyId,
  GamePhase,
  Locale,
  NikkeCharacter,
  Rarity,
} from "../types/nikke";
import { CharacterCard } from "./CharacterCard";

export interface CharacterBoardProps {
  sections: Array<{ rarity: Rarity; items: NikkeCharacter[] }>;
  solvedIds: ReadonlySet<string>;
  locale: Locale;
  dict: I18nDictionary;
  phase: GamePhase;
  difficulty: DifficultyId | null;
}

const RARITY_BADGE_STYLES: Record<Rarity, string> = {
  SSR: "bg-amber-100 text-amber-950 border-amber-400/70",
  SR: "bg-indigo-100 text-indigo-950 border-indigo-300",
  R: "bg-slate-200 text-slate-900 border-slate-400/60",
};

const RARITY_BAR_STYLES: Record<Rarity, string> = {
  SSR: "bg-amber-600",
  SR: "bg-indigo-600",
  R: "bg-slate-600",
};

export function CharacterBoard({
  sections,
  solvedIds,
  locale,
  dict,
  phase,
  difficulty,
}: CharacterBoardProps) {
  return (
    <div id="character-board" className="space-y-5">
      {difficulty === null && (
        <div className="flex items-start gap-2.5 rounded-xl border border-sky-300/80 bg-sky-50 px-3.5 py-2.5 text-xs font-medium text-sky-950 sm:text-sm">
          <Info
            size={18}
            weight="bold"
            className="mt-0.5 shrink-0 text-sky-700"
            aria-hidden="true"
          />
          <p className="min-w-0 wrap-anywhere">{dict.board.previewHint}</p>
        </div>
      )}

      {sections.map((section) => {
        const totalInSection = section.items.length;
        let solvedInSection = 0;
        for (const item of section.items) {
          if (solvedIds.has(item.id)) {
            solvedInSection += 1;
          }
        }
        const pct =
          totalInSection > 0
            ? Math.round((solvedInSection / totalInSection) * 100)
            : 0;

        return (
          <section
            key={section.rarity}
            data-rarity={section.rarity}
            aria-labelledby={`rarity-heading-${section.rarity}`}
            className="rounded-2xl border border-slate-300 bg-white/85 p-3 shadow-xs sm:p-4"
          >
            <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 font-mono text-xs font-extrabold tracking-wide ${RARITY_BADGE_STYLES[section.rarity]}`}
                >
                  {dict.board.rarityLabels[section.rarity]}
                </span>
                <h2
                  id={`rarity-heading-${section.rarity}`}
                  className="text-sm font-bold text-slate-900 sm:text-base"
                >
                  {dict.board.sectionCounterLabel}:{" "}
                  <span className="font-mono tabular-nums">
                    {solvedInSection} / {totalInSection} ({pct}%)
                  </span>
                </h2>
              </div>

              <div
                role="progressbar"
                aria-label={`${dict.board.rarityLabels[section.rarity]} ${dict.board.sectionCounterLabel}`}
                aria-valuemin={0}
                aria-valuemax={totalInSection}
                aria-valuenow={solvedInSection}
                className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 sm:w-52"
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${RARITY_BAR_STYLES[section.rarity]}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {section.items.map((character) => (
                <CharacterCard
                  key={character.id}
                  character={character}
                  locale={locale}
                  dict={dict}
                  phase={phase}
                  isSolved={solvedIds.has(character.id)}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
