import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const specPath = path.resolve(
  __dirname,
  "../../../spec/transliteration/latin-to-mtei.json",
);
const outPath = path.resolve(__dirname, "../src/generated/latin-to-mtei.ts");

const raw = fs.readFileSync(specPath, "utf8");
const parsed = JSON.parse(raw);

const banner = `// AUTO-GENERATED from spec/transliteration/latin-to-mtei.json.
// Do not edit directly; run \`npm run sync-spec\` after updating spec/.

export interface PhonemeSpec {
  readonly phoneme: string;
  readonly isVowel: boolean;
  readonly asVowel: string;
  readonly asConsonant: string;
  readonly canBeLonsum: boolean;
  readonly asLonsum: string;
}

export interface TransliterationSpec {
  readonly specVersion: string;
  readonly description: string;
  readonly phonemes: readonly PhonemeSpec[];
  readonly numbers: Readonly<Record<string, string>>;
  readonly anap: string;
  readonly anapBeforeVowels: readonly string[];
  readonly apunMayek: string;
  readonly apunMayekRules: readonly (readonly [string, string])[];
}

export const LATIN_TO_MTEI_SPEC: TransliterationSpec = ${JSON.stringify(parsed, null, 2)};
`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, banner, "utf8");
