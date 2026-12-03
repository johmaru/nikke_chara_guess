import { describe, expect, it } from "vitest";
import nikkesData from "../../src/data/nikkes.json";
import { EASTER_EGGS } from "../../src/data/easterEggs";
import { buildLookupIndex } from "../../src/engine/normalize";
import {
  DIFFICULTY_CONFIGS,
  RARITY_ORDER,
  getPoolCharacters,
  groupByRarity,
} from "../../src/engine/pool";
import {
  generateDeterministicHint,
  pickHintTarget,
} from "../../src/engine/hints";
import { evaluateGuess } from "../../src/engine/evaluateGuess";
import {
  buildShareText,
  buildTweetUrl,
  formatMascotMessage,
  formatTime,
  getDictionary,
} from "../../src/i18n";
import type {
  MascotMessageState,
  NikkeCharacter,
} from "../../src/types/nikke";

const nikkes = nikkesData as NikkeCharacter[];
const characterMap = new Map(nikkes.map((c) => [c.id, c]));
const easterEggMap = new Map(EASTER_EGGS.map((e) => [e.id, e]));

describe("pool & difficulty config (src/engine/pool.ts)", () => {
  it("defines DIFFICULTY_CONFIGS with expected pools and maxHints", () => {
    expect(DIFFICULTY_CONFIGS.normal).toEqual({
      id: "normal",
      maxHints: -1,
      pools: ["base"],
    });
    expect(DIFFICULTY_CONFIGS.hard).toEqual({
      id: "hard",
      maxHints: 5,
      pools: ["base"],
    });
    expect(DIFFICULTY_CONFIGS.kyoshu).toEqual({
      id: "kyoshu",
      maxHints: 0,
      pools: ["base", "alter", "collab"],
    });
  });

  it("orders rarities SSR -> SR -> R", () => {
    expect(RARITY_ORDER).toEqual(["SSR", "SR", "R"]);
  });

  it("returns 129 characters for normal, hard, and null preview, and 209 for kyoshu", () => {
    const normalPool = getPoolCharacters(nikkes, "normal");
    const hardPool = getPoolCharacters(nikkes, "hard");
    const kyoshuPool = getPoolCharacters(nikkes, "kyoshu");
    const previewPool = getPoolCharacters(nikkes, null);

    expect(normalPool).toHaveLength(129);
    expect(hardPool).toHaveLength(129);
    expect(previewPool).toHaveLength(129);
    expect(kyoshuPool).toHaveLength(209);

    expect(normalPool.every((c) => c.pool === "base")).toBe(true);
  });

  it("groups characters by rarity in SSR -> SR -> R order with exact counts", () => {
    const baseGroups = groupByRarity(getPoolCharacters(nikkes, "normal"));
    expect(baseGroups.map((g) => g.rarity)).toEqual(["SSR", "SR", "R"]);
    expect(baseGroups.map((g) => g.items.length)).toEqual([109, 11, 9]);

    const kyoshuGroups = groupByRarity(getPoolCharacters(nikkes, "kyoshu"));
    expect(kyoshuGroups.map((g) => g.rarity)).toEqual(["SSR", "SR", "R"]);
    expect(kyoshuGroups.map((g) => g.items.length)).toEqual([180, 20, 9]);
  });
});

