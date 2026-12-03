import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NikkeCharacter } from "../../src/types/nikke";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const NIKKES_PATH = path.resolve(__dirname, "../../src/data/nikkes.json");
const ALL_NIKKES = JSON.parse(
  fs.readFileSync(NIKKES_PATH, "utf8")
) as NikkeCharacter[];
const BASE_NIKKES = ALL_NIKKES.filter((c) => c.pool === "base");

interface AuditLog {
  consoleErrors: string[];
  pageErrors: string[];
  failedResponses: string[];
}

function attachAuditListeners(page: Page): AuditLog {
  const log: AuditLog = {
    consoleErrors: [],
    pageErrors: [],
    failedResponses: [],
  };

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      log.consoleErrors.push(msg.text());
    }
  });

  page.on("pageerror", (err) => {
    log.pageErrors.push(String(err));
  });

  page.on("response", (res) => {
    if (res.status() >= 400) {
      log.failedResponses.push(`${res.status()} ${res.url()}`);
    }
  });

  return log;
}

async function assertNoAuditFailures(page: Page, log: AuditLog) {
  expect(log.consoleErrors, "No console.error allowed").toEqual([]);
  expect(log.pageErrors, "No uncaught pageerror allowed").toEqual([]);
  expect(log.failedResponses, "No HTTP >= 400 responses allowed").toEqual([]);

  const brokenImages = await page.evaluate(() => {
    return Array.from(document.querySelectorAll("img"))
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.src || img.alt || "img");
  });
  expect(brokenImages, "No broken images allowed").toEqual([]);
}

async function startDifficultyAndWaitForPlaying(
  page: Page,
  diff: "normal" | "hard" | "kyoshu"
) {
  await page.locator(`label[for="diff-${diff}"]`).click();
  await page.locator("#start-btn").click();
  await expect(page.locator("#countdown-overlay")).toBeVisible();
  await expect(page.locator(".left-bottom-row")).toHaveClass(/is-playing/);
  await expect(page.locator("#diff-normal")).toBeDisabled();
  await expect(page.locator("#answer-input")).toBeDisabled();

  await expect(page.locator("#answer-input")).toBeEnabled({ timeout: 6000 });
  await expect(page.locator("#countdown-overlay")).toBeHidden();
}

async function assertLayoutHealth(
  page: Page,
  viewportWidth: number,
  selectorsToVerify: string[]
) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

  const boxes: Array<{
    selector: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }> = [];

  for (const selector of selectorsToVerify) {
    const loc = page.locator(selector);
    await expect(loc, `${selector} should be visible`).toBeVisible();
    const box = await loc.boundingBox();
    expect(box, `${selector} should have non-null boundingBox`).not.toBeNull();
    if (box) {
      expect(box.width, `${selector} width > 0`).toBeGreaterThan(0);
      expect(box.height, `${selector} height > 0`).toBeGreaterThan(0);
      expect(box.x, `${selector} x >= 0`).toBeGreaterThanOrEqual(0);
      expect(
        box.x + box.width,
        `${selector} fits within viewport width ${viewportWidth}`
      ).toBeLessThanOrEqual(viewportWidth + 1);
      boxes.push({ selector, ...box });
    }
  }

  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i]!;
      const b = boxes[j]!;
      const intersects =
        a.x < b.x + b.width - 1 &&
        a.x + a.width - 1 > b.x &&
        a.y < b.y + b.height - 1 &&
        a.y + a.height - 1 > b.y;
      expect(
        intersects,
        `Controls ${a.selector} and ${b.selector} should not overlap`
      ).toBe(false);
    }
  }
}

