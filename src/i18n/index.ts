import { generateDeterministicHint } from "../engine/hints";
import { DIFFICULTY_CONFIGS } from "../engine/pool";
import type {
  DifficultyId,
  EasterEggEntry,
  GamePhase,
  Locale,
  MascotMessageState,
  NikkeCharacter,
} from "../types/nikke";
import { en } from "./en";
import { ja } from "./ja";
import type { I18nDictionary } from "./types";

export type { I18nDictionary } from "./types";

export function getDictionary(locale: Locale): I18nDictionary {
  return locale === "en" ? en : ja;
}

export function formatTime(totalSeconds: number, locale: Locale): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;

  if (locale === "ja") {
    return `${minutes}分${seconds}秒`;
  }

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function formatMascotMessage(
  state: MascotMessageState,
  locale: Locale,
  charactersById: ReadonlyMap<string, NikkeCharacter>,
  easterEggsById: ReadonlyMap<string, EasterEggEntry>
): string {
  const dict = getDictionary(locale);

  switch (state.kind) {
    case "idle_initial":
      if (locale === "ja") {
        return "指揮官、作戦準備完了です！2026年12月3日時点の実装済み208体＋12月10日実装予定「キリ：ブラインドルドルフ」1体＝全209体のニケが対象です。まずは難易度を選んでください！";
      }
      return 'Commander, briefing ready! This archive covers 208 live Nikkes as of 2026-12-03 plus 1 scheduled for 2026-12-10 ("Quiry: Blind Rudolph") = 209 total. Select a difficulty to begin!';

    case "diff_selected": {
      const diffLabel = dict.mascot.difficultyNames[state.difficulty];
      const count = state.difficulty === "kyoshu" ? 209 : 129;
      const maxHints = DIFFICULTY_CONFIGS[state.difficulty].maxHints;
      if (locale === "ja") {
        const hintDesc =
          maxHints < 0
            ? "ヒント無制限"
            : maxHints === 0
              ? "ヒントなし"
              : `ヒント${maxHints}回まで`;
        return `「${diffLabel}」モード（対象 ${count}体・${hintDesc}）を選択しました。「スタート」で開始します！`;
      }
      const hintDesc =
        maxHints < 0
          ? "unlimited hints"
          : maxHints === 0
            ? "no hints"
            : `up to ${maxHints} hints`;
      return `${diffLabel} mode selected (${count} Nikkes, ${hintDesc}). Press Start when ready!`;
    }

    case "countdown":
      return locale === "ja"
        ? "カウントダウン開始！心の準備はいいですか？"
        : "Countdown initiated — get ready, Commander!";

    case "playing_start": {
      const diffLabel = dict.mascot.difficultyNames[state.difficulty];
      const count = state.difficulty === "kyoshu" ? 209 : 129;
      if (locale === "ja") {
        return `「${diffLabel}」スタート！${count}体のニケ名を思い浮かんだ順に入力してください（日本語・英語どちらもOK）。`;
      }
      return `${diffLabel} mode started! Type any of the ${count} Nikke names in English or Japanese.`;
    }

    case "correct": {
      const char = charactersById.get(state.characterId);
      const quote = char
        ? locale === "ja"
          ? char.quoteJp
          : char.quoteEn
        : null;
      const name = char
        ? locale === "ja"
          ? char.nameJp
          : char.nameEn
        : null;

      if (quote && name) {
        if (state.remaining <= 5) {
          return locale === "ja"
            ? `「${quote}」—— ${name}（あと残り ${state.remaining}体！）`
            : `"${quote}" — ${name} (only ${state.remaining} left!)`;
        }
        return locale === "ja"
          ? `「${quote}」—— ${name}（残り ${state.remaining}体）`
          : `"${quote}" — ${name} (${state.remaining} remaining)`;
      }

      if (name) {
        if (state.remaining <= 5) {
          return locale === "ja"
            ? `素晴らしい！「${name}」！あと残り ${state.remaining}体です！`
            : `Almost there — ${name}! Only ${state.remaining} left!`;
        }
        return locale === "ja"
          ? `正解！「${name}」！（残り ${state.remaining}体）`
          : `Correct! ${name}! (${state.remaining} remaining)`;
      }

      if (state.remaining <= 5) {
        return locale === "ja"
          ? `素晴らしい！あと残り ${state.remaining}体です！`
          : `Almost there — only ${state.remaining} left!`;
      }
      return locale === "ja"
        ? `正解！この調子です。残り ${state.remaining}体。`
        : `Correct! Keep going — ${state.remaining} remaining.`;
    }

    case "already_solved": {
      const char = charactersById.get(state.characterId);
      const name = char
        ? locale === "ja"
          ? char.nameJp
          : char.nameEn
        : state.characterId;
      return locale === "ja"
        ? `「${name}」はすでに回答済みですよ！`
        : `"${name}" has already been answered!`;
    }

    case "easter_egg": {
      const egg = easterEggsById.get(state.easterEggId);
      if (egg) {
        return locale === "ja" ? egg.messageJp : egg.messageEn;
      }
      return locale === "ja"
        ? "そのユニットは獲得可能な209体の対象外です。"
        : "That unit is excluded from the 209 obtainable Nikkes.";
    }

    case "missed":
      if (state.variant === 0) {
        return locale === "ja"
          ? `「${state.rawInput}」に一致するニケが見つかりません。表記や対象モードを確認してみてください。`
          : `No Nikke matched "${state.rawInput}". Check spelling or the active difficulty pool.`;
      }
      return locale === "ja"
        ? `おっと、「${state.rawInput}」は該当なしです。別名や英語表記も試せますよ！`
        : `Hmm, "${state.rawInput}" isn't on this roster. Try another spelling or JP/EN name!`;

    case "hint": {
      const char = charactersById.get(state.characterId);
      if (!char) {
        return locale === "ja"
          ? "ヒント対象のニケが見つかりませんでした。"
          : "Could not find a target Nikke for a hint.";
      }
      return generateDeterministicHint(char, locale);
    }

    case "hint_exhausted":
      return locale === "ja"
        ? "このモードで使用できるヒントはすべて使い切りました！"
        : "No hints remaining in this mode!";

    case "finished_clear": {
      const diffLabel = dict.mascot.difficultyNames[state.difficulty];
      return locale === "ja"
        ? `おめでとうございます！「${diffLabel}」全 ${state.total}体 完全制覇です！`
        : `Mission complete! You named all ${state.total} Nikkes in ${diffLabel} mode!`;
    }

    case "finished_zero":
      return locale === "ja"
        ? "今回は0体でした。赤枠の答えを確認して、もう一度チャレンジしてみましょう！"
        : "0 solved this time. Review the revealed cards and try again!";

    case "finished_high":
      return locale === "ja"
        ? `惜しい！${state.total}体中 ${state.score}体正解でした。あと少しでコンプリートです！`
        : `So close! You solved ${state.score} out of ${state.total} Nikkes!`;

    case "finished_partial":
      return locale === "ja"
        ? `お疲れさまでした！${state.total}体中 ${state.score}体正解です。未回答のニケもチェックしてみてください。`
        : `Good effort! You solved ${state.score} out of ${state.total} Nikkes. Check the missed cards below!`;
  }
}

