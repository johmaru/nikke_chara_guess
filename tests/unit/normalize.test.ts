import { describe, expect, it } from "vitest";
import nikkesData from "../../src/data/nikkes.json";
import { buildLookupIndex, normalizeAnswer } from "../../src/engine/normalize";
import type { NikkeCharacter } from "../../src/types/nikke";

const nikkes = nikkesData as NikkeCharacter[];

describe("normalizeAnswer", () => {
  it("trims and strips whitespace and ASCII-lowercases", () => {
    expect(normalizeAnswer("  Rapi  ")).toBe("rapi");
    expect(normalizeAnswer("Little  Mermaid")).toBe("littlemermaid");
    expect(normalizeAnswer("RED HOOD")).toBe("redhood");
  });

  it("normalizes full-width ASCII letters, digits, colons, and parentheses via NFKC", () => {
    expect(normalizeAnswer("Ｒａｐｉ")).toBe(normalizeAnswer("Rapi"));
    expect(normalizeAnswer("プロダクト１２")).toBe(normalizeAnswer("プロダクト12"));
    expect(normalizeAnswer("エヌ：ミラクルフェアリー")).toBe(
      normalizeAnswer("エヌ:ミラクルフェアリー")
    );
    expect(normalizeAnswer("アヤナミレイ（仮称）")).toBe(
      normalizeAnswer("アヤナミレイ(仮称)")
    );
  });

  it("normalizes superscripts and half-width katakana via NFKC", () => {
    expect(normalizeAnswer("test¹²³")).toBe("test123");
    expect(normalizeAnswer("ﾗﾋﾟ")).toBe(normalizeAnswer("ラピ"));
  });

  it("strips middle dots, colons, hyphens, periods, slashes, quotes, and punctuation", () => {
    expect(normalizeAnswer("スノー・ホワイト")).toBe(
      normalizeAnswer("スノーホワイト")
    );
    expect(normalizeAnswer("Product-08")).toBe(normalizeAnswer("Product 08"));
    expect(normalizeAnswer("Product-12")).toBe(normalizeAnswer("Product 12"));
    expect(normalizeAnswer("Kilo / T.A.L.O.S.")).toBe(
      normalizeAnswer("Kilo TALOS")
    );
    expect(normalizeAnswer("Rapi: Red Hood")).toBe(
      normalizeAnswer("Rapi Red Hood")
    );
    expect(normalizeAnswer("D: Killer Wife")).toBe(
      normalizeAnswer("D：Killer Wife")
    );
  });

  it("does NOT convert hiragana to katakana or romaji to katakana", () => {
    expect(normalizeAnswer("らぴ")).not.toBe(normalizeAnswer("ラピ"));
    expect(normalizeAnswer("rapi")).not.toBe(normalizeAnswer("ラピ"));
    expect(normalizeAnswer("あにす")).not.toBe(normalizeAnswer("アニス"));
  });

  it("returns empty string for empty or punctuation-only input", () => {
    expect(normalizeAnswer("")).toBe("");
    expect(normalizeAnswer("   \t\n  ")).toBe("");
    expect(normalizeAnswer("・：-/'\"()")).toBe("");
  });
});

describe("buildLookupIndex", () => {
  it("indexes all 209 characters by nameJp, nameEn, and every alias with zero collisions", () => {
    const index = buildLookupIndex(nikkes);
    expect(index.size).toBeGreaterThanOrEqual(412);

    for (const char of nikkes) {
      const tokens = [char.nameJp, char.nameEn, ...char.aliases];
      for (const token of tokens) {
        const hit = index.get(normalizeAnswer(token));
        expect(hit, `Token "${token}" for ${char.id} should resolve`).toBeDefined();
        expect(hit?.id).toBe(char.id);
      }
    }
  });

  it("resolves documented aliases accurately", () => {
    const index = buildLookupIndex(nikkes);

    expect(index.get(normalizeAnswer("Siren"))?.id).toBe("little-mermaid");
    expect(index.get(normalizeAnswer("Red Hood B3"))?.id).toBe("red-hood");
    expect(index.get(normalizeAnswer("Product-08"))?.id).toBe("product-08");
    expect(index.get(normalizeAnswer("キロ / タロース"))?.id).toBe("kilo");
    expect(index.get(normalizeAnswer("エヌ：ミラクルフェアリー"))?.id).toBe(
      "anne-miracle-fairy"
    );
  });

  it("scopes lookup strictly to the provided pool", () => {
    const basePool = nikkes.filter((c) => c.pool === "base");
    const baseIndex = buildLookupIndex(basePool);

    expect(baseIndex.get(normalizeAnswer("Rapi"))?.id).toBe("rapi");
    expect(baseIndex.get(normalizeAnswer("Siren"))?.id).toBe("little-mermaid");
    expect(baseIndex.get(normalizeAnswer("Rapi: Red Hood"))).toBeUndefined();
    expect(baseIndex.get(normalizeAnswer("Anne: Miracle Fairy"))).toBeUndefined();
  });
});
