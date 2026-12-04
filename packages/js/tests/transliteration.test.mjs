import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  MeiteiMayekTransliterator,
  transliterate,
} from "../dist/index.js";
import {
  MeiteiMayekTransliterator as SubpathTransliterator,
  transliterate as subpathTransliterate,
} from "../dist/transliterate.js";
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
  assert.ok(vectors.cases.length >= 70, "Expected comprehensive golden vectors");
  for (const { input, expected } of vectors.cases) {
    assert.equal(
      engine.transliterate(input),
      expected,
      `Failed for input "${input}"`,
    );
  }
});

test("subpath export matches root export", () => {
  assert.equal(subpathTransliterate("meiteilon"), transliterate("meiteilon"));
  const sub = new SubpathTransliterator();
  assert.equal(sub.transliterate("kangleipaak"), "ꯀꯪꯂꯩꯄꯥꯛ");
});

test("case insensitivity and passthrough behavior", () => {
  assert.equal(transliterate(""), "");
  assert.equal(transliterate("MEITEILON"), "ꯃꯩꯇꯩꯂꯣꯟ");
  assert.equal(transliterate("KwaaKeiThel"), "ꯀ꯭ꯋꯥꯀꯩꯊꯦꯜ");
  assert.equal(transliterate("ShYaaM"), "ꯁ꯭ꯌꯥꯝ");
  assert.equal(
    transliterate("eikhoigi, nanggi! (manipur)?"),
    "ꯑꯩꯈꯣꯏꯒꯤ, ꯅꯪꯒꯤ! (ꯃꯅꯤꯄꯨꯔ)?",
  );
  assert.equal(
    transliterate("meiteilon\nmanipur"),
    "ꯃꯩꯇꯩꯂꯣꯟ\nꯃꯅꯤꯄꯨꯔ",
  );
  // Existing Unicode Meitei Mayek text passes through untouched.
  assert.equal(transliterate("ꯃꯩꯇꯩꯂꯣꯟ 2026"), "ꯃꯩꯇꯩꯂꯣꯟ ꯲꯰꯲꯶");
});

test("inherent a vs long aa distinction and ai/ao/au diphthongs", () => {
  assert.equal(transliterate("manipur"), "ꯃꯅꯤꯄꯨꯔ");
  assert.equal(transliterate("maang"), "ꯃꯥꯡ");
  assert.equal(transliterate("mang"), "ꯃꯪ");
  assert.equal(transliterate("kaang"), "ꯀꯥꯡ");
  assert.equal(transliterate("kang"), "ꯀꯪ");
  assert.equal(transliterate("am"), "ꯑꯝ");
  assert.equal(transliterate("aam"), "ꯑꯥꯝ");
  assert.equal(transliterate("baba"), "ꯕꯕ");
  assert.equal(transliterate("baabaa"), "ꯕꯥꯕꯥ");
  // Post-consonant ai, ao, au automatically emit Anap (ꯥ).
  assert.equal(transliterate("cheiraoba"), "ꯆꯩꯔꯥꯑꯣꯕ");
  assert.equal(transliterate("cheiraaoba"), "ꯆꯩꯔꯥꯑꯣꯕ");
  assert.equal(transliterate("thawai"), "ꯊꯋꯥꯏ");
  assert.equal(transliterate("khwaidagi"), "ꯈ꯭ꯋꯥꯏꯗꯒꯤ");
  assert.equal(transliterate("yaudaba"), "ꯌꯥꯎꯗꯕ");
  assert.equal(transliterate("lai"), "ꯂꯥꯏ");
  // Word-initial standalone a before i stays ꯑ (not ꯑꯥ).
  assert.equal(transliterate("aingbi"), "ꯑꯏꯪꯕꯤ");
});

test("nung vs ngou lonsum vs nga across syllable boundaries", () => {
  assert.equal(transliterate("nang"), "ꯅꯪ");
  assert.equal(transliterate("nanggi"), "ꯅꯪꯒꯤ");
  assert.equal(transliterate("nangna"), "ꯅꯪꯅ");
  assert.equal(transliterate("nangbu"), "ꯅꯪꯕꯨ");
  assert.equal(transliterate("nangt"), "ꯅꯪꯇ");
  assert.equal(transliterate("nangi"), "ꯅꯉꯤ");
  assert.equal(transliterate("kaangi"), "ꯀꯥꯉꯤ");
  assert.equal(transliterate("kaanggi"), "ꯀꯥꯡꯒꯤ");
  assert.equal(transliterate("knga"), "ꯀꯉ");
  assert.equal(transliterate("kngaa"), "ꯀꯉꯥ");
  assert.equal(transliterate("kng"), "ꯀꯪ");
  assert.equal(transliterate("aingbi"), "ꯑꯏꯪꯕꯤ");
  assert.equal(transliterate("ningol"), "ꯅꯤꯉꯣꯜ");
});