export function buildShareText(params: {
  locale: Locale;
  phase: GamePhase;
  difficulty: DifficultyId | null;
  score: number;
  total: number;
  elapsedSeconds: number;
}): string {
  const { locale, phase, difficulty, score, total, elapsedSeconds } = params;
  const dict = getDictionary(locale);
  const diffLabel = difficulty
    ? dict.mascot.difficultyNames[difficulty]
    : "-";
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const timeStr = formatTime(elapsedSeconds, locale);
  const isClear = phase === "finished" && total > 0 && score === total;

  if (locale === "ja") {
    const statusLine = isClear ? "全問正解クリア！" : "チャレンジ結果";
    return `${dict.header.title}\n【${diffLabel}】${statusLine}: ${score}/${total} (${pct}%) / タイム ${timeStr}\n#NIKKE`;
  }

  const statusLine = isClear ? "100% Clear!" : "Result";
  return `${dict.header.title}\n[${diffLabel}] ${statusLine}: ${score}/${total} (${pct}%) | Time: ${timeStr}\n#NIKKE`;
}

export function buildTweetUrl(shareText: string, pageUrl: string): string {
  const url = new URL("https://x.com/intent/tweet");
  url.searchParams.set("text", shareText);
  if (pageUrl) {
    url.searchParams.set("url", pageUrl);
  }
  return url.toString();
}
