import type {
  DifficultyId,
  EasterEggEntry,
  GuessEvaluation,
  NikkeCharacter,
} from "../types/nikke";
import { normalizeAnswer } from "./normalize";

export interface EvaluateGuessParams {
  rawInput: string;
  difficulty: DifficultyId;
  lookupIndex: ReadonlyMap<string, NikkeCharacter>;
  easterEggs: readonly EasterEggEntry[];
  solvedIds: ReadonlySet<string>;
  totalCount: number;
  missVariant?: 0 | 1;
}

export function evaluateGuess({
  rawInput,
  difficulty,
  lookupIndex,
  easterEggs,
  solvedIds,
  totalCount,
  missVariant,
}: EvaluateGuessParams): GuessEvaluation {
  const trimmed = rawInput.trim();
  if (trimmed.length === 0) {
    return {
      outcome: "empty",
      mascotState: { kind: "playing_start", difficulty },
      mood: "normal",
      shouldClearInput: false,
      shouldSelectInput: false,
      shouldShake: false,
      isComplete: false,
    };
  }

  const normalized = normalizeAnswer(trimmed);
  const matched = normalized.length > 0 ? lookupIndex.get(normalized) : undefined;

  if (matched) {
    if (solvedIds.has(matched.id)) {
      return {
        outcome: "already_solved",
        character: matched,
        mascotState: { kind: "already_solved", characterId: matched.id },
        mood: "wrong",
        shouldClearInput: true,
        shouldSelectInput: false,
        shouldShake: true,
        isComplete: false,
      };
    }

    const newSolvedCount = solvedIds.size + 1;
    const remaining = Math.max(0, totalCount - newSolvedCount);
    const isComplete = remaining === 0;

    return {
      outcome: "matched",
      character: matched,
      mascotState: isComplete
        ? { kind: "finished_clear", difficulty, total: totalCount }
        : { kind: "correct", characterId: matched.id, remaining },
      mood: "correct",
      shouldClearInput: true,
      shouldSelectInput: false,
      shouldShake: false,
      isComplete,
    };
  }

  if (normalized.length > 0) {
    const egg = easterEggs.find((entry) =>
      entry.triggers.some((trigger) => normalizeAnswer(trigger) === normalized)
    );
    if (egg) {
      return {
        outcome: "easter_egg",
        easterEggId: egg.id,
        mascotState: { kind: "easter_egg", easterEggId: egg.id },
        mood: egg.mood,
        shouldClearInput: false,
        shouldSelectInput: true,
        shouldShake: true,
        isComplete: false,
      };
    }
  }

  const variant: 0 | 1 = missVariant ?? (Math.random() < 0.5 ? 0 : 1);
  return {
    outcome: "missed",
    mascotState: { kind: "missed", rawInput: trimmed, variant },
    mood: "wrong",
    shouldClearInput: false,
    shouldSelectInput: true,
    shouldShake: true,
    isComplete: false,
  };
}
