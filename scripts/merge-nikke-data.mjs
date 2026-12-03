import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const jpPath = process.argv[2];
const enPath = process.argv[3];
if (!jpPath || !enPath) {
  console.error("Usage: node scripts/merge-nikke-data.mjs <jp-raw.json> <en-raw.json>");
  process.exit(1);
}
const outPath = path.join(ROOT_DIR, "src", "data", "nikkes.json");

const MANUFACTURER_JP_TO_EN = {
  エリシオン: "Elysion",
  ミシリス: "Missilis",
  テトラ: "Tetra",
  ピルグリム: "Pilgrim",
  アブノーマル: "Abnormal",
};

const CLASS_JP_TO_EN = {
  火力型: "Attacker",
  支援型: "Supporter",
  防御型: "Defender",
};

const ELEMENT_JP_TO_EN = {
  灼熱: "Fire",
  水冷: "Water",
  鉄甲: "Iron",
  風圧: "Wind",
  電撃: "Electric",
};

const BURST_JP_TO_EN = {
  I: "I",
  II: "II",
  III: "III",
  "I/III": "I/III",
  "I/II/III (ALL)": "I/II/III",
  "I (再突入)": "I (Re-enter)",
};

const MONTHS = {
  january: "01",
  february: "02",
  march: "03",
  april: "04",
  may: "05",
  june: "06",
  july: "07",
  august: "08",
  september: "09",
  october: "10",
  november: "11",
  december: "12",
};

function joinKey(str) {
  if (!str) return "";
  let s = str.replace(/\{\{hover\|([^|]+)\|[^}]+\}\}/g, "$1");
  if (s.includes("/")) {
    s = s.split("/")[0];
  }
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・:：.\-'"()（）!！?？/／,，]+/g, "");
}

function parseEnReleaseDate(raw) {
  if (!raw) return null;
  const match = raw.trim().match(/^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})$/);
  if (!match) {
    throw new Error(`Unrecognized EN release_date format: "${raw}"`);
  }
  const day = match[1].padStart(2, "0");
  const month = MONTHS[match[2].toLowerCase()];
  if (!month) {
    throw new Error(`Unrecognized month in release_date: "${raw}"`);
  }
  return `${match[3]}-${month}-${day}`;
}