describe("guess evaluation (src/engine/evaluateGuess.ts)", () => {
  const normalPool = getPoolCharacters(nikkes, "normal");
  const normalLookup = buildLookupIndex(normalPool);

  it("treats empty or whitespace-only input as empty no-op", () => {
    const result = evaluateGuess({
      rawInput: "   ",
      lookupIndex: normalLookup,
      easterEggs: EASTER_EGGS,
      solvedIds: new Set(),
      totalCount: normalPool.length,
      difficulty: "normal",
    });

    expect(result.outcome).toBe("empty");
    expect(result.shouldShake).toBe(false);
    expect(result.isComplete).toBe(false);
  });

  it("matches JP name, EN name, and alias (Siren -> Little Mermaid)", () => {
    const solved = new Set<string>();

    const jpHit = evaluateGuess({
      rawInput: "ラピ",
      lookupIndex: normalLookup,
      easterEggs: EASTER_EGGS,
      solvedIds: solved,
      totalCount: normalPool.length,
      difficulty: "normal",
    });
    expect(jpHit.outcome).toBe("matched");
    expect(jpHit.character?.id).toBe("rapi");
    expect(jpHit.mood).toBe("correct");
    expect(jpHit.shouldClearInput).toBe(true);
    expect(jpHit.shouldShake).toBe(false);
    expect(jpHit.isComplete).toBe(false);
    solved.add(jpHit.character!.id);

    const enHit = evaluateGuess({
      rawInput: "Anis",
      lookupIndex: normalLookup,
      easterEggs: EASTER_EGGS,
      solvedIds: solved,
      totalCount: normalPool.length,
      difficulty: "normal",
    });
    expect(enHit.outcome).toBe("matched");
    expect(enHit.character?.id).toBe("anis");
    solved.add(enHit.character!.id);

    const aliasHit = evaluateGuess({
      rawInput: "Siren",
      lookupIndex: normalLookup,
      easterEggs: EASTER_EGGS,
      solvedIds: solved,
      totalCount: normalPool.length,
      difficulty: "normal",
    });
    expect(aliasHit.outcome).toBe("matched");
    expect(aliasHit.character?.id).toBe("little-mermaid");
    expect(aliasHit.character?.nameEn).toBe("Little Mermaid");
  });

  it("detects duplicate guesses as already_solved with wrong mood and shake", () => {
    const solved = new Set<string>(["rapi"]);
    const duplicate = evaluateGuess({
      rawInput: "Rapi",
      lookupIndex: normalLookup,
      easterEggs: EASTER_EGGS,
      solvedIds: solved,
      totalCount: normalPool.length,
      difficulty: "normal",
    });

    expect(duplicate.outcome).toBe("already_solved");
    expect(duplicate.character?.id).toBe("rapi");
    expect(duplicate.mascotState).toEqual({
      kind: "already_solved",
      characterId: "rapi",
    });
    expect(duplicate.mood).toBe("wrong");
    expect(duplicate.shouldClearInput).toBe(true);
    expect(duplicate.shouldShake).toBe(true);
    expect(duplicate.isComplete).toBe(false);
  });

  it("handles unknown input as missed with shake and input selection", () => {
    const miss = evaluateGuess({
      rawInput: "NotARealNikke123",
      lookupIndex: normalLookup,
      easterEggs: EASTER_EGGS,
      solvedIds: new Set(),
      totalCount: normalPool.length,
      difficulty: "normal",
    });

    expect(miss.outcome).toBe("missed");
    expect(miss.mascotState.kind).toBe("missed");
    expect(miss.mood).toBe("wrong");
    expect(miss.shouldClearInput).toBe(false);
    expect(miss.shouldSelectInput).toBe(true);
    expect(miss.shouldShake).toBe(true);
    expect(miss.isComplete).toBe(false);
  });

  it("recognizes all 5 verified Easter eggs", () => {
    for (const egg of EASTER_EGGS) {
      for (const trigger of egg.triggers) {
        const res = evaluateGuess({
          rawInput: trigger,
          lookupIndex: normalLookup,
          easterEggs: EASTER_EGGS,
          solvedIds: new Set(),
          totalCount: normalPool.length,
          difficulty: "normal",
        });

        expect(res.outcome).toBe("easter_egg");
        expect(res.easterEggId).toBe(egg.id);
        expect(res.mascotState).toEqual({
          kind: "easter_egg",
          easterEggId: egg.id,
        });
        expect(res.mood).toBe(egg.mood);
        expect(res.shouldShake).toBe(true);
        expect(res.shouldSelectInput).toBe(true);
        expect(res.isComplete).toBe(false);
      }
    }
  });

  it("marks isComplete: true and finished_clear on the final unsolved character", () => {
    const almostAllSolved = new Set(
      normalPool.slice(0, normalPool.length - 1).map((c) => c.id)
    );
    const lastChar = normalPool[normalPool.length - 1]!;

    const finalRes = evaluateGuess({
      rawInput: lastChar.nameEn,
      lookupIndex: normalLookup,
      easterEggs: EASTER_EGGS,
      solvedIds: almostAllSolved,
      totalCount: normalPool.length,
      difficulty: "normal",
    });

    expect(finalRes.outcome).toBe("matched");
    expect(finalRes.character?.id).toBe(lastChar.id);
    expect(finalRes.isComplete).toBe(true);
    expect(finalRes.mood).toBe("correct");
    expect(finalRes.mascotState).toEqual({
      kind: "finished_clear",
      difficulty: "normal",
      total: normalPool.length,
    });
  });
});

