import type { NikkeCharacter } from "../types/nikke";

/**
 * Normalizes a character name or user guess for matching:
 * 1. Trim surrounding whitespace
 * 2. Unicode NFKC normalization (full-width ASCII -> half-width, half-width katakana -> full-width)
 * 3. Lowercase
 * 4. Strip whitespace, middle dots, colons, punctuation, parentheses, slashes, commas
 *
 * Intentionally does NOT convert between hiragana/katakana/romaji (faithful to opeie).
 */
export function normalizeAnswer(str: string): string {
  return str
    .trim()
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・:：.\-'"()（）!！?？/／,，]+/g, "");
}

/**
 * Builds a collision-checked lookup index mapping every normalized nameJp, nameEn,
 * and alias token to its NikkeCharacter. Throws if two distinct characters collide.
 */
export function buildLookupIndex(
  characters: readonly NikkeCharacter[]
): Map<string, NikkeCharacter> {
  const index = new Map<string, NikkeCharacter>();

  for (const character of characters) {
    const tokens = [character.nameJp, character.nameEn, ...character.aliases];
    for (const rawToken of tokens) {
      const normalized = normalizeAnswer(rawToken);
      if (normalized.length === 0) {
        continue;
      }

      const existing = index.get(normalized);
      if (existing && existing.id !== character.id) {
        throw new Error(
          `Normalization collision for "${normalized}" ("${rawToken}") between "${existing.id}" and "${character.id}"`
        );
      }

      index.set(normalized, character);
    }
  }

  return index;
}
