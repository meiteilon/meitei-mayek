import {
  LATIN_TO_MTEI_SPEC,
  type PhonemeSpec,
  type TransliterationSpec,
} from "./generated/latin-to-mtei.js";

export type { PhonemeSpec, TransliterationSpec };

export interface TransliterateOptions {
  /** Convert ASCII digits 0-9 to Meitei Mayek numerals (꯰-꯹). Defaults to true. */
  convertDigits?: boolean;
  /** Convert sentence-ending periods (.) to Cheikhei (꯫). Defaults to true. */
  convertPeriod?: boolean;
}

function isAsciiAlpha(ch: string | undefined): boolean {
  return ch !== undefined && ch >= "a" && ch <= "z";
}

function isAsciiDigit(ch: string | undefined): boolean {
  return ch !== undefined && ch >= "0" && ch <= "9";
}

function shouldConvertPeriod(text: string, index: number): boolean {
  const prevChar = text[index - 1];
  const nextChar = text[index + 1];
  // Preserve ellipses (.. / ...) and dots followed by letters or digits (3.14, meiteilon.org).
  if (prevChar === "." || nextChar === ".") {
    return false;
  }
  if (isAsciiAlpha(nextChar) || isAsciiDigit(nextChar)) {
    return false;
  }
  return true;
}

class Phoneme {
  readonly phoneme: string;
  readonly isVowel: boolean;
  readonly asVowel: string;
  readonly asConsonant: string;
  readonly canBeLonsum: boolean;
  readonly asLonsum: string;
  readonly isNumeric: boolean;
  readonly isUnknown: boolean;

  constructor(
    phoneme: string,
    isVowel = false,
    asVowel = "",
    asConsonant = "",
    canBeLonsum = false,
    asLonsum = "",
    isNumeric = false,
    forceUnknown = false,
  ) {
    this.phoneme = phoneme;
    this.isVowel = isVowel;
    this.asVowel = asVowel;
    this.asConsonant = asConsonant;
    this.canBeLonsum = canBeLonsum;
    this.asLonsum = asLonsum;
    this.isNumeric = isNumeric;

    if (forceUnknown || phoneme.length <= 0) {
      this.isUnknown = true;
    } else {
      const first = phoneme[0];
      this.isUnknown = !(isAsciiAlpha(first) || isAsciiDigit(first));
    }
  }
}

class Mapper {
  private readonly phonemes = new Map<string, Phoneme>();
  private readonly apunMayekPhonemes = new Set<string>();
  private readonly anapBeforeVowels: Set<string>;

  constructor(spec: TransliterationSpec) {
    for (const entry of spec.phonemes) {
      this.phonemes.set(
        entry.phoneme,
        new Phoneme(
          entry.phoneme,
          entry.isVowel,
          entry.asVowel,
          entry.asConsonant,
          entry.canBeLonsum,
          entry.asLonsum,
        ),
      );
    }

    for (const [latinDigit, mayekDigit] of Object.entries(spec.numbers)) {
      this.phonemes.set(
        latinDigit,
        new Phoneme(latinDigit, false, "", mayekDigit, false, "", true),
      );
    }

    for (const [first, second] of spec.apunMayekRules) {
      this.apunMayekPhonemes.add(`${first}-${second}`);
    }

    this.anapBeforeVowels = new Set(spec.anapBeforeVowels);
  }

  mapToPhonemeOrNull(curr: string, next = ""): Phoneme | null {
    return this.phonemes.get(curr + next) ?? null;
  }

  isApunMayekPhonemesCombo(one: Phoneme, two: Phoneme): boolean {
    return this.apunMayekPhonemes.has(`${one.phoneme}-${two.phoneme}`);
  }

  triggersAnapBeforeVowel(next: Phoneme): boolean {
    return this.anapBeforeVowels.has(next.phoneme);
  }
}

const enum CVCState {
  NONE = 0,
  CONSONANT = 1,
  VOWEL = 2,
  NUNG = 3,
}

const enum OutputMode {
  VOWEL = 0,
  CONSONANT = 1,
  LONSUM = 2,
}

class PhonemeOutput {
  readonly phoneme: Phoneme;
  outputMode: OutputMode;