describe("deterministic hints (src/engine/hints.ts)", () => {
  const normalPool = getPoolCharacters(nikkes, "normal");

  it("picks only unsolved characters and returns null when all are solved", () => {
    const allButOne = new Set(normalPool.slice(0, -1).map((c) => c.id));
    const expectedLast = normalPool[normalPool.length - 1]!;

    expect(pickHintTarget(normalPool, allButOne)?.id).toBe(expectedLast.id);

    const allSolved = new Set(normalPool.map((c) => c.id));
    expect(pickHintTarget(normalPool, allSolved)).toBeNull();
  });

  it("generates factual JP and EN hints with zero missing fields", () => {
    const rapi = characterMap.get("rapi")!;
    const jpHint = generateDeterministicHint(rapi, "ja");
    const enHint = generateDeterministicHint(rapi, "en");

    expect(jpHint).toContain(`${rapi.nameJp.length}文字`);
    expect(jpHint).toContain(rapi.manufacturerJp);
    expect(jpHint).toContain(rapi.squadJp);
    expect(jpHint).toContain(rapi.classJp);
    expect(jpHint).toContain(rapi.weapon);
    expect(jpHint).toContain(rapi.elementJp);
    expect(jpHint).toContain(rapi.burstJp);
    expect(jpHint).not.toContain("undefined");
    expect(jpHint).not.toContain("null");

    expect(enHint).toContain(`${rapi.nameEn.length} chars`);
    expect(enHint).toContain(rapi.manufacturerEn);
    expect(enHint).toContain(rapi.squadEn);
    expect(enHint).toContain(rapi.classEn);
    expect(enHint).toContain(rapi.weapon);
    expect(enHint).toContain(rapi.elementEn);
    expect(enHint).toContain(rapi.burstEn);
    expect(enHint).not.toContain("undefined");
    expect(enHint).not.toContain("null");
  });

  it("includes Over-Spec annotation for overspec Nikkes in both ja and en", () => {
    const rapiRedHood = characterMap.get("rapi-red-hood")!;
    expect(rapiRedHood.isOverspec).toBe(true);

    expect(generateDeterministicHint(rapiRedHood, "ja")).toContain(
      "オーバースペック"
    );
    expect(generateDeterministicHint(rapiRedHood, "en")).toContain(
      "Over-Spec"
    );
  });
});

