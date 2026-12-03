import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { EASTER_EGGS } from "../src/data/easterEggs.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

function normalizeAnswer(str) {
  return str
    .trim()
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・:：.\-'"()（）!！?？/／,，]+/g, "");
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Verification failed: ${message}`);
  }
}

function countBy(items, keyFn) {
  const counts = {};
  for (const item of items) {
    const k = keyFn(item);
    counts[k] = (counts[k] || 0) + 1;
  }
  return counts;
}

function assertCountsEqual(actual, expected, label) {
  const actualKeys = Object.keys(actual).sort();
  const expectedKeys = Object.keys(expected).sort();
  assert(
    JSON.stringify(actualKeys) === JSON.stringify(expectedKeys),
    `${label} keys mismatch: got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`
  );
  for (const key of expectedKeys) {
    assert(
      actual[key] === expected[key],
      `${label}[${key}] mismatch: got ${actual[key]}, expected ${expected[key]}`
    );
  }
}

function main() {
  const nikkesPath = path.join(ROOT_DIR, "src", "data", "nikkes.json");
  assert(fs.existsSync(nikkesPath), `Missing ${nikkesPath}`);

  const nikkes = JSON.parse(fs.readFileSync(nikkesPath, "utf8"));
  assert(Array.isArray(nikkes), "nikkes.json must be an array");
  assert(nikkes.length === 209, `Total characters must be 209, got ${nikkes.length}`);

  const ids = new Set();
  const wiki3Ids = new Set();
  const tokenOwner = new Map();

  const expectedManufacturerJp = {
    Elysion: "エリシオン",
    Missilis: "ミシリス",
    Tetra: "テトラ",
    Pilgrim: "ピルグリム",
    Abnormal: "アブノーマル",
  };
  const expectedClassJp = {
    Attacker: "火力型",
    Supporter: "支援型",
    Defender: "防御型",
  };
  const expectedElementJp = {
    Fire: "灼熱",
    Water: "水冷",
    Iron: "鉄甲",
    Wind: "風圧",
    Electric: "電撃",
  };
  const validWeapons = new Set(["AR", "SMG", "SG", "SR", "RL", "MG"]);
  const validBurstsJp = new Set([
    "I",
    "II",
    "III",
    "I/III",
    "I/II/III (ALL)",
    "I (再突入)",
  ]);
  const validBurstsEn = new Set([
    "I",
    "II",
    "III",
    "I/III",
    "I/II/III",
    "I (Re-enter)",
  ]);

  let foundProduct12 = false;
  let foundAnneMiracle = false;
  let foundQuiryUpcoming = false;

  for (const char of nikkes) {
    assert(typeof char.id === "string" && char.id.length > 0, `Invalid id: ${JSON.stringify(char)}`);
    assert(!ids.has(char.id), `Duplicate id: ${char.id}`);
    ids.add(char.id);

    assert(Number.isInteger(char.idWiki3) && char.idWiki3 > 0, `Invalid idWiki3 on ${char.id}`);
    assert(!wiki3Ids.has(char.idWiki3), `Duplicate idWiki3: ${char.idWiki3}`);
    wiki3Ids.add(char.idWiki3);

    assert(typeof char.nameJp === "string" && char.nameJp.length > 0, `Missing nameJp on ${char.id}`);
    assert(typeof char.nameEn === "string" && char.nameEn.length > 0, `Missing nameEn on ${char.id}`);
    assert(Array.isArray(char.aliases), `aliases must be array on ${char.id}`);

    if (char.idWiki3 === 71) {
      assert(
        char.nameJp === "プロダクト12",
        `idWiki3 === 71 must be "プロダクト12", got "${char.nameJp}"`
      );
      foundProduct12 = true;
    }

    if (char.idWiki3 === 1138) {
      assert(
        char.nameJp === "エヌ:ミラクルフェアリー" && char.pool === "alter",
        `idWiki3 === 1138 must be "エヌ:ミラクルフェアリー" with pool "alter"`
      );
      foundAnneMiracle = true;
    }

    if (char.implementationStatus === "upcoming_2026-12-10") {
      assert(
        char.nameJp === "キリ：ブラインドルドルフ" &&
          char.nameEn === "Quiry: Blind Rudolph" &&
          char.releaseDate === "2026-12-10",
        `Upcoming character mismatch: ${JSON.stringify(char)}`
      );
      foundQuiryUpcoming = true;
    }

    assert(
      expectedManufacturerJp[char.manufacturerEn] === char.manufacturerJp,
      `Manufacturer JP/EN mismatch on ${char.id}`
    );
    assert(
      expectedClassJp[char.classEn] === char.classJp,
      `Class JP/EN mismatch on ${char.id}`
    );
    assert(
      expectedElementJp[char.elementEn] === char.elementJp,
      `Element JP/EN mismatch on ${char.id}`
    );
    assert(validWeapons.has(char.weapon), `Invalid weapon "${char.weapon}" on ${char.id}`);
    assert(validBurstsJp.has(char.burstJp), `Invalid burstJp "${char.burstJp}" on ${char.id}`);
    assert(validBurstsEn.has(char.burstEn), `Invalid burstEn "${char.burstEn}" on ${char.id}`);
    assert(typeof char.squadJp === "string" && char.squadJp.length > 0, `Missing squadJp on ${char.id}`);
    assert(typeof char.squadEn === "string" && char.squadEn.length > 0, `Missing squadEn on ${char.id}`);
    assert(typeof char.isOverspec === "boolean", `isOverspec must be boolean on ${char.id}`);
    assert(
      char.releaseDate === null || /^\d{4}-\d{2}-\d{2}$/.test(char.releaseDate),
      `Invalid releaseDate "${char.releaseDate}" on ${char.id}`
    );
    assert(
      Array.isArray(char.sourceUrls) &&
        char.sourceUrls.length > 0 &&
        char.sourceUrls.every((u) => typeof u === "string" && u.startsWith("https://")),
      `Invalid sourceUrls on ${char.id}`
    );
    assert(
      char.quoteJp === null ||
        (typeof char.quoteJp === "string" &&
          char.quoteJp.trim().length > 0 &&
          !/[<>{}|[\]]|&[a-z]+;|https?:/.test(char.quoteJp)),
      `Invalid quoteJp on ${char.id}: ${JSON.stringify(char.quoteJp)}`
    );
    assert(
      char.quoteEn === null ||
        (typeof char.quoteEn === "string" &&
          char.quoteEn.trim().length > 0 &&
          !/[<>{}|[\]]|&[a-z]+;|https?:/.test(char.quoteEn)),
      `Invalid quoteEn on ${char.id}: ${JSON.stringify(char.quoteEn)}`
    );
    assert(
      Array.isArray(char.quoteSourceUrls) &&
        char.quoteSourceUrls.every((u) => typeof u === "string" && u.startsWith("https://")),
      `Invalid quoteSourceUrls on ${char.id}`
    );
    if (char.quoteJp !== null || char.quoteEn !== null) {
      assert(
        char.quoteSourceUrls.length > 0,
        `Missing quoteSourceUrls when quote is present on ${char.id}`
      );
    }

    const tokens = [char.nameJp, char.nameEn, ...char.aliases];
    for (const rawToken of tokens) {
      const norm = normalizeAnswer(rawToken);
      assert(norm.length > 0, `Empty normalized token on ${char.id}`);
      const existing = tokenOwner.get(norm);
      assert(
        !existing || existing === char.id,
        `Normalization collision on "${norm}" ("${rawToken}") between ${existing} and ${char.id}`
      );
      tokenOwner.set(norm, char.id);
    }
  }

  assert(foundProduct12, "idWiki3 === 71 (プロダクト12) missing");
  assert(foundAnneMiracle, "idWiki3 === 1138 (エヌ:ミラクルフェアリー) missing");
  assert(foundQuiryUpcoming, "Upcoming 2026-12-10 character (Quiry: Blind Rudolph) missing");

  // Aggregate invariants from SPEC §3.1, §3.2, §8
  assertCountsEqual(
    countBy(nikkes, (c) => c.implementationStatus),
    { implemented: 208, "upcoming_2026-12-10": 1 },
    "implementationStatus"
  );
  assertCountsEqual(
    countBy(nikkes, (c) => c.pool),
    { base: 129, alter: 52, collab: 28 },
    "pool"
  );
  assertCountsEqual(
    countBy(nikkes, (c) => c.rarity),
    { SSR: 180, SR: 20, R: 9 },
    "rarity"
  );
  assertCountsEqual(
    countBy(nikkes, (c) => c.manufacturerEn),
    { Tetra: 60, Elysion: 52, Missilis: 43, Abnormal: 28, Pilgrim: 26 },
    "manufacturerEn"
  );
  const overspecChars = nikkes.filter((c) => c.isOverspec);
  assert(
    overspecChars.length === 4,
    `isOverspec count must be 4, got ${overspecChars.length}`
  );
  assertCountsEqual(
    countBy(nikkes, (c) => c.classEn),
    { Attacker: 92, Supporter: 78, Defender: 39 },
    "classEn"
  );
  assertCountsEqual(
    countBy(nikkes, (c) => c.weapon),
    { RL: 44, SR: 41, AR: 37, SMG: 31, SG: 28, MG: 28 },
    "weapon"
  );
  assertCountsEqual(
    countBy(nikkes, (c) => c.elementEn),
    { Fire: 44, Water: 44, Iron: 41, Wind: 41, Electric: 39 },
    "elementEn"
  );

  // Easter eggs verification (§3.3)
  assert(Array.isArray(EASTER_EGGS) && EASTER_EGGS.length === 5, `EASTER_EGGS must have 5 entries, got ${EASTER_EGGS?.length}`);
  const expectedEggIds = ["marian", "shifty", "syuen", "mecha_shifty", "mekami_shifty"];
  assert(
    JSON.stringify(EASTER_EGGS.map((e) => e.id)) === JSON.stringify(expectedEggIds),
    `Unexpected EASTER_EGGS ids: ${EASTER_EGGS.map((e) => e.id).join(", ")}`
  );

  const eggTokenOwner = new Map();
  for (const egg of EASTER_EGGS) {
    assert(typeof egg.messageJp === "string" && egg.messageJp.length > 0, `Empty messageJp on egg ${egg.id}`);
    assert(typeof egg.messageEn === "string" && egg.messageEn.length > 0, `Empty messageEn on egg ${egg.id}`);
    assert(egg.mood === "normal" || egg.mood === "wrong", `Invalid mood on egg ${egg.id}`);
    assert(
      Array.isArray(egg.sourceUrls) &&
        egg.sourceUrls.length > 0 &&
        egg.sourceUrls.every((u) => typeof u === "string" && u.startsWith("https://")),
      `Invalid sourceUrls on egg ${egg.id}`
    );
    assert(Array.isArray(egg.triggers) && egg.triggers.length >= 2, `Invalid triggers on egg ${egg.id}`);
    for (const trig of egg.triggers) {
      const norm = normalizeAnswer(trig);
      assert(norm.length > 0, `Empty normalized trigger on egg ${egg.id}`);
      assert(
        !tokenOwner.has(norm),
        `Easter egg trigger "${trig}" (${norm}) collides with character ${tokenOwner.get(norm)}`
      );
      const existingEgg = eggTokenOwner.get(norm);
      assert(
        !existingEgg || existingEgg === egg.id,
        `Easter egg collision on "${norm}" between ${existingEgg} and ${egg.id}`
      );
      eggTokenOwner.set(norm, egg.id);
    }
  }

  console.log(
    `verify-dataset OK: ${nikkes.length} Nikkes (129 base + 52 alter + 28 collab; 208 implemented + 1 upcoming_2026-12-10), ${tokenOwner.size} unique normalized character tokens, ${EASTER_EGGS.length} Easter eggs, 0 collisions.`
  );
}

main();
