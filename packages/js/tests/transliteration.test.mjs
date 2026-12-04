import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  MeiteiMayekTransliterator,
  transliterate,
} from "../dist/index.js";
import { LATIN_TO_MTEI_SPEC } from "../dist/generated/latin-to-mtei.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootSpecDir = path.resolve(__dirname, "../../../spec");

const vectors = JSON.parse(
  fs.readFileSync(
    path.join(rootSpecDir, "vectors/transliteration.json"),
    "utf8",
  ),
);

const canonicalSpec = JSON.parse(
  fs.readFileSync(
    path.join(rootSpecDir, "transliteration/latin-to-mtei.json"),
    "utf8",
  ),
);

test("generated JS spec matches canonical spec/transliteration/latin-to-mtei.json", () => {
  assert.deepEqual(LATIN_TO_MTEI_SPEC, canonicalSpec);
});

test("MeiteiMayekTransliterator passes all shared golden vectors", () => {
  const engine = new MeiteiMayekTransliterator();
  for (const { input, expected } of vectors.cases) {
    assert.equal(
      engine.transliterate(input),
      expected,
      `Failed for input "${input}"`,
    );
  }
});

test("transliterate() helper matches MeiteiMayekTransliterator", () => {
  assert.equal(transliterate(""), "");
  assert.equal(
    transliterate("eikhoigi"),
    "ꯑꯩꯈꯣꯏꯒꯤ",
  );
  assert.equal(
    transliterate("KWAKEITHEL"),
    "ꯀ꯭ꯋꯥꯀꯩꯊꯦꯜ",
  );
});
