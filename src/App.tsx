import { useCallback, useEffect, useRef, useState } from "react";
import { CharacterBoard } from "./components/CharacterBoard";
import { ControlsBar } from "./components/ControlsBar";
import { CountdownOverlay } from "./components/CountdownOverlay";
import { FireworksCanvas } from "./components/FireworksCanvas";
import { FooterSources } from "./components/FooterSources";
import { GiveUpDialog } from "./components/GiveUpDialog";
import { HeaderHUD } from "./components/HeaderHUD";
import { useNikkeQuiz } from "./hooks/useNikkeQuiz";

export function App() {
  const {
    locale,
    setLocale,
    dict,
    phase,
    difficulty,
    solvedIds,
    score,
    total,
    hintsRemaining,
    mascotMood,
    mascotMessage,
    elapsedSeconds,
    formattedTime,
    countdownStep,
    shakeKey,
    boardSections,
    selectDifficulty,
    startQuiz,
    submitAnswer,
    requestHint,
    giveUp,
  } = useNikkeQuiz("ja");

  const [isGiveUpOpen, setIsGiveUpOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  // Dynamically sync --header-height for scroll-padding-top (WCAG 2.2 Focus Not Obscured)
  useEffect(() => {
    const headerEl = headerRef.current;
    if (!headerEl) {
      return;
    }

    const updateHeaderHeight = () => {
      const height = Math.ceil(headerEl.getBoundingClientRect().height);
      document.documentElement.style.setProperty(
        "--header-height",
        `${height}px`
      );
    };

    updateHeaderHeight();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateHeaderHeight);
      return () => window.removeEventListener("resize", updateHeaderHeight);
    }

    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(headerEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (phase !== "playing" && isGiveUpOpen) {
      setIsGiveUpOpen(false);
    }
  }, [phase, isGiveUpOpen]);

  const handleOpenGiveUp = useCallback(() => {
    if (phase === "playing") {
      setIsGiveUpOpen(true);
    }
  }, [phase]);

  const handleConfirmGiveUp = useCallback(() => {
    setIsGiveUpOpen(false);
    giveUp();
  }, [giveUp]);

  const handleCancelGiveUp = useCallback(() => {
    setIsGiveUpOpen(false);
  }, []);

  return (
    <div className="app-shell flex min-h-dvh flex-col">
      <a
        href="#main-content"
        className="visually-hidden fixed top-2 left-2 z-50 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white shadow-lg"
      >
        {locale === "ja" ? "メインコンテンツへスキップ" : "Skip to main content"}
      </a>

      <HeaderHUD
        headerRef={headerRef}
        locale={locale}
        onChangeLocale={setLocale}
        dict={dict}
        phase={phase}
        difficulty={difficulty}
        onSelectDifficulty={selectDifficulty}
        score={score}
        total={total}
        formattedTime={formattedTime}
        elapsedSeconds={elapsedSeconds}
        mascotMood={mascotMood}
        mascotMessage={mascotMessage}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-3 py-4 focus:outline-none sm:px-5 sm:py-5"
      >
        <ControlsBar
          dict={dict}
          phase={phase}
          difficulty={difficulty}
          hintsRemaining={hintsRemaining}
          shakeKey={shakeKey}
          onStartQuiz={startQuiz}
          onSubmitAnswer={submitAnswer}
          onRequestHint={requestHint}
          onOpenGiveUp={handleOpenGiveUp}
        />

        <CharacterBoard
          sections={boardSections}
          solvedIds={solvedIds}
          locale={locale}
          dict={dict}
          phase={phase}
          difficulty={difficulty}
        />
      </main>

      <FooterSources dict={dict} />

      <CountdownOverlay
        visible={phase === "countdown"}
        step={countdownStep}
        dict={dict}
      />

      <GiveUpDialog
        isOpen={isGiveUpOpen}
        dict={dict}
        onConfirm={handleConfirmGiveUp}
        onCancel={handleCancelGiveUp}
      />

      <FireworksCanvas phase={phase} score={score} total={total} />
    </div>
  );
}

export default App;