function toSlug(nameEn) {
  return nameEn
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function main() {
  const jpRaw = JSON.parse(fs.readFileSync(jpPath, "utf8"));
  const enRaw = JSON.parse(fs.readFileSync(enPath, "utf8"));

  const enByJoinKey = new Map();
  for (const ec of enRaw.characters) {
    if (ec.playable_status !== "playable") continue;
    let nameJpForJoin = ec.name_jp;
    if (!nameJpForJoin && ec.name_en === "Bready: Santa Stollen") {
      nameJpForJoin = "ブレッディ：サンタシュトーレン";
    } else if (!nameJpForJoin && ec.name_en === "Quiry: Blind Rudolph") {
      nameJpForJoin = "キリ：ブラインドルドルフ";
    }
    const key = joinKey(nameJpForJoin);
    if (!key) {
      throw new Error(`Missing JP join key for EN entry: ${ec.name_en}`);
    }
    if (enByJoinKey.has(key)) {
      throw new Error(`Duplicate EN join key "${key}" for ${ec.name_en}`);
    }
    enByJoinKey.set(key, ec);
  }

  const usedIds = new Set();
  const merged = [];

  for (const jc of jpRaw.characters) {
    // Fix known raw scraper bug on id_wiki3 === 71 (CV column leaked into name_jp)
    const nameJp = jc.id_wiki3 === 71 ? "プロダクト12" : jc.name_jp;
    const key = joinKey(nameJp);
    const ec = enByJoinKey.get(key);
    if (!ec) {
      throw new Error(
        `No EN match found for JP id_wiki3=${jc.id_wiki3} (${nameJp}, key=${key})`
      );
    }
    enByJoinKey.delete(key);

    const manufacturerEn = MANUFACTURER_JP_TO_EN[jc.manufacturer];
    if (!manufacturerEn || manufacturerEn !== ec.manufacturer) {
      throw new Error(
        `Manufacturer mismatch for ${nameJp}: JP=${jc.manufacturer} EN=${ec.manufacturer}`
      );
    }

    const classEn = CLASS_JP_TO_EN[jc.class];
    if (!classEn || classEn !== ec.class) {
      throw new Error(
        `Class mismatch for ${nameJp}: JP=${jc.class} EN=${ec.class}`
      );
    }

    const elementEn = ELEMENT_JP_TO_EN[jc.element];
    if (!elementEn || elementEn !== ec.code) {
      throw new Error(
        `Element mismatch for ${nameJp}: JP=${jc.element} EN=${ec.code}`
      );
    }

    if (jc.weapon_type !== ec.weapon_abbr) {
      throw new Error(
        `Weapon mismatch for ${nameJp}: JP=${jc.weapon_type} EN=${ec.weapon_abbr}`
      );
    }

    if (jc.rarity !== ec.rarity) {
      throw new Error(
        `Rarity mismatch for ${nameJp}: JP=${jc.rarity} EN=${ec.rarity}`
      );
    }

    if (Boolean(jc.is_overspec) !== Boolean(ec.overspec)) {
      throw new Error(
        `Overspec mismatch for ${nameJp}: JP=${jc.is_overspec} EN=${ec.overspec}`
      );
    }

    const burstJp = jc.burst_stage;
    const burstEn = BURST_JP_TO_EN[burstJp];
    if (!burstEn) {
      throw new Error(`Unsupported burst_stage "${burstJp}" for ${nameJp}`);
    }

    const pool =
      manufacturerEn === "Abnormal"
        ? "collab"
        : nameJp.includes("：") || nameJp.includes(":")
          ? "alter"
          : "base";

    const releaseDate = jc.release_date
      ? jc.release_date
      : parseEnReleaseDate(ec.release_date);

    const aliasSet = new Set();
    if (Array.isArray(ec.aliases_en)) {
      for (const a of ec.aliases_en) {
        if (typeof a === "string" && a.trim()) {
          aliasSet.add(a.trim());
        }
      }
    }
    if (nameJp === "キロ") {
      aliasSet.add("キロ / タロース");
    }
    if (nameJp === "エヌ:ミラクルフェアリー") {
      aliasSet.add("エヌ：ミラクルフェアリー");
    }
    if (nameJp === "アヤナミレイ（仮称）") {
      aliasSet.add("アヤナミレイ(仮称)");
    }

    const sourceUrlSet = new Set();
    for (const url of [
      ...(Array.isArray(jc.source_urls) ? jc.source_urls : []),
      ...(Array.isArray(ec.source_urls) ? ec.source_urls : []),
      ...(jc.atwiki_url ? [jc.atwiki_url] : []),
    ]) {
      if (typeof url === "string" && url.startsWith("https://")) {
        sourceUrlSet.add(url);
      }
    }
    if (sourceUrlSet.size === 0) {
      throw new Error(`No https:// sourceUrls for ${nameJp}`);
    }

    const id = toSlug(ec.name_en);
    if (!id || usedIds.has(id)) {
      throw new Error(`Invalid or duplicate id "${id}" for ${ec.name_en}`);
    }
    usedIds.add(id);

    merged.push({
      id,
      idWiki3: jc.id_wiki3,
      nameJp,
      nameEn: ec.name_en,
      aliases: [...aliasSet],
      rarity: jc.rarity,
      manufacturerEn,
      manufacturerJp: jc.manufacturer,
      isOverspec: Boolean(jc.is_overspec),
      squadJp: jc.squad,
      squadEn: ec.squad,
      classJp: jc.class,
      classEn,
      weapon: jc.weapon_type,
      elementJp: jc.element,
      elementEn,
      burstJp,
      burstEn,
      pool,
      releaseDate,
      implementationStatus: jc.implementation_status,
      sourceUrls: [...sourceUrlSet],
    });
  }

  if (enByJoinKey.size > 0) {
    throw new Error(
      `Unmatched EN playable entries remaining: ${[...enByJoinKey.values()]
        .map((e) => e.name_en)
        .join(", ")}`
    );
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(merged, null, 2) + "\n", "utf8");
  console.log(`Successfully wrote ${merged.length} characters to ${outPath}`);
}

main();
