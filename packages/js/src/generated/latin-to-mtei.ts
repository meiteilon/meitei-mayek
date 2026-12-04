// AUTO-GENERATED from spec/transliteration/latin-to-mtei.json.
// Do not edit directly; run `npm run sync-spec` after updating spec/.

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

export const LATIN_TO_MTEI_SPEC: TransliterationSpec = {
  "specVersion": "0.2.0",
  "description": "Rule-based Latin to Unicode Meitei Mayek transliteration tables (a = inherent vowel, aa = Anap).",
  "phonemes": [
    {
      "phoneme": "a",
      "isVowel": true,
      "asVowel": "",
      "asConsonant": "ꯑ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "aa",
      "isVowel": true,
      "asVowel": "ꯥ",
      "asConsonant": "ꯑꯥ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "b",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯕ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "bh",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯚ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "c",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯆ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "ch",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯆ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "chh",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯆ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "d",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯗ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "dh",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯙ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "e",
      "isVowel": true,
      "asVowel": "ꯦ",
      "asConsonant": "ꯑꯦ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "ee",
      "isVowel": true,
      "asVowel": "ꯤ",
      "asConsonant": "ꯏ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "ei",
      "isVowel": true,
      "asVowel": "ꯩ",
      "asConsonant": "ꯑꯩ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "f",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯐ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "g",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯒ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "gh",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯘ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "h",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯍ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "i",
      "isVowel": true,
      "asVowel": "ꯤ",
      "asConsonant": "ꯏ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "j",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯖ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "jh",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯓ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "k",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯀ",
      "canBeLonsum": true,
      "asLonsum": "ꯛ"
    },
    {
      "phoneme": "kh",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯈ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "l",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯂ",
      "canBeLonsum": true,
      "asLonsum": "ꯜ"
    },
    {
      "phoneme": "m",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯃ",
      "canBeLonsum": true,
      "asLonsum": "ꯝ"
    },
    {
      "phoneme": "n",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯅ",
      "canBeLonsum": true,
      "asLonsum": "ꯟ"
    },
    {
      "phoneme": "ng",
      "isVowel": false,
      "asVowel": "ꯪ",
      "asConsonant": "ꯉ",
      "canBeLonsum": true,
      "asLonsum": "ꯡ"
    },
    {
      "phoneme": "o",
      "isVowel": true,
      "asVowel": "ꯣ",
      "asConsonant": "ꯑꯣ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "oo",
      "isVowel": true,
      "asVowel": "ꯨ",
      "asConsonant": "ꯎ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "ou",
      "isVowel": true,
      "asVowel": "ꯧ",
      "asConsonant": "ꯑꯧ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "p",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯄ",
      "canBeLonsum": true,
      "asLonsum": "ꯞ"
    },
    {
      "phoneme": "ph",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯐ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "r",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯔ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "s",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯁ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "sh",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯁ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "t",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯇ",
      "canBeLonsum": true,
      "asLonsum": "ꯠ"
    },
    {
      "phoneme": "th",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯊ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "u",
      "isVowel": true,
      "asVowel": "ꯨ",
      "asConsonant": "ꯎ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "v",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯚ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "w",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯋ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "y",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯌ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "z",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯖ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": ".",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "꯫",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "q",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯀ꯭ꯋ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "qu",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯀ꯭ꯋ",
      "canBeLonsum": false,
      "asLonsum": ""
    },
    {
      "phoneme": "x",
      "isVowel": false,
      "asVowel": "",
      "asConsonant": "ꯀ꯭ꯁ",
      "canBeLonsum": false,
      "asLonsum": ""
    }
  ],
  "numbers": {
    "0": "꯰",
    "1": "꯱",
    "2": "꯲",
    "3": "꯳",
    "4": "꯴",
    "5": "꯵",
    "6": "꯶",
    "7": "꯷",
    "8": "꯸",
    "9": "꯹"
  },
  "anap": "ꯥ",
  "anapBeforeVowels": [
    "i",
    "ee",
    "o",
    "u",
    "oo"
  ],
  "apunMayek": "꯭",
  "apunMayekRules": [
    [
      "b",
      "r"
    ],
    [
      "dh",
      "r"
    ],
    [
      "dh",
      "y"
    ],
    [
      "f",
      "r"
    ],
    [
      "g",
      "r"
    ],
    [
      "g",
      "y"
    ],
    [
      "j",
      "r"
    ],
    [
      "j",
      "y"
    ],
    [
      "k",
      "w"
    ],
    [
      "k",
      "y"
    ],
    [
      "kh",
      "r"
    ],
    [
      "kh",
      "w"
    ],
    [
      "n",
      "y"
    ],
    [
      "p",
      "r"
    ],
    [
      "p",
      "y"
    ],
    [
      "ph",
      "r"
    ],
    [
      "s",
      "w"
    ],
    [
      "s",
      "y"
    ],
    [
      "sh",
      "w"
    ],
    [
      "sh",
      "y"
    ],
    [
      "t",
      "r"
    ],
    [
      "th",
      "r"
    ],
    [
      "v",
      "y"
    ]
  ]
};
