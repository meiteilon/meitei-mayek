import {
  LATIN_TO_MTEI_SPEC,
  type PhonemeSpec,
  type TransliterationSpec,
} from "./generated/latin-to-mtei.js";

export type { PhonemeSpec, TransliterationSpec };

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
  ) {
    this.phoneme = phoneme;
    this.isVowel = isVowel;
    this.asVowel = asVowel;
    this.asConsonant = asConsonant;
    this.canBeLonsum = canBeLonsum;
    this.asLonsum = asLonsum;
    this.isNumeric = isNumeric;

    if (phoneme.length <= 0) {
      this.isUnknown = true;
    } else {
      const next = phoneme[0];
      this.isUnknown = !(
        (next >= "a" && next <= "z") ||
        (next >= "0" && next <= "9")
      );
    }
  }
}

class Mapper {
  private readonly phonemes = new Map<string, Phoneme>();
  private readonly apunMayekPhonemes = new Set<string>();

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
  }

  mapToPhonemeOrNull(curr: string, next = ""): Phoneme | null {
    return this.phonemes.get(curr + next) ?? null;
  }

  isApunMayekPhonemesCombo(one: Phoneme, two: Phoneme): boolean {
    return this.apunMayekPhonemes.has(`${one.phoneme}-${two.phoneme}`);
  }
}

const enum CVCState {
  NONE = 0,
  CONSONANT = 1,
  VOWEL = 2,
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
  private readonly apunMayekPhoneme: Phoneme;

  constructor(spec: TransliterationSpec = LATIN_TO_MTEI_SPEC) {
    this.mapper = new Mapper(spec);
    this.apunMayekPhoneme = new Phoneme(
      spec.apunMayek,
      false,
      "",
      spec.apunMayek,
    );
  }

  /**
   * Transliterate Latin text into Unicode Meitei Mayek.
   */
  transliterate(text: string): string {
    let prev = PHI;
    const phonemes: Phoneme[] = [];
    const normalized = (text || "").toLowerCase();

    for (let i = 0; i < normalized.length; i++) {
      const next = normalized[i];
      if (
        !(
          (next >= "a" && next <= "z") ||
          (next >= "0" && next <= "9") ||
          next === "."
        )
      ) {
        const nextPhoneme = new Phoneme(next, false, "", next);
        phonemes.push(nextPhoneme);
        prev = nextPhoneme;
        continue;
      }

      const digraphPhoneme = this.mapper.mapToPhonemeOrNull(prev.phoneme, next);
      if (digraphPhoneme === null) {
        let nextPhoneme = this.mapper.mapToPhonemeOrNull(next);
        if (nextPhoneme === null) {
          nextPhoneme = new Phoneme(next, false, "", next);
        }
        phonemes.push(nextPhoneme);
        prev = nextPhoneme;
      } else {
        phonemes.pop();
        phonemes.push(digraphPhoneme);
        prev = digraphPhoneme;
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
        continue;
      }

      if (state === CVCState.NONE) {
        const nextOutput = new PhonemeOutput(curr, OutputMode.CONSONANT);
        output.push(nextOutput);
        state = curr.isNumeric
          ? CVCState.NONE
          : curr.isVowel
            ? CVCState.VOWEL
            : CVCState.CONSONANT;
        prev = nextOutput;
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
          state = CVCState.VOWEL;
          prev = next;
        } else {
          if (this.mapper.isApunMayekPhonemesCombo(prev.phoneme, curr)) {
            output.push(
              new PhonemeOutput(this.apunMayekPhoneme, OutputMode.CONSONANT),
            );
          }

          const next = new PhonemeOutput(
            curr,
            curr.canBeLonsum
              ? prev.outputMode !== OutputMode.LONSUM
                ? OutputMode.LONSUM
                : OutputMode.CONSONANT
              : OutputMode.CONSONANT,
          );
          output.push(next);
          state = CVCState.CONSONANT;
          prev = next;
        }
      } else {
        if (curr.isVowel) {
          const next = new PhonemeOutput(curr, OutputMode.CONSONANT);
          output.push(next);
          state = CVCState.CONSONANT;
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
export function transliterate(text: string): string {
  return defaultTransliterator.transliterate(text);
}
