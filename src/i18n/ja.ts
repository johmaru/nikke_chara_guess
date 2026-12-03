import type { I18nDictionary } from "./types";

export const ja: I18nDictionary = {
  htmlLang: "ja",
  docTitle: "「勝利の女神：NIKKE」キャラクターいえるかな？",
  header: {
    title: "「勝利の女神：NIKKE」キャラクターいえるかな？",
    subtitle: "TACTICAL NIKKE ARCHIVE // RECALL CHALLENGE",
    langToggleLabel: "EN",
    langToggleAriaLabel: "英語表示に切り替え (Switch to English)",
    scoreLabel: "正解数",
    timerLabel: "タイム",
    progressLabel: "達成率",
  },
  rosterCutoff: {
    badge: "収録基準: 2026-12-03時点 208体 + 12/10実装予定 1体 = 計209体",
    disclosure:
      "2026年12月3日時点で実装済みの208体に加え、12月10日実装予定の「キリ：ブラインドルドルフ」1体を含む全209体が対象です。",
  },
  difficulties: {
    sectionLabel: "難易度選択",
    normal: {
      label: "ノーマル",
      description: "基本ニケ 129体（別Ver・コラボ除く）／ヒント無制限",
      badge: "129体 / ヒント∞",
    },
    hard: {
      label: "ハード",
      description: "基本ニケ 129体（別Ver・コラボ除く）／ヒント5回まで",
      badge: "129体 / ヒント5回",
    },
    kyoshu: {
      label: "強襲",
      description: "全209体（別Ver 52体・コラボ 28体を含む）／ヒントなし",
      badge: "209体 / ヒントなし",
    },
  },
  controls: {
    startBtn: "スタート",
    playAgainBtn: "もう一度遊ぶ",
    hintBtn: "ヒント",
    hintsUnlimitedLabel: "無制限",
    hintsDisabledLabel: "使用不可",
    hintsRemainingLabel: "残り",
    giveUpBtn: "ギブアップ",
    inputPlaceholderIdle: "難易度を選んで「スタート」を押してください",
    inputPlaceholderPlaying: "ニケ名を入力（日本語・英語どちらでもOK）",
    inputPlaceholderFinished: "チャレンジ終了！「もう一度遊ぶ」で再挑戦できます",
    inputAriaLabel: "ニケ名入力欄",
    submitBtn: "回答",
    shareXBtn: "Xでシェア",
    copyResultBtn: "結果をコピー",
    copiedFeedback: "コピーしました！",
  },
  countdown: {
    startLabel: "スタート！",
    ariaLabel: "開始カウントダウン",
  },
  board: {
    previewHint: "基本ニケ129体のプレビュー表示中。難易度を選択してスタートしてください。",
    rarityLabels: {
      SSR: "SSR",
      SR: "SR",
      R: "R",
    },
    poolTags: {
      base: "基本",
      alter: "別Ver",
      collab: "コラボ",
    },
    overspecTag: "Over-Spec",
    upcomingTag: "12/10実装予定",
    cardHiddenAria: "未回答のニケ",
    cardSolvedAria: "正解済み",
    cardMissedAria: "未回答（答え表示）",
    sectionCounterLabel: "正解",
  },
  giveUpDialog: {
    title: "ギブアップしますか？",
    description:
      "現在のチャレンジを終了し、未回答だったすべてのニケを表示します。よろしいですか？",
    cancelBtn: "続ける",
    confirmBtn: "ギブアップする",
  },
  footer: {
    cutoffTitle: "収録キャラクター基準（計209体）",
    cutoffBody:
      "2026年12月3日時点で実装済みの獲得可能ニケ208体＋2026年12月10日実装予定の1体（キリ：ブラインドルドルフ / 12月3日アップデート告知分）＝計209体を収録（基本129体・別Ver52体・コラボ28体）。チュートリアル／エイプリルフール限定の一時ユニットは対象外です。",
    sourcesTitle: "参照データソース",
    sources: [
      { label: "勝利の女神：NIKKE攻略 wiki3", url: "https://wiki3.jp/nikke" },
      { label: "NIKKEpedia @wiki", url: "https://w.atwiki.jp/nikkepedia/" },
      {
        label: "NIKKE International Fandom Wiki",
        url: "https://nikke-goddess-of-victory-international.fandom.com/wiki/Nikke",
      },
      { label: "Prydwen Institute", url: "https://www.prydwen.gg/nikke/characters/" },
      { label: "Nikke.gg", url: "https://nikke.gg/characters/" },
    ],
    copyrightNotice:
      "©PROXIMA BETA PTE. LTD. ©SHIFT UP CORP. 本サイトは非商用のファンメイド（二次創作）クイズであり、公式二次創作ガイドラインに基づき公式素材を使用しています。",
    guidelineLinkLabel: "公式二次創作ガイドライン",
    guidelineUrl:
      "https://nikke-jp.com/newsdetail.html?content_id=6ceea49fa5fbca44daa9044a7d6b8f6b6fb9",
    nonAffiliation:
      "本サイトは『勝利の女神：NIKKE』の非公式ファンメイドクイズであり、SHIFT UPおよびLevel Infiniteとは一切関係ありません。",
    inspiredBy: "Inspired by opeie (caniball.com/opeie/)",
  },
  mascot: {
    ariaLabel: "オペレーターマスコット",
    difficultyNames: {
      normal: "ノーマル",
      hard: "ハード",
      kyoshu: "強襲",
    },
  },
};
