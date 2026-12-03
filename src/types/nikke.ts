export type Locale = "ja" | "en";
export type Rarity = "SSR" | "SR" | "R";
export type ManufacturerEn =
  | "Elysion"
  | "Missilis"
  | "Tetra"
  | "Pilgrim"
  | "Abnormal";
export type ManufacturerJp =
  | "エリシオン"
  | "ミシリス"
  | "テトラ"
  | "ピルグリム"
  | "アブノーマル";
export type ClassEn = "Attacker" | "Supporter" | "Defender";
export type ClassJp = "火力型" | "支援型" | "防御型";
export type WeaponType = "AR" | "SMG" | "SG" | "SR" | "RL" | "MG";
export type ElementEn = "Fire" | "Water" | "Iron" | "Wind" | "Electric";
export type ElementJp = "灼熱" | "水冷" | "鉄甲" | "風圧" | "電撃";
export type CharacterPool = "base" | "alter" | "collab";
export type ImplementationStatus = "implemented" | "upcoming_2026-12-10";

export type DifficultyId = "normal" | "hard" | "kyoshu";
export type GamePhase = "idle" | "countdown" | "playing" | "finished";
export type MascotMood = "normal" | "correct" | "wrong";

export interface NikkeCharacter {
  id: string;
  idWiki3: number;
  nameJp: string;
  nameEn: string;
  aliases: string[];
  rarity: Rarity;
  manufacturerEn: ManufacturerEn;
  manufacturerJp: ManufacturerJp;
  isOverspec: boolean;
  squadJp: string;
  squadEn: string;
  classJp: ClassJp;
  classEn: ClassEn;
  weapon: WeaponType;
  elementJp: ElementJp;
  elementEn: ElementEn;
  burstJp: string;
  burstEn: string;
  pool: CharacterPool;
  releaseDate: string | null;
  implementationStatus: ImplementationStatus;
  sourceUrls: string[];
  quoteJp: string | null;
  quoteEn: string | null;
  quoteSourceUrls: string[];
}

export interface DifficultyConfig {
  id: DifficultyId;
  maxHints: number; // -1 = unlimited (normal), 5 = hard, 0 = kyoshu
  pools: readonly CharacterPool[];
}

export interface EasterEggEntry {
  id: string;
  triggers: string[];
  messageJp: string;
  messageEn: string;
  mood: "wrong" | "normal";
  sourceUrls: string[];
}

export type MascotMessageState =
  | { kind: "idle_initial" }
  | { kind: "diff_selected"; difficulty: DifficultyId }
  | { kind: "countdown" }
  | { kind: "playing_start"; difficulty: DifficultyId }
  | { kind: "correct"; characterId: string; remaining: number }
  | { kind: "already_solved"; characterId: string }
  | { kind: "easter_egg"; easterEggId: string }
  | { kind: "missed"; rawInput: string; variant: 0 | 1 }
  | { kind: "hint"; characterId: string }
  | { kind: "hint_exhausted" }
  | { kind: "finished_clear"; difficulty: DifficultyId; total: number }
  | { kind: "finished_zero" }
  | { kind: "finished_high"; score: number; total: number }
  | { kind: "finished_partial"; score: number; total: number };

export interface GuessEvaluation {
  outcome: "empty" | "matched" | "already_solved" | "easter_egg" | "missed";
  character?: NikkeCharacter;
  easterEggId?: string;
  mascotState: MascotMessageState;
  mood: MascotMood;
  shouldClearInput: boolean;
  shouldSelectInput: boolean;
  shouldShake: boolean;
  isComplete: boolean;
}