describe("i18n parity, formatting & share utilities (src/i18n/)", () => {
  it("has identical nested dictionary key structure between ja and en", () => {
    const ja = getDictionary("ja");
    const en = getDictionary("en");

    function collectKeys(obj: unknown, prefix = ""): string[] {
      if (obj === null || typeof obj !== "object" || Array.isArray(obj)) {
        return [prefix];
      }
      const keys: string[] = [];
      for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
        const nextPrefix = prefix ? `${prefix}.${k}` : k;
        keys.push(...collectKeys(v, nextPrefix));
      }
      return keys.sort();
    }

    expect(collectKeys(ja)).toEqual(collectKeys(en));
  });

  it("formats elapsed time cleanly in ja and en", () => {
    expect(formatTime(0, "ja")).toBe("0分0秒");
    expect(formatTime(65, "ja")).toBe("1分5秒");

    expect(formatTime(0, "en")).toBe("0:00");
    expect(formatTime(65, "en")).toBe("1:05");
  });

  it("formats every MascotMessageState variant cleanly in both ja and en", () => {
    const states: MascotMessageState[] = [
      { kind: "idle_initial" },
      { kind: "diff_selected", difficulty: "normal" },
      { kind: "diff_selected", difficulty: "hard" },
      { kind: "diff_selected", difficulty: "kyoshu" },
      { kind: "countdown" },
      { kind: "playing_start", difficulty: "normal" },
      { kind: "correct", characterId: "rapi", remaining: 12 },
      { kind: "correct", characterId: "mana", remaining: 3 },
      { kind: "already_solved", characterId: "rapi" },
      { kind: "easter_egg", easterEggId: "marian" },
      { kind: "missed", rawInput: "foobar", variant: 0 },
      { kind: "missed", rawInput: "foobar", variant: 1 },
      { kind: "hint", characterId: "rapi" },
      { kind: "hint_exhausted" },
      { kind: "finished_clear", difficulty: "normal", total: 129 },
      { kind: "finished_zero" },
      { kind: "finished_high", score: 110, total: 129 },
      { kind: "finished_partial", score: 42, total: 129 },
    ];

    for (const state of states) {
      for (const locale of ["ja", "en"] as const) {
        const msg = formatMascotMessage(
          state,
          locale,
          characterMap,
          easterEggMap
        );
        expect(msg.trim().length).toBeGreaterThan(0);
        expect(msg).not.toContain("undefined");
        expect(msg).not.toContain("NaN");
      }
    }

    // Verify cutoff disclosure in idle_initial
    const idleJa = formatMascotMessage(
      { kind: "idle_initial" },
      "ja",
      characterMap,
      easterEggMap
    );
    const idleEn = formatMascotMessage(
      { kind: "idle_initial" },
      "en",
      characterMap,
      easterEggMap
    );
    expect(idleJa).toContain("209");
    expect(idleEn).toContain("209");
  });

  it("displays verified character quotes on correct guesses and falls back cleanly when missing", () => {
    const rapi = characterMap.get("rapi")!;
    const mana = characterMap.get("mana")!;
    expect(rapi.quoteJp).toBeTruthy();
    expect(rapi.quoteEn).toBeTruthy();
    expect(mana.quoteJp).toBeNull();
    expect(mana.quoteEn).toBeTruthy();

    const rapiJa = formatMascotMessage(
      { kind: "correct", characterId: "rapi", remaining: 128 },
      "ja",
      characterMap,
      easterEggMap
    );
    const rapiEn = formatMascotMessage(
      { kind: "correct", characterId: "rapi", remaining: 128 },
      "en",
      characterMap,
      easterEggMap
    );
    expect(rapiJa).toContain(rapi.quoteJp!);
    expect(rapiJa).toContain("ラピ");
    expect(rapiJa).toContain("128");
    expect(rapiEn).toContain(rapi.quoteEn!);
    expect(rapiEn).toContain("Rapi");
    expect(rapiEn).toContain("128");

    const manaJa = formatMascotMessage(
      { kind: "correct", characterId: "mana", remaining: 10 },
      "ja",
      characterMap,
      easterEggMap
    );
    const manaEn = formatMascotMessage(
      { kind: "correct", characterId: "mana", remaining: 10 },
      "en",
      characterMap,
      easterEggMap
    );
    expect(manaJa).toContain("マナ");
    expect(manaJa).toContain("10");
    expect(manaJa).not.toContain("null");
    expect(manaEn).toContain(mana.quoteEn!);
    expect(manaEn).toContain("Mana");
  });

  it("builds localized share text and valid X/Twitter intent URLs", () => {
    const shareJa = buildShareText({
      locale: "ja",
      phase: "finished",
      difficulty: "normal",
      score: 129,
      total: 129,
      elapsedSeconds: 95,
    });
    const shareEn = buildShareText({
      locale: "en",
      phase: "finished",
      difficulty: "normal",
      score: 129,
      total: 129,
      elapsedSeconds: 95,
    });

    expect(shareJa).toContain("129/129");
    expect(shareJa).toContain("1分35秒");
    expect(shareEn).toContain("129/129");
    expect(shareEn).toContain("1:35");

    const tweetUrl = buildTweetUrl(shareEn, "https://example.com/nikke");
    const parsed = new URL(tweetUrl);
    expect(parsed.hostname).toBe("x.com");
    expect(parsed.pathname).toBe("/intent/tweet");
    expect(parsed.searchParams.get("text")).toBe(shareEn);
    expect(parsed.searchParams.get("url")).toBe("https://example.com/nikke");
  });
});