test.describe("NIKKE Character Recall Quiz E2E", () => {
  test("verifies idle state, roster cutoff disclosure, and difficulty modes (normal / hard / kyoshu)", async ({
    page,
  }) => {
    const audit = attachAuditListeners(page);
    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("lang", "ja");
    await expect(page.locator("#hud-score")).toHaveText("0 / 0");
    await expect(page.locator("#hud-progress")).toHaveText("0%");
    await expect(page.locator("#start-btn")).toBeDisabled();
    await expect(page.locator("#hint-btn")).toBeDisabled();
    await expect(page.locator("#giveup-btn")).toBeDisabled();
    await expect(page.locator("#answer-input")).toBeDisabled();
    await expect(page.locator("#submit-btn")).toBeDisabled();
    await expect(page.locator("#lang-toggle-btn")).toBeEnabled();

    // Preview shows 129 base cards and mascot + footer disclose 208 + 1 = 209 cutoff
    await expect(page.locator("article[data-character-id]")).toHaveCount(129);
    await expect(page.locator("#mascot-speech-bubble")).toContainText("209");
    await expect(page.locator("#mascot-speech-bubble")).toContainText("208");
    await expect(page.locator("#footer-sources")).toContainText("2026年12月3日");
    await expect(page.locator("#footer-sources")).toContainText("2026年12月10日");
    await expect(page.locator('[data-mascot-avatar][data-mood="normal"]')).toBeVisible();
    await expect(page.locator("#footer-sources")).toContainText(
      "©PROXIMA BETA PTE. LTD. ©SHIFT UP CORP."
    );

    // Normal: 129 cards, unlimited hints
    await page.locator('label[for="diff-normal"]').click();
    await expect(page.locator("#hud-score")).toHaveText("0 / 129");
    await expect(page.locator("#start-btn")).toBeEnabled();
    await expect(page.locator("#hint-btn")).toContainText("無制限");
    await expect(page.locator("article[data-character-id]")).toHaveCount(129);

    // Hard: 129 cards, 5 hints
    await page.locator('label[for="diff-hard"]').click();
    await expect(page.locator("#hud-score")).toHaveText("0 / 129");
    await expect(page.locator("#hint-btn")).toContainText("5");
    await expect(page.locator("article[data-character-id]")).toHaveCount(129);
    const hardRadioBox = await page.locator("#diff-hard").boundingBox();
    expect(hardRadioBox?.width ?? 0).toBeLessThanOrEqual(2);
    expect(hardRadioBox?.height ?? 0).toBeLessThanOrEqual(2);

    // Kyoshu (Assault): 209 cards, hints disabled even while playing
    await page.locator('label[for="diff-kyoshu"]').click();
    await expect(page.locator("#hud-score")).toHaveText("0 / 209");
    await expect(page.locator("#hint-btn")).toContainText("使用不可");
    await expect(page.locator("article[data-character-id]")).toHaveCount(209);

    await page.locator("#start-btn").click();
    await expect(page.locator("#countdown-overlay")).toBeVisible();
    await expect(page.locator("#answer-input")).toBeEnabled({ timeout: 6000 });
    await expect(page.locator("#hint-btn")).toBeDisabled();
    await expect(page.locator("#giveup-btn")).toBeEnabled();

    await assertNoAuditFailures(page, audit);
  });

  test("supports JP/EN/alias answers, duplicate/miss/Easter-egg shakes, hints, Give Up modal, and Play Again", async ({
    page,
  }) => {
    const audit = attachAuditListeners(page);
    await page.goto("/");

    await startDifficultyAndWaitForPlaying(page, "hard");

    const input = page.locator("#answer-input");
    const submitBtn = page.locator("#submit-btn");
    const bubble = page.locator("#mascot-speech-bubble");

    // 1. JP answer -> verifies character quote appears in mascot bubble
    await input.fill("ラピ");
    await submitBtn.click();
    await expect(page.locator("#hud-score")).toHaveText("1 / 129");
    await expect(page.locator('article[data-character-id="rapi"]')).toHaveAttribute(
      "data-state",
      "solved"
    );
    await expect(page.locator('article[data-character-id="rapi"]')).toHaveClass(
      /\bsolved\b/
    );
    await expect(bubble).toContainText("ボディチェック、オールグリーン");
    await expect(bubble).toContainText("ラピ");
    await expect(bubble).toContainText("128");
    await expect(input).toHaveValue("");

    // 2. EN answer -> verifies Anis JP quote in JA locale
    await input.fill("Anis");
    await input.press("Enter");
    await expect(page.locator("#hud-score")).toHaveText("2 / 129");
    await expect(page.locator('article[data-character-id="anis"]')).toHaveAttribute(
      "data-state",
      "solved"
    );
    await expect(bubble).toContainText("アニス");
    await expect(bubble).toContainText("127");

    // 3. Verified alias ("Siren" -> Little Mermaid, fallback when JP quote absent)
    await input.fill("Siren");
    await input.press("Enter");
    await expect(page.locator("#hud-score")).toHaveText("3 / 129");
    const sirenCard = page.locator('article[data-character-id="little-mermaid"]');
    await expect(sirenCard).toHaveAttribute("data-state", "solved");
    await expect(sirenCard).toContainText("リトルマーメイド");
    await expect(bubble).toContainText("リトルマーメイド");
    await expect(bubble).toContainText("126");

    // 4. Duplicate answer -> cleared, shake, wrong mood
    await input.fill("Rapi");
    await input.press("Enter");
    await expect(page.locator("#hud-score")).toHaveText("3 / 129");
    await expect(input).toHaveValue("");
    await expect(page.locator("#answer-form")).toHaveClass(/\bshake\b/);
    await expect(page.locator('[data-mascot-avatar][data-mood="wrong"]')).toBeVisible();
    await expect(bubble).toContainText("ラピ");

    // 5. Verified Easter egg -> preserved & selected input, shake, factual message
    await input.fill("シフティー");
    await input.press("Enter");
    await expect(page.locator("#hud-score")).toHaveText("3 / 129");
    await expect(input).toHaveValue("シフティー");
    await expect(page.locator("#answer-form")).toHaveClass(/\bshake\b/);
    await expect(bubble).toContainText("エイプリルフール");
    const selectionLen = await input.evaluate((el) => {
      const inp = el as HTMLInputElement;
      return (inp.selectionEnd ?? 0) - (inp.selectionStart ?? 0);
    });
    expect(selectionLen).toBe("シフティー".length);

    // 6. Miss -> preserved input, shake
    await input.fill("存在しないニケXYZ");
    await input.press("Enter");
    await expect(input).toHaveValue("存在しないニケXYZ");
    await expect(page.locator("#answer-form")).toHaveClass(/\bshake\b/);
    await expect(bubble).toContainText("存在しないニケXYZ");

    // 7. Hint in Hard mode -> decrements 5 -> 4 and displays factual clue
    await expect(page.locator("#hint-btn")).toContainText("5");
    await page.locator("#hint-btn").click();
    await expect(page.locator("#hint-btn")).toContainText("4");
    await expect(bubble).toContainText("【ヒント");

    // 8. Give Up modal -> Cancel keeps game running, Confirm reveals .missed cards
    await page.locator("#giveup-btn").click();
    const dialog = page.locator("#giveup-dialog");
    await expect(dialog).toBeVisible();
    await dialog.locator('button[value="cancel"]').click();
    await expect(dialog).toBeHidden();
    await expect(input).toBeEnabled();

    await page.locator("#giveup-btn").click();
    await expect(dialog).toBeVisible();
    await dialog.locator('button[value="confirm"]').click();
    await expect(dialog).toBeHidden();
    await expect(input).toBeDisabled();

    // 3 solved + 126 missed = 129
    await expect(page.locator('article[data-state="solved"]')).toHaveCount(3);
    await expect(page.locator('article[data-state="missed"]')).toHaveCount(126);
    await expect(page.locator('article[data-state="missed"]').first()).toHaveClass(
      /\bmissed\b/
    );

    // 9. Play Again resets cleanly
    await expect(page.locator("#start-btn")).toBeEnabled();
    await expect(page.locator("#start-btn")).toContainText("もう一度遊ぶ");
    await page.locator("#start-btn").click();
    await expect(input).toBeEnabled({ timeout: 6000 });
    await expect(page.locator("#hud-score")).toHaveText("0 / 129");
    await expect(page.locator("#hint-btn")).toContainText("5");

    await assertNoAuditFailures(page, audit);
  });

  test("switches JP <-> EN dynamically mid-session without resetting solved state or timer", async ({
    page,
  }) => {
    const audit = attachAuditListeners(page);
    await page.goto("/");

    await startDifficultyAndWaitForPlaying(page, "normal");

    const input = page.locator("#answer-input");
    await input.fill("ラピ");
    await input.press("Enter");
    await expect(page.locator("#hud-score")).toHaveText("1 / 129");

    // Request a hint in JP, then toggle to EN mid-game
    await page.locator("#hint-btn").click();
    await expect(page.locator("#mascot-speech-bubble")).toContainText("【ヒント");

    await page.locator("#lang-toggle-btn").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle("Can You Name All the NIKKE Characters?");
    await expect(page.locator("#sticky-header h1")).toContainText(
      "Can You Name All the NIKKE Characters?"
    );
    await expect(page.locator("#hud-timer")).toContainText(":");
    await expect(page.locator("#mascot-speech-bubble")).toContainText("[Hint");
    await expect(page.locator("#hud-score")).toHaveText("1 / 129");
    await expect(
      page.locator('article[data-character-id="rapi"]')
    ).toContainText("Rapi");
    await expect(
      page.locator('article[data-character-id="anis"]')
    ).toContainText("Tetra");
    await expect(page.locator("#footer-sources")).toContainText(
      "Quiry: Blind Rudolph"
    );

    // Toggle back to JP mid-game and verify preserved solved state
    await page.locator("#lang-toggle-btn").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "ja");
    await expect(page.locator("#sticky-header h1")).toContainText(
      "「勝利の女神：NIKKE」キャラクターいえるかな？"
    );
    await expect(page.locator("#hud-timer")).toContainText("分");
    await expect(page.locator("#hud-score")).toHaveText("1 / 129");
    await expect(
      page.locator('article[data-character-id="rapi"]')
    ).toContainText("ラピ");
    await expect(page.locator("#mascot-speech-bubble")).toContainText("【ヒント");

    // Finish via Give Up and toggle JP -> EN in finished state
    await page.locator("#giveup-btn").click();
    await page.locator('#giveup-dialog button[value="confirm"]').click();
    await expect(page.locator("#mascot-speech-bubble")).toContainText("1体正解");
    await page.locator("#lang-toggle-btn").click();
    await expect(page.locator("#mascot-speech-bubble")).toContainText("1 out of 129");

    await assertNoAuditFailures(page, audit);
  });

  test("achieves cheat-free 100% completion in Normal mode (129/129) with active fireworks and share output", async ({
    page,
    context,
  }) => {
    const audit = attachAuditListeners(page);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    await startDifficultyAndWaitForPlaying(page, "normal");

    const input = page.locator("#answer-input");
    for (const char of BASE_NIKKES) {
      await input.fill(char.nameEn);
      await input.press("Enter");
    }

    await expect(page.locator("#hud-score")).toHaveText("129 / 129");
    await expect(page.locator("#hud-progress")).toHaveText("100%");
    await expect(page.locator('article[data-state="solved"]')).toHaveCount(129);
    await expect(page.locator('article[data-state="missed"]')).toHaveCount(0);
    await expect(page.locator("#answer-input")).toBeDisabled();

    // Fireworks canvas active
    const fireworks = page.locator("#fireworks-canvas");
    await expect(fireworks).toHaveAttribute("data-active", "true");
    const fwBox = await fireworks.boundingBox();
    expect(fwBox).not.toBeNull();
    expect(fwBox!.width).toBeGreaterThan(0);
    expect(fwBox!.height).toBeGreaterThan(0);

    // Clear dialogue & Share / Copy output
    await expect(page.locator("#mascot-speech-bubble")).toContainText("129");
    const shareHref = await page.locator("#share-x-link").getAttribute("href");
    expect(shareHref).toContain("https://x.com/intent/tweet");
    expect(decodeURIComponent(shareHref ?? "")).toContain("129/129");

    await page.locator("#copy-result-btn").click();
    await expect(page.locator("#copy-result-btn")).toHaveAttribute(
      "data-copied",
      ""
    );
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("129/129");

    await assertNoAuditFailures(page, audit);
  });

  test("passes layout & overflow audit on Desktop (1280x800) and Mobile (375x812)", async ({
    page,
  }) => {
    const audit = attachAuditListeners(page);

    for (const viewport of [
      { width: 1280, height: 800 },
      { width: 375, height: 812 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      await assertLayoutHealth(page, viewport.width, [
        "#lang-toggle-btn",
        'label[for="diff-normal"]',
        'label[for="diff-hard"]',
        'label[for="diff-kyoshu"]',
        "#share-x-link",
        "#copy-result-btn",
        "#start-btn",
        "#hint-btn",
        "#giveup-btn",
        "#answer-input",
        "#submit-btn",
      ]);

      await startDifficultyAndWaitForPlaying(page, "normal");

      await assertLayoutHealth(page, viewport.width, [
        "#lang-toggle-btn",
        "#start-btn",
        "#hint-btn",
        "#giveup-btn",
        "#answer-input",
        "#submit-btn",
      ]);
    }

    await assertNoAuditFailures(page, audit);
  });
});