  constructor(phoneme: Phoneme, outputMode: OutputMode) {
    this.phoneme = phoneme;
    this.outputMode = outputMode;
  }

  getOutput(): string {
    switch (this.outputMode) {
      case OutputMode.VOWEL:
        return this.phoneme.asVowel;
      case OutputMode.CONSONANT:
        return this.phoneme.asConsonant;
      case OutputMode.LONSUM:
        return this.phoneme.asLonsum;
      default:
        return this.phoneme.asConsonant;
    }
  }
}

const PHI = new Phoneme("");

/**
 * Rule-based transliterator converting Manipuri (Meiteilon) text written in
 * Latin letters into standard Unicode Meitei Mayek.
 */
export class MeiteiMayekTransliterator {
  private readonly mapper: Mapper;
  private readonly anapPhoneme: Phoneme;
  private readonly apunMayekPhoneme: Phoneme;
  private readonly defaultOptions: Required<TransliterateOptions>;

  constructor(
    spec: TransliterationSpec = LATIN_TO_MTEI_SPEC,
    defaultOptions: TransliterateOptions = {},
  ) {
    this.mapper = new Mapper(spec);
    this.anapPhoneme = new Phoneme(spec.anap, false, "", spec.anap);
    this.apunMayekPhoneme = new Phoneme(
      spec.apunMayek,
      false,
      "",
      spec.apunMayek,
    );
    this.defaultOptions = {
      convertDigits: defaultOptions.convertDigits ?? true,
      convertPeriod: defaultOptions.convertPeriod ?? true,
    };
  }

  /**
   * Transliterate Latin text into Unicode Meitei Mayek.
   */
  transliterate(text: string, options?: TransliterateOptions): string {
    const convertDigits =
      options?.convertDigits ?? this.defaultOptions.convertDigits;
    const convertPeriod =
      options?.convertPeriod ?? this.defaultOptions.convertPeriod;

    let prev = PHI;
    const phonemes: Phoneme[] = [];
    const normalized = (text || "").toLowerCase();

    for (let i = 0; i < normalized.length; i++) {
      const next = normalized[i];

      if (next === ".") {
        if (convertPeriod && shouldConvertPeriod(normalized, i)) {
          const periodPhoneme =
            this.mapper.mapToPhonemeOrNull(".") ??
            new Phoneme(".", false, "", ".", false, "", false, true);
          phonemes.push(periodPhoneme);
          prev = periodPhoneme;
        } else {
          const passthrough = new Phoneme(
            next,
            false,
            "",
            next,
            false,
            "",
            false,
            true,
          );
          phonemes.push(passthrough);
          prev = passthrough;
        }
        continue;
      }

      if (isAsciiDigit(next)) {
        const digitPhoneme = convertDigits
          ? (this.mapper.mapToPhonemeOrNull(next) ??
            new Phoneme(next, false, "", next, false, "", false, true))
          : new Phoneme(next, false, "", next, false, "", false, true);
        phonemes.push(digitPhoneme);
        prev = digitPhoneme;
        continue;
      }

      if (!isAsciiAlpha(next)) {
        const passthrough = new Phoneme(
          next,
          false,
          "",
          next,
          false,
          "",
          false,
          true,
        );
        phonemes.push(passthrough);
        prev = passthrough;
        continue;
      }

      const combined = this.mapper.mapToPhonemeOrNull(prev.phoneme, next);
      if (combined === null) {
        const single =
          this.mapper.mapToPhonemeOrNull(next) ??
          new Phoneme(next, false, "", next, false, "", false, true);
        phonemes.push(single);
        prev = single;
      } else {
        phonemes.pop();
        phonemes.push(combined);
        prev = combined;
      }
    }

    return this.convertToMMCVC(phonemes);
  }

