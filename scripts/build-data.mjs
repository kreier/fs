import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPTURES_DIR = path.join(ROOT, "content", "scriptures");
const I18N_DIR = path.join(ROOT, "content", "i18n");
const OUT_FILE = path.join(ROOT, "public", "data", "bundle.json");

async function loadJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

export async function buildBundle() {
  const scriptureFiles = (await readdir(SCRIPTURES_DIR))
    .filter((f) => f.endsWith(".json"))
    .sort();

  const scriptures = await Promise.all(
    scriptureFiles.map((f) => loadJson(path.join(SCRIPTURES_DIR, f)))
  );
  scriptures.sort((a, b) => a.order - b.order);

  const i18n = {};
  for (const lang of ["en", "de", "vi"]) {
    i18n[lang] = await loadJson(path.join(I18N_DIR, `${lang}.json`));
  }

  const corePayload = { scriptures, i18n };
  const version = createHash("sha256")
    .update(JSON.stringify(corePayload))
    .digest("hex")
    .slice(0, 12);

  let existing = null;
  try {
    existing = await loadJson(OUT_FILE);
  } catch {
    existing = null;
  }

  const generatedAt =
    existing && existing.version === version
      ? existing.generatedAt
      : new Date().toISOString();

  const bundle = {
    version,
    generatedAt,
    languages: ["en", "de", "vi"],
    ...corePayload,
  };

  await mkdir(path.dirname(OUT_FILE), { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(bundle, null, 2) + "\n", "utf8");
  return bundle;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const bundle = await buildBundle();
  console.log(
    `Built public/data/bundle.json (v${bundle.version}, ${bundle.scriptures.length} scriptures)`
  );
}
