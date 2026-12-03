import { describe, expect, it } from "vitest";
import nikkesData from "../../src/data/nikkes.json";
import { EASTER_EGGS } from "../../src/data/easterEggs";
import type { NikkeCharacter } from "../../src/types/nikke";

const nikkes = nikkesData as NikkeCharacter[];

function countBy<T>(items: readonly T[], keyFn: (item: T) => string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of items) {
    const key = keyFn(item);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

describe("NIKKE canonical dataset (src/data/nikkes.json)", () => {
  it("contains exactly 209 obtainable characters partitioned as 129 base + 52 alter + 28 collab", () => {
    expect(nikkes).toHaveLength(209);
    expect(countBy(nikkes, (c) => c.pool)).toEqual({
      base: 129,
      alter: 52,
      collab: 28,
    });
  });

  it("contains 208 implemented characters and 1 upcoming_2026-12-10 character (Quiry: Blind Rudolph)", () => {
    expect(countBy(nikkes, (c) => c.implementationStatus)).toEqual({
      implemented: 208,
      "upcoming_2026-12-10": 1,
    });

    const upcoming = nikkes.filter((c) => c.implementationStatus === "upcoming_2026-12-10");
    expect(upcoming).toHaveLength(1);
    expect(upcoming[0]?.nameJp).toBe("キリ：ブラインドルドルフ");
    expect(upcoming[0]?.nameEn).toBe("Quiry: Blind Rudolph");
    expect(upcoming[0]?.releaseDate).toBe("2026-12-10");
  });

  it("matches exact rarity, manufacturer, overspec, class, weapon, and element counts", () => {
    expect(countBy(nikkes, (c) => c.rarity)).toEqual({
      SSR: 180,
      SR: 20,
      R: 9,
    });

    expect(countBy(nikkes, (c) => c.manufacturerEn)).toEqual({
      Tetra: 60,
      Elysion: 52,
      Missilis: 43,
      Abnormal: 28,
      Pilgrim: 26,
    });

    const overspec = nikkes.filter((c) => c.isOverspec);
    expect(overspec).toHaveLength(4);
    expect(overspec.map((c) => c.nameJp).sort()).toEqual(
      [
        "ラピ：レッドフード",
        "ミハラ：ボンディングチェーン",
        "アニス：スター",
        "ネオン：ビジョン・アイ",
      ].sort()
    );

    expect(countBy(nikkes, (c) => c.classEn)).toEqual({
      Attacker: 92,
      Supporter: 78,
      Defender: 39,
    });

    expect(countBy(nikkes, (c) => c.weapon)).toEqual({
      RL: 44,
      SR: 41,
      AR: 37,
      SMG: 31,
      SG: 28,
      MG: 28,
    });

    expect(countBy(nikkes, (c) => c.elementEn)).toEqual({
      Fire: 44,
      Water: 44,
      Iron: 41,
      Wind: 41,
      Electric: 39,
    });
  });

  it("matches per-pool rarity breakdown (base 109/11/9, alter 52 SSR, collab 19 SSR / 9 SR)", () => {
    expect(
      countBy(
        nikkes.filter((c) => c.pool === "base"),
        (c) => c.rarity
      )
    ).toEqual({ SSR: 109, SR: 11, R: 9 });

    expect(
      countBy(
        nikkes.filter((c) => c.pool === "alter"),
        (c) => c.rarity
      )
    ).toEqual({ SSR: 52 });

    expect(
      countBy(
        nikkes.filter((c) => c.pool === "collab"),
        (c) => c.rarity
      )
    ).toEqual({ SSR: 19, SR: 9 });
  });

  it("enforces idWiki3 === 71 fix ('プロダクト12') and idWiki3 === 1138 ('エヌ:ミラクルフェアリー' as alter)", () => {
    const product12 = nikkes.find((c) => c.idWiki3 === 71);
    expect(product12).toBeDefined();
    expect(product12?.nameJp).toBe("プロダクト12");
    expect(product12?.nameEn).toBe("Product 12");

    const anneMiracle = nikkes.find((c) => c.idWiki3 === 1138);
    expect(anneMiracle).toBeDefined();
    expect(anneMiracle?.nameJp).toBe("エヌ:ミラクルフェアリー");
    expect(anneMiracle?.nameEn).toBe("Anne: Miracle Fairy");
    expect(anneMiracle?.pool).toBe("alter");
  });

  it("preserves verified multi-burst and re-enter burst metadata", () => {
    const rapiRedHood = nikkes.find((c) => c.nameJp === "ラピ：レッドフード");
    expect(rapiRedHood?.burstJp).toBe("I/III");
    expect(rapiRedHood?.burstEn).toBe("I/III");

    const anisStar = nikkes.find((c) => c.nameJp === "アニス：スター");
    expect(anisStar?.burstJp).toBe("I (再突入)");
    expect(anisStar?.burstEn).toBe("I (Re-enter)");
  });

  it("has unique ids/idWiki3, valid JP/EN field pairs, and non-empty https:// sourceUrls on every character", () => {
    const ids = new Set<string>();
    const wiki3Ids = new Set<number>();

    const expectedManufacturerJp: Record<string, string> = {
      Elysion: "エリシオン",
      Missilis: "ミシリス",
      Tetra: "テトラ",
      Pilgrim: "ピルグリム",
      Abnormal: "アブノーマル",
    };
    const expectedClassJp: Record<string, string> = {
      Attacker: "火力型",
      Supporter: "支援型",
      Defender: "防御型",
    };
    const expectedElementJp: Record<string, string> = {
      Fire: "灼熱",
      Water: "水冷",
      Iron: "鉄甲",
      Wind: "風圧",
      Electric: "電撃",
    };

    for (const char of nikkes) {
      expect(char.id.length).toBeGreaterThan(0);
      expect(ids.has(char.id)).toBe(false);
      ids.add(char.id);

      expect(Number.isInteger(char.idWiki3) && char.idWiki3 > 0).toBe(true);
      expect(wiki3Ids.has(char.idWiki3)).toBe(false);
      wiki3Ids.add(char.idWiki3);

      expect(char.nameJp.length).toBeGreaterThan(0);
      expect(char.nameEn.length).toBeGreaterThan(0);
      expect(Array.isArray(char.aliases)).toBe(true);
      expect(char.squadJp.length).toBeGreaterThan(0);
      expect(char.squadEn.length).toBeGreaterThan(0);
      expect(char.manufacturerJp).toBe(expectedManufacturerJp[char.manufacturerEn]);
      expect(char.classJp).toBe(expectedClassJp[char.classEn]);
      expect(char.elementJp).toBe(expectedElementJp[char.elementEn]);
      expect(
        char.releaseDate === null || /^\d{4}-\d{2}-\d{2}$/.test(char.releaseDate)
      ).toBe(true);

      expect(Array.isArray(char.sourceUrls)).toBe(true);
      expect(char.sourceUrls.length).toBeGreaterThan(0);
      for (const url of char.sourceUrls) {
        expect(url.startsWith("https://")).toBe(true);
      }

      expect(
        char.quoteJp === null ||
          (typeof char.quoteJp === "string" && char.quoteJp.trim().length > 0)
      ).toBe(true);
      expect(
        char.quoteEn === null ||
          (typeof char.quoteEn === "string" && char.quoteEn.trim().length > 0)
      ).toBe(true);
      expect(Array.isArray(char.quoteSourceUrls)).toBe(true);
      if (char.quoteJp !== null || char.quoteEn !== null) {
        expect(char.quoteSourceUrls.length).toBeGreaterThan(0);
        for (const url of char.quoteSourceUrls) {
          expect(url.startsWith("https://")).toBe(true);
        }
      }
    }
  });
});

describe("Verified Easter eggs (src/data/easterEggs.ts)", () => {
  it("contains exactly the 5 verified tutorial / April Fools temporary units with valid https:// sourceUrls", () => {
    expect(EASTER_EGGS).toHaveLength(5);
    expect(EASTER_EGGS.map((e) => e.id)).toEqual([
      "marian",
      "shifty",
      "syuen",
      "mecha_shifty",
      "mekami_shifty",
    ]);

    for (const egg of EASTER_EGGS) {
      expect(egg.triggers.length).toBeGreaterThanOrEqual(2);
      expect(egg.messageJp.length).toBeGreaterThan(0);
      expect(egg.messageEn.length).toBeGreaterThan(0);
      expect(["normal", "wrong"]).toContain(egg.mood);
      expect(egg.sourceUrls.length).toBeGreaterThan(0);
      for (const url of egg.sourceUrls) {
        expect(url.startsWith("https://")).toBe(true);
      }
    }
  });
});
