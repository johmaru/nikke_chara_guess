import type {
  CharacterPool,
  DifficultyConfig,
  DifficultyId,
  NikkeCharacter,
  Rarity,
} from "../types/nikke";

export const DIFFICULTY_CONFIGS: Record<DifficultyId, DifficultyConfig> = {
  normal: {
    id: "normal",
    maxHints: -1,
    pools: ["base"],
  },
  hard: {
    id: "hard",
    maxHints: 5,
    pools: ["base"],
  },
  kyoshu: {
    id: "kyoshu",
    maxHints: 0,
    pools: ["base", "alter", "collab"],
  },
};

export const RARITY_ORDER: readonly Rarity[] = ["SSR", "SR", "R"];

const POOL_ORDER: Record<CharacterPool, number> = {
  base: 0,
  alter: 1,
  collab: 2,
};

function compareWithinRarity(a: NikkeCharacter, b: NikkeCharacter): number {
  const poolDiff = POOL_ORDER[a.pool] - POOL_ORDER[b.pool];
  if (poolDiff !== 0) {
    return poolDiff;
  }
  return a.idWiki3 - b.idWiki3;
}

/**
 * Returns characters belonging to the active difficulty pool.
 * When difficulty is null (initial idle preview), returns the `base` 129 roster.
 * Within each rarity group, orders `base` before `alter` before `collab`, stably by `idWiki3`.
 */
export function getPoolCharacters(
  allCharacters: readonly NikkeCharacter[],
  difficulty: DifficultyId | null
): NikkeCharacter[] {
  const allowedPools: readonly CharacterPool[] =
    difficulty === null ? ["base"] : DIFFICULTY_CONFIGS[difficulty].pools;

  const filtered = allCharacters.filter((c) => allowedPools.includes(c.pool));

  return [...filtered].sort((a, b) => {
    const rarityDiff =
      RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity);
    if (rarityDiff !== 0) {
      return rarityDiff;
    }
    return compareWithinRarity(a, b);
  });
}

/**
 * Groups characters into ordered rarity sections (SSR -> SR -> R).
 * Preserves stable pool-first (`base` -> `alter` -> `collab`), `idWiki3` ordering within each rarity.
 */
export function groupByRarity(
  characters: readonly NikkeCharacter[]
): Array<{ rarity: Rarity; items: NikkeCharacter[] }> {
  const buckets = new Map<Rarity, NikkeCharacter[]>(
    RARITY_ORDER.map((rarity) => [rarity, []])
  );

  for (const character of characters) {
    const bucket = buckets.get(character.rarity);
    if (bucket) {
      bucket.push(character);
    }
  }

  const sections: Array<{ rarity: Rarity; items: NikkeCharacter[] }> = [];
  for (const rarity of RARITY_ORDER) {
    const items = buckets.get(rarity) ?? [];
    if (items.length > 0) {
      sections.push({
        rarity,
        items: [...items].sort(compareWithinRarity),
      });
    }
  }

  return sections;
}
