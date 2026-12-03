import type { I18nDictionary } from "./types";

export const en: I18nDictionary = {
  htmlLang: "en",
  docTitle: "Can You Name All the NIKKE Characters?",
  header: {
    title: "Can You Name All the NIKKE Characters?",
    subtitle: "TACTICAL NIKKE ARCHIVE // RECALL CHALLENGE",
    langToggleLabel: "日本語",
    langToggleAriaLabel: "Switch to Japanese (日本語表示に切り替え)",
    scoreLabel: "Solved",
    timerLabel: "Time",
    progressLabel: "Progress",
  },
  rosterCutoff: {
    badge: "Roster: 208 live (2026-12-03) + 1 scheduled (2026-12-10) = 209 Total",
    disclosure:
      'Covers 208 live obtainable Nikkes as of 2026-12-03 plus 1 officially scheduled for 2026-12-10 ("Quiry: Blind Rudolph"), totaling 209 Nikkes.',
  },
  difficulties: {
    sectionLabel: "Difficulty",
    normal: {
      label: "Normal",
      description: "129 Base Nikkes (excl. Alters & Collabs) / Unlimited Hints",
      badge: "129 / ∞ Hints",
    },
    hard: {
      label: "Hard",
      description: "129 Base Nikkes (excl. Alters & Collabs) / Max 5 Hints",
      badge: "129 / 5 Hints",
    },
    kyoshu: {
      label: "Assault",
      description: "All 209 Nikkes (incl. 52 Alters & 28 Collabs) / No Hints",
      badge: "209 / No Hints",
    },
  },
  controls: {
    startBtn: "Start",
    playAgainBtn: "Play Again",
    hintBtn: "Hint",
    hintsUnlimitedLabel: "Unlimited",
    hintsDisabledLabel: "Disabled",
    hintsRemainingLabel: "Left",
    giveUpBtn: "Give Up",
    inputPlaceholderIdle: "Select a difficulty and press Start",
    inputPlaceholderPlaying: "Enter a Nikke name (EN or JP accepted)...",
    inputPlaceholderFinished: "Challenge finished! Press Play Again to retry",
    inputAriaLabel: "Nikke name input",
    submitBtn: "Submit",
    shareXBtn: "Share on X",
    copyResultBtn: "Copy Result",
    copiedFeedback: "Copied!",
  },
  countdown: {
    startLabel: "START!",
    ariaLabel: "Start countdown",
  },
  board: {
    previewHint: "Previewing the 129 Base Nikkes. Choose a difficulty and press Start.",
    rarityLabels: {
      SSR: "SSR",
      SR: "SR",
      R: "R",
    },
    poolTags: {
      base: "Base",
      alter: "Alter",
      collab: "Collab",
    },
    overspecTag: "Over-Spec",
    upcomingTag: "2026-12-10",
    cardHiddenAria: "Unsolved Nikke",
    cardSolvedAria: "Solved",
    cardMissedAria: "Missed (Answer revealed)",
    sectionCounterLabel: "Solved",
  },
  giveUpDialog: {
    title: "Give Up?",
    description:
      "Giving up will end the current run and reveal all remaining unguessed Nikkes. Are you sure?",
    cancelBtn: "Keep Playing",
    confirmBtn: "Give Up",
  },
  footer: {
    cutoffTitle: "Roster Coverage (209 Total)",
    cutoffBody:
      "Includes 208 live obtainable Nikkes as of 2026-12-03 plus 1 scheduled for 2026-12-10 (Quiry: Blind Rudolph, Dec 3 update notice) = 209 total (129 Base, 52 Alter, 28 Collab). Temporary tutorial and April Fools units are excluded.",
    sourcesTitle: "Verified Data Sources",
    sources: [
      { label: "NIKKE Strategy wiki3 (JP)", url: "https://wiki3.jp/nikke" },
      { label: "NIKKEpedia @wiki (JP)", url: "https://w.atwiki.jp/nikkepedia/" },
      {
        label: "NIKKE International Fandom Wiki",
        url: "https://nikke-goddess-of-victory-international.fandom.com/wiki/Nikke",
      },
      { label: "Prydwen Institute", url: "https://www.prydwen.gg/nikke/characters/" },
      { label: "Nikke.gg", url: "https://nikke.gg/characters/" },
    ],
    copyrightNotice:
      "©PROXIMA BETA PTE. LTD. ©SHIFT UP CORP. This is a non-commercial fan-made quiz using official assets in accordance with the Secondary Creative Activities Guideline.",
    guidelineLinkLabel: "Secondary Creative Activities Guideline",
    guidelineUrl:
      "https://nikke-en.com/newsdetail.html?content_id=6ceea49fa5fbca44daa9044a7d6b8f6b6fb9",
    nonAffiliation:
      "Unofficial fan-made quiz for GODDESS OF VICTORY: NIKKE. Not affiliated with SHIFT UP or Level Infinite.",
    inspiredBy: "Inspired by opeie (caniball.com/opeie/)",
  },
  mascot: {
    ariaLabel: "Operator Mascot",
    difficultyNames: {
      normal: "Normal",
      hard: "Hard",
      kyoshu: "Assault",
    },
  },
};
