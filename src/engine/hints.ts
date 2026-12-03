import type { Locale, NikkeCharacter } from "../types/nikke";

/**
 * Picks a random unsolved character from the active pool, or null if all are solved.
 */
export function pickHintTarget(
  poolCharacters: readonly NikkeCharacter[],
  solvedIds: ReadonlySet<string>,
  rng: () => number = Math.random
): NikkeCharacter | null {
  const unsolved = poolCharacters.filter((c) => !solvedIds.has(c.id));
  if (unsolved.length === 0) {
    return null;
  }

  const raw = rng();
  const clamped = Number.isFinite(raw) ? Math.min(0.999999999, Math.max(0, raw)) : 0;
  const index = Math.floor(clamped * unsolved.length);
  return unsolved[index] ?? unsolved[0];
}

/**
 * Generates a strictly factual hint from verified character attributes (zero fabricated lore).
 */
export function generateDeterministicHint(
  character: NikkeCharacter,
  locale: Locale
): string {
  if (locale === "ja") {
    const overspecTag = character.isOverspec ? " (オーバースペック)" : "";
    return `【ヒント (${character.nameJp.length}文字)】企業は「${character.manufacturerJp}${overspecTag}」、部隊は「${character.squadJp}」、クラスは「${character.classJp}」、武器は「${character.weapon}」、コードは「${character.elementJp}」、バーストは「${character.burstJp}」のニケがいますよ。`;
  }

  const overspecTag = character.isOverspec ? " (Over-Spec)" : "";
  return `[Hint (${character.nameEn.length} chars)] Manufacturer: ${character.manufacturerEn}${overspecTag}, Squad: ${character.squadEn}, Class: ${character.classEn}, Weapon: ${character.weapon}, Code: ${character.elementEn}, Burst: ${character.burstEn}.`;
}
