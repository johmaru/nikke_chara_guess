import type { DifficultyId, Locale, Rarity } from "../types/nikke";

export interface DifficultyText {
  label: string;
  description: string;
  badge: string;
}

export interface FooterSourceLink {
  label: string;
  url: string;
}

export interface I18nDictionary {
  htmlLang: Locale;
  docTitle: string;
  header: {
    title: string;
    subtitle: string;
    langToggleLabel: string;
    langToggleAriaLabel: string;
    scoreLabel: string;
    timerLabel: string;
    progressLabel: string;
  };
  rosterCutoff: {
    badge: string;
    disclosure: string;
  };
  difficulties: {
    sectionLabel: string;
    normal: DifficultyText;
    hard: DifficultyText;
    kyoshu: DifficultyText;
  };
  controls: {
    startBtn: string;
    playAgainBtn: string;
    hintBtn: string;
    hintsUnlimitedLabel: string;
    hintsDisabledLabel: string;
    hintsRemainingLabel: string;
    giveUpBtn: string;
    inputPlaceholderIdle: string;
    inputPlaceholderPlaying: string;
    inputPlaceholderFinished: string;
    inputAriaLabel: string;
    submitBtn: string;
    shareXBtn: string;
    copyResultBtn: string;
    copiedFeedback: string;
  };
  countdown: {
    startLabel: string;
    ariaLabel: string;
  };
  board: {
    previewHint: string;
    rarityLabels: Record<Rarity, string>;
    poolTags: {
      base: string;
      alter: string;
      collab: string;
    };
    overspecTag: string;
    upcomingTag: string;
    cardHiddenAria: string;
    cardSolvedAria: string;
    cardMissedAria: string;
    sectionCounterLabel: string;
  };
  giveUpDialog: {
    title: string;
    description: string;
    cancelBtn: string;
    confirmBtn: string;
  };
  footer: {
    cutoffTitle: string;
    cutoffBody: string;
    sourcesTitle: string;
    sources: readonly FooterSourceLink[];
    copyrightNotice: string;
    guidelineLinkLabel: string;
    guidelineUrl: string;
    nonAffiliation: string;
    inspiredBy: string;
  };
  mascot: {
    ariaLabel: string;
    difficultyNames: Record<DifficultyId, string>;
  };
}
