import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("index.html and manifest use relative paths for dual hosting", async () => {
  const html = await readFile(path.join(ROOT, "public", "index.html"), "utf8");
  assert.doesNotMatch(html, /(href|src)="\/(?!\/)/);

  const manifest = JSON.parse(
    await readFile(path.join(ROOT, "public", "manifest.webmanifest"), "utf8")
  );
  assert.equal(manifest.start_url, "./");
  assert.equal(manifest.scope, "./");
});

test("bundle contains 10 starting scriptures with 3 questions each", async () => {
  const bundle = JSON.parse(
    await readFile(path.join(ROOT, "public", "data", "bundle.json"), "utf8")
  );
  assert.equal(bundle.scriptures.length, 10);
  for (const s of bundle.scriptures) {
    for (const lang of ["en", "de", "vi"]) {
      assert.equal(s.translations[lang].questions.length, 3);
    }
  }
});