  private convertToMMCVC(phonemes: Phoneme[]): string {
    const output: PhonemeOutput[] = [];
    let state: CVCState = CVCState.NONE;
    let prev = new PhonemeOutput(PHI, OutputMode.CONSONANT);

    for (let i = 0; i < phonemes.length; i++) {
      const curr = phonemes[i];
      if (curr.isUnknown) {
        output.push(new PhonemeOutput(curr, OutputMode.CONSONANT));
        state = CVCState.NONE;
        prev = new PhonemeOutput(PHI, OutputMode.CONSONANT);
        continue;
      }

      if (curr.isNumeric) {
        const nextOutput = new PhonemeOutput(curr, OutputMode.CONSONANT);
        output.push(nextOutput);
        state = CVCState.NONE;
        prev = nextOutput;
        continue;
      }

      if (state === CVCState.NONE) {
        const nextOutput = new PhonemeOutput(curr, OutputMode.CONSONANT);
        output.push(nextOutput);
        state = curr.isVowel ? CVCState.VOWEL : CVCState.CONSONANT;
        prev = nextOutput;
      } else if (state === CVCState.NUNG) {
        if (curr.isVowel) {
          // A vowel after Nung flips ng back to full Mapum ꯉ and attaches the vowel sign.
          prev.outputMode = OutputMode.CONSONANT;
          const next = new PhonemeOutput(curr, OutputMode.VOWEL);
          output.push(next);
          state = CVCState.VOWEL;
          prev = next;
        } else {
          // Nung closes the previous syllable; the following consonant starts a new syllable.
          const next = new PhonemeOutput(curr, OutputMode.CONSONANT);
          output.push(next);
          state = CVCState.CONSONANT;
          prev = next;
        }
      } else if (state === CVCState.CONSONANT) {
        if (curr.isVowel) {
          const next = new PhonemeOutput(curr, OutputMode.VOWEL);
          output.push(next);
          state = CVCState.VOWEL;
          if (prev.outputMode === OutputMode.LONSUM) {
            prev.outputMode = OutputMode.CONSONANT;
          }
          prev = next;
        } else if (curr.phoneme === "ng") {
          const next = new PhonemeOutput(curr, OutputMode.VOWEL);
          output.push(next);
          state = CVCState.NUNG;
          prev = next;
        } else if (this.mapper.isApunMayekPhonemesCombo(prev.phoneme, curr)) {
          // Apun Iyek must join two full Mapum consonants, never a Lonsum final.
          if (prev.outputMode === OutputMode.LONSUM) {
            prev.outputMode = OutputMode.CONSONANT;
          }
          output.push(
            new PhonemeOutput(this.apunMayekPhoneme, OutputMode.CONSONANT),
          );
          const next = new PhonemeOutput(curr, OutputMode.CONSONANT);
          output.push(next);
          state = CVCState.CONSONANT;
          prev = next;
        } else {
          const next = new PhonemeOutput(
            curr,
            curr.canBeLonsum && prev.outputMode !== OutputMode.LONSUM
              ? OutputMode.LONSUM
              : OutputMode.CONSONANT,
          );
          output.push(next);
          state = CVCState.CONSONANT;
          prev = next;
        }
      } else {
        if (curr.isVowel) {
          // Post-consonant a before i/ee/o/u/oo (ai, ao, au diphthongs) takes Anap (ꯥ).
          if (
            prev.phoneme.phoneme === "a" &&
            prev.outputMode === OutputMode.VOWEL &&
            this.mapper.triggersAnapBeforeVowel(curr)
          ) {
            output.push(
              new PhonemeOutput(this.anapPhoneme, OutputMode.CONSONANT),
            );
          }
          const next = new PhonemeOutput(curr, OutputMode.CONSONANT);
          output.push(next);
          state = CVCState.CONSONANT;
          prev = next;
        } else if (curr.phoneme === "ng" && prev.phoneme.phoneme === "a") {
          // Syllable-final -ng after inherent short a uses Nung (ꯪ).
          const next = new PhonemeOutput(curr, OutputMode.VOWEL);
          output.push(next);
          state = CVCState.NUNG;
          prev = next;
        } else {
          const next = new PhonemeOutput(
            curr,
            curr.canBeLonsum ? OutputMode.LONSUM : OutputMode.CONSONANT,
          );
          output.push(next);
          state = CVCState.CONSONANT;
          prev = next;
        }
      }
    }

    return output.map((item) => item.getOutput()).join("");
  }
}

const defaultTransliterator = new MeiteiMayekTransliterator();

/**
 * Convenience helper to transliterate Latin text to Unicode Meitei Mayek
 * using the default rule table.
 */
export function transliterate(
  text: string,
  options?: TransliterateOptions,
): string {
  return defaultTransliterator.transliterate(text, options);
}
