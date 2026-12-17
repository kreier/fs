import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPTURES_DIR = path.join(ROOT, "content", "scriptures");
const I18N_DIR = path.join(ROOT, "content", "i18n");
const BUNDLE_FILE = path.join(ROOT, "public", "data", "bundle.json");

const LANGS = ["en", "de", "vi"];

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function validate() {
  const files = (await readdir(SCRIPTURES_DIR))
    .filter((f) => f.endsWith(".json"))
    .sort();
  assert(files.length >= 1, "No scripture files found in content/scriptures/");

  const seenIds = new Set();
  const seenOrders = new Set();
  const scriptures = [];

  for (const file of files) {
    const data = JSON.parse(
      await readFile(path.join(SCRIPTURES_DIR, file), "utf8")
    );
    assert(
      typeof data.id === "string" && /^[0-9]{2}-[a-z0-9-]+$/.test(data.id),
      `${file}: invalid id "${data.id}"`
    );
    assert(!seenIds.has(data.id), `${file}: duplicate id "${data.id}"`);
    seenIds.add(data.id);

    assert(
      Number.isInteger(data.order) && data.order >= 1,
      `${file}: invalid order`
    );
    assert(!seenOrders.has(data.order), `${file}: duplicate order ${data.order}`);
    seenOrders.add(data.order);

    assert(data.translations, `${file}: missing translations`);
    for (const lang of LANGS) {
      const loc = data.translations[lang];
      assert(loc, `${file}: missing translation "${lang}"`);
      assert(
        typeof loc.reference === "string" && loc.reference.trim().length >= 3,
        `${file} [${lang}]: missing reference`
      );
      assert(
        typeof loc.title === "string" && loc.title.trim().length >= 3,
        `${file} [${lang}]: missing title`
      );
      assert(
        typeof loc.scriptureText === "string" &&
          loc.scriptureText.trim().length >= 10,
        `${file} [${lang}]: missing scriptureText`
      );
      assert(
        Array.isArray(loc.comments) &&
          loc.comments.length >= 2 &&
          loc.comments.length <= 4,
        `${file} [${lang}]: expected 2-4 comments`
      );
      assert(
        Array.isArray(loc.questions) && loc.questions.length === 3,
        `${file} [${lang}]: must have exactly 3 questions`
      );
      for (const q of loc.questions) {
        assert(
          typeof q === "string" && q.trim().length >= 10,
          `${file} [${lang}]: question too short`
        );
      }

      // NWT terminology guardrails
      if (lang === "en") {
        assert(
          !/\bLORD\b/.test(loc.scriptureText),
          `${file} [en]: found all-caps "LORD"; use NWT "Jehovah"`
        );
      }
      if (lang === "de") {
        assert(
          !/\bHERR\b/.test(loc.scriptureText),
          `${file} [de]: found all-caps "HERR"; use NWÜ "Jehova"`
        );
      }
    }

    scriptures.push(data);
  }

  // Validate i18n key parity
  const i18n = {};
  for (const lang of LANGS) {
    i18n[lang] = JSON.parse(
      await readFile(path.join(I18N_DIR, `${lang}.json`), "utf8")
    );
  }
  const baseKeys = Object.keys(i18n.en).sort();
  for (const lang of ["de", "vi"]) {
    const keys = Object.keys(i18n[lang]).sort();
    assert(
      JSON.stringify(keys) === JSON.stringify(baseKeys),
      `i18n/${lang}.json keys do not match i18n/en.json`
    );
  }

  // Validate synced bundle.json
  const bundle = JSON.parse(await readFile(BUNDLE_FILE, "utf8"));
  scriptures.sort((a, b) => a.order - b.order);
  const expectedVersion = createHash("sha256")
    .update(JSON.stringify({ scriptures, i18n }))
    .digest("hex")
    .slice(0, 12);
  assert(
    bundle.version === expectedVersion,
    `public/data/bundle.json is out of sync (run "npm run build")`
  );

  console.log(
    `Validated ${scriptures.length} scriptures across ${LANGS.join(", ")} (bundle v${bundle.version}).`
  );
}

validate().catch((err) => {
  console.error(`Validation failed: ${err.message}`);
  process.exit(1);
});
