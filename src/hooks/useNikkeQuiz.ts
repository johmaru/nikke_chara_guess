import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EASTER_EGGS } from "../data/easterEggs";
import nikkesJson from "../data/nikkes.json";
import { evaluateGuess } from "../engine/evaluateGuess";
import { pickHintTarget } from "../engine/hints";
import { buildLookupIndex } from "../engine/normalize";
import {
  DIFFICULTY_CONFIGS,
  getPoolCharacters,
  groupByRarity,
} from "../engine/pool";
import { formatMascotMessage, formatTime, getDictionary } from "../i18n";
import type {
  DifficultyId,
  EasterEggEntry,
  GamePhase,
  GuessEvaluation,
  Locale,
  MascotMessageState,
  MascotMood,
  NikkeCharacter,
} from "../types/nikke";

export type CountdownStep = "3" | "2" | "1" | "START!" | null;

const ALL_CHARACTERS = nikkesJson as readonly NikkeCharacter[];

const ALL_CHARACTERS_BY_ID: ReadonlyMap<string, NikkeCharacter> = new Map(
  ALL_CHARACTERS.map((c) => [c.id, c])
);

const EASTER_EGGS_BY_ID: ReadonlyMap<string, EasterEggEntry> = new Map(
  EASTER_EGGS.map((e) => [e.id, e])
);

const COUNTDOWN_STEP_MS = 800;