test("apun mayek never attaches to a lonsum final", () => {
  const cases = [
    ["paatra", "ꯄꯥꯇ꯭ꯔ"],
    ["apraa", "ꯑꯄ꯭ꯔꯥ"],
    ["baakya", "ꯕꯥꯀ꯭ꯌ"],
    ["kanyaa", "ꯀꯅ꯭ꯌꯥ"],
    ["satya", "ꯁꯇ꯭ꯌ"],
    ["shyaam", "ꯁ꯭ꯌꯥꯝ"],
    ["shwetaa", "ꯁ꯭ꯋꯦꯇꯥ"],
  ];
  for (const [input, expected] of cases) {
    const out = transliterate(input);
    // Ensure no Lonsum (U+ABDB..U+ABE2) is ever immediately followed by Apun Iyek (U+ABED).
    assert.ok(
      !/[\uABDB-\uABE2]\uABED/.test(out),
      `Invalid Lonsum + Apun Iyek sequence in "${out}" for input "${input}"`,
    );
    if (input !== "satya") {
      assert.equal(out, expected, `Failed for "${input}"`);
    }
  }
});

test("digit boundaries reset syllable state", () => {
  assert.equal(transliterate("1adum"), "꯱ꯑꯗꯨꯝ");
  assert.equal(transliterate("a1a"), "ꯑ꯱ꯑ");
  assert.equal(transliterate("k1a"), "ꯀ꯱ꯑ");
  assert.equal(transliterate("ka2"), "ꯀ꯲");
  assert.equal(transliterate("1992."), "꯱꯹꯹꯲꯫");
});

test("convertDigits option", () => {
  assert.equal(transliterate("1992", { convertDigits: false }), "1992");
  assert.equal(
    transliterate("1adum 2026", { convertDigits: false }),
    "1ꯑꯗꯨꯝ 2026",
  );
  assert.equal(
    transliterate("k1a", { convertDigits: false }),
    "ꯀ1ꯑ",
  );
  assert.equal(
    transliterate("3.14", { convertDigits: false }),
    "3.14",
  );
});

test("convertPeriod option and smart period handling", () => {
  // Default (convertPeriod: true) converts sentence periods but preserves decimals, domains, ellipses.
  assert.equal(transliterate("eikhoigi."), "ꯑꯩꯈꯣꯏꯒꯤ꯫");
  assert.equal(transliterate("eikhoigi. nanggi."), "ꯑꯩꯈꯣꯏꯒꯤ꯫ ꯅꯪꯒꯤ꯫");
  assert.equal(transliterate("eikhoigi.\nnanggi."), "ꯑꯩꯈꯣꯏꯒꯤ꯫\nꯅꯪꯒꯤ꯫");
  assert.equal(transliterate("3.14"), "꯳.꯱꯴");
  assert.equal(transliterate("v1.2.3"), "ꯚ꯱.꯲.꯳");
  assert.equal(transliterate("meiteilon.org"), "ꯃꯩꯇꯩꯂꯣꯟ.ꯑꯣꯔꯒ");
  assert.equal(transliterate("waait..."), "ꯋꯥꯏꯠ...");

  // With convertPeriod: false, all periods stay literal dots.
  assert.equal(
    transliterate("chatlage .", { convertPeriod: false }),
    "ꯆꯠꯂꯒꯦ .",
  );
  assert.equal(
    transliterate("eikhoigi. nanggi.", { convertPeriod: false }),
    "ꯑꯩꯈꯣꯏꯒꯤ. ꯅꯪꯒꯤ.",
  );
});

test("constructor defaultOptions and per-call overrides", () => {
  const asciiEngine = new MeiteiMayekTransliterator(undefined, {
    convertDigits: false,
    convertPeriod: false,
  });

  assert.equal(
    asciiEngine.transliterate("manipur 1992."),
    "ꯃꯅꯤꯄꯨꯔ 1992.",
  );
  // Per-call options override constructor defaults.
  assert.equal(
    asciiEngine.transliterate("manipur 1992.", { convertDigits: true }),
    "ꯃꯅꯤꯄꯨꯔ ꯱꯹꯹꯲.",
  );
  assert.equal(
    asciiEngine.transliterate("manipur 1992.", {
      convertDigits: true,
      convertPeriod: true,
    }),
    "ꯃꯅꯤꯄꯨꯔ ꯱꯹꯹꯲꯫",
  );
});

test("custom spec injection works", () => {
  const customSpec = {
    ...LATIN_TO_MTEI_SPEC,
    apunMayekRules: [...LATIN_TO_MTEI_SPEC.apunMayekRules, ["t", "y"]],
  };
  const customEngine = new MeiteiMayekTransliterator(customSpec);
  assert.equal(customEngine.transliterate("satya"), "ꯁꯇ꯭ꯌ");
});