export function useNikkeQuiz(initialLocale: Locale = "ja") {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [phase, setPhase] = useState<GamePhase>("idle");
  const [difficulty, setDifficulty] = useState<DifficultyId | null>(null);
  const [solvedIds, setSolvedIds] = useState<Set<string>>(() => new Set());
  const [hintsRemaining, setHintsRemaining] = useState<number>(0);
  const [mascotState, setMascotState] = useState<MascotMessageState>({
    kind: "idle_initial",
  });
  const [mascotMood, setMascotMood] = useState<MascotMood>("normal");
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [countdownStep, setCountdownStep] = useState<CountdownStep>(null);
  const [shakeKey, setShakeKey] = useState<number>(0);

  // Refs prevent stale-closure drift during rapid consecutive submissions or timers
  const phaseRef = useRef<GamePhase>(phase);
  const difficultyRef = useRef<DifficultyId | null>(difficulty);
  const solvedIdsRef = useRef<Set<string>>(solvedIds);
  const hintsRemainingRef = useRef<number>(hintsRemaining);
  const startTimeRef = useRef<number | null>(null);
  const countdownTimersRef = useRef<number[]>([]);
  const missVariantRef = useRef<0 | 1>(0);

  phaseRef.current = phase;
  difficultyRef.current = difficulty;
  solvedIdsRef.current = solvedIds;
  hintsRemainingRef.current = hintsRemaining;

  const clearCountdownTimers = useCallback(() => {
    for (const timerId of countdownTimersRef.current) {
      window.clearTimeout(timerId);
    }
    countdownTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearCountdownTimers();
    };
  }, [clearCountdownTimers]);

  const dict = useMemo(() => getDictionary(locale), [locale]);

  useEffect(() => {
    document.documentElement.lang = dict.htmlLang;
    document.title = dict.docTitle;
  }, [dict]);

  // Active upward timer during "playing" phase
  useEffect(() => {
    if (phase !== "playing") {
      return;
    }

    if (startTimeRef.current === null) {
      startTimeRef.current = performance.now();
    }

    const intervalId = window.setInterval(() => {
      if (startTimeRef.current !== null) {
        const seconds = Math.floor(
          (performance.now() - startTimeRef.current) / 1000
        );
        setElapsedSeconds(seconds);
      }
    }, 200);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [phase]);

  const poolCharacters = useMemo(
    () => getPoolCharacters(ALL_CHARACTERS, difficulty),
    [difficulty]
  );

  const boardSections = useMemo(
    () => groupByRarity(poolCharacters),
    [poolCharacters]
  );

  const lookupIndex = useMemo(
    () => buildLookupIndex(poolCharacters),
    [poolCharacters]
  );

  const total = difficulty === null ? 0 : poolCharacters.length;

  const mascotMessage = useMemo(
    () =>
      formatMascotMessage(
        mascotState,
        locale,
        ALL_CHARACTERS_BY_ID,
        EASTER_EGGS_BY_ID
      ),
    [mascotState, locale]
  );

  const formattedTime = useMemo(
    () => formatTime(elapsedSeconds, locale),
    [elapsedSeconds, locale]
  );

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
  }, []);

  const selectDifficulty = useCallback((diff: DifficultyId) => {
    const currentPhase = phaseRef.current;
    if (currentPhase !== "idle" && currentPhase !== "finished") {
      return;
    }

    const emptySet = new Set<string>();
    const maxHints = DIFFICULTY_CONFIGS[diff].maxHints;

    phaseRef.current = "idle";
    difficultyRef.current = diff;
    solvedIdsRef.current = emptySet;
    hintsRemainingRef.current = maxHints;
    startTimeRef.current = null;

    setPhase("idle");
    setDifficulty(diff);
    setSolvedIds(emptySet);
    setElapsedSeconds(0);
    setHintsRemaining(maxHints);
    setMascotState({ kind: "diff_selected", difficulty: diff });
    setMascotMood("normal");
  }, []);

  const startQuiz = useCallback(() => {
    const activeDifficulty = difficultyRef.current;
    const currentPhase = phaseRef.current;
    if (
      activeDifficulty === null ||
      (currentPhase !== "idle" && currentPhase !== "finished")
    ) {
      return;
    }

    clearCountdownTimers();

    const emptySet = new Set<string>();
    const maxHints = DIFFICULTY_CONFIGS[activeDifficulty].maxHints;

    phaseRef.current = "countdown";
    solvedIdsRef.current = emptySet;
    hintsRemainingRef.current = maxHints;
    startTimeRef.current = null;

    setSolvedIds(emptySet);
    setElapsedSeconds(0);
    setHintsRemaining(maxHints);
    setPhase("countdown");
    setCountdownStep("3");
    setMascotState({ kind: "countdown" });
    setMascotMood("normal");

    const t1 = window.setTimeout(() => {
      setCountdownStep("2");
    }, COUNTDOWN_STEP_MS);

    const t2 = window.setTimeout(() => {
      setCountdownStep("1");
    }, COUNTDOWN_STEP_MS * 2);

    const t3 = window.setTimeout(() => {
      setCountdownStep("START!");
    }, COUNTDOWN_STEP_MS * 3);

    const t4 = window.setTimeout(() => {
      startTimeRef.current = performance.now();
      phaseRef.current = "playing";
      setCountdownStep(null);
      setPhase("playing");
      setMascotState({ kind: "playing_start", difficulty: activeDifficulty });
      setMascotMood("normal");
    }, COUNTDOWN_STEP_MS * 4);

    countdownTimersRef.current = [t1, t2, t3, t4];
  }, [clearCountdownTimers]);

  const submitAnswer = useCallback(
    (rawInput: string): GuessEvaluation | null => {
      const activeDifficulty = difficultyRef.current;
      if (phaseRef.current !== "playing" || activeDifficulty === null) {
        return null;
      }

      const missVariant = missVariantRef.current;
      missVariantRef.current = missVariant === 0 ? 1 : 0;

      const evaluation = evaluateGuess({
        rawInput,
        difficulty: activeDifficulty,
        lookupIndex,
        easterEggs: EASTER_EGGS,
        solvedIds: solvedIdsRef.current,
        totalCount: poolCharacters.length,
        missVariant,
      });

      if (evaluation.outcome === "empty") {
        return evaluation;
      }

      if (evaluation.outcome === "matched" && evaluation.character) {
        const nextSolved = new Set(solvedIdsRef.current);
        nextSolved.add(evaluation.character.id);
        solvedIdsRef.current = nextSolved;
        setSolvedIds(nextSolved);

        if (evaluation.isComplete) {
          if (startTimeRef.current !== null) {
            setElapsedSeconds(
              Math.floor((performance.now() - startTimeRef.current) / 1000)
            );
          }
          phaseRef.current = "finished";
          setPhase("finished");
        }
      }

      if (evaluation.shouldShake) {
        setShakeKey((k) => k + 1);
      }

      setMascotState(evaluation.mascotState);
      setMascotMood(evaluation.mood);

      return evaluation;
    },
    [lookupIndex, poolCharacters.length]
  );

  const requestHint = useCallback((): NikkeCharacter | null => {
    const activeDifficulty = difficultyRef.current;
    if (phaseRef.current !== "playing" || activeDifficulty === null) {
      return null;
    }

    const currentHints = hintsRemainingRef.current;
    if (currentHints === 0) {
      setMascotState({ kind: "hint_exhausted" });
      setMascotMood("wrong");
      setShakeKey((k) => k + 1);
      return null;
    }

    const target = pickHintTarget(poolCharacters, solvedIdsRef.current);
    if (!target) {
      return null;
    }

    if (currentHints > 0) {
      const nextHints = currentHints - 1;
      hintsRemainingRef.current = nextHints;
      setHintsRemaining(nextHints);
    }

    setMascotState({ kind: "hint", characterId: target.id });
    setMascotMood("normal");
    return target;
  }, [poolCharacters]);

  const giveUp = useCallback(() => {
    const activeDifficulty = difficultyRef.current;
    if (phaseRef.current !== "playing" || activeDifficulty === null) {
      return;
    }

    if (startTimeRef.current !== null) {
      setElapsedSeconds(
        Math.floor((performance.now() - startTimeRef.current) / 1000)
      );
    }

    const score = solvedIdsRef.current.size;
    const poolTotal = poolCharacters.length;

    phaseRef.current = "finished";
    setPhase("finished");

    if (score === 0) {
      setMascotState({ kind: "finished_zero" });
      setMascotMood("wrong");
    } else if (score / poolTotal >= 0.75) {
      setMascotState({ kind: "finished_high", score, total: poolTotal });
      setMascotMood("normal");
    } else {
      setMascotState({ kind: "finished_partial", score, total: poolTotal });
      setMascotMood("normal");
    }
  }, [poolCharacters.length]);

  return {
    locale,
    setLocale,
    dict,
    phase,
    difficulty,
    solvedIds,
    score: solvedIds.size,
    total,
    hintsRemaining,
    mascotState,
    mascotMood,
    mascotMessage,
    elapsedSeconds,
    formattedTime,
    countdownStep,
    shakeKey,
    poolCharacters,
    boardSections,
    selectDifficulty,
    startQuiz,
    submitAnswer,
    requestHint,
    giveUp,
  };
}
