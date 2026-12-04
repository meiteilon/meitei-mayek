# @meiteilon/meitei-mayek

Zero-dependency JavaScript and TypeScript library for working with the Unicode Meitei Mayek script (`U+ABC0-U+ABFF`) for Meiteilon (Manipuri).

Visit [meiteilon.org](https://meiteilon.org) for project background, Unicode references, and related open-source tools.

## Features

- **Rule-based Latin to Meitei Mayek transliteration**: Converts Manipuri text typed in Latin letters into standard Unicode Meitei Mayek.
- **Context-aware CVC handling**: Automatically handles dependent vowel signs (*Cheitap*), syllable-final consonants (*Lonsum Iyek*), conjuncts (*Apun Iyek*, `U+ABED`), and nasal *Nung* (`U+ABEA`).
- **Digits & punctuation**: Maps ASCII digits `0-9` to Meitei Mayek numerals (`꯰-꯹`) and `.` to *Cheikhei* (`꯫`), while preserving spaces and other punctuation.
- **Universal ESM + TypeScript**: Works in Node.js (`>= 18`) and modern browsers with full `.d.ts` type definitions and zero runtime dependencies.

## Installation

```bash
npm install @meiteilon/meitei-mayek
```

If you are developing directly from this repository before publishing to npm:

```bash
cd packages/js
npm install
npm run build
```

## Quick Start

### Function Helper

```ts
import { transliterate } from "@meiteilon/meitei-mayek";

console.log(transliterate("eikhoigi"));
// "ꯑꯩꯈꯣꯏꯒꯤ"

console.log(transliterate("sidi eisu meitei myek eeb heirni bu ."));
// "ꯁꯤꯗꯤ ꯑꯩꯁꯨ ꯃꯩꯇꯩ ꯃꯌꯦꯛ ꯏꯕ ꯍꯩꯔꯅꯤ ꯕꯨ ꯫"
```

### Class Instance & Subpath Import

You can also import directly from the `./transliterate` subpath or instantiate `MeiteiMayekTransliterator` (for example, if you want to pass a custom rule table):

```ts
import { MeiteiMayekTransliterator } from "@meiteilon/meitei-mayek/transliterate";

const engine = new MeiteiMayekTransliterator();
console.log(engine.transliterate("kwakeithel"));
// "ꯀ꯭ꯋꯥꯀꯩꯊꯦꯜ"
```

## Examples

### 1. Standard JavaScript (Node.js ESM)

```js
import { transliterate } from "@meiteilon/meitei-mayek";

const samples = [
  "khwaidagi",
  "angangba machuse 1adum phjei",
  "chatlge .",
];

for (const text of samples) {
  console.log(`${text} -> ${transliterate(text)}`);
}
```

### 2. Plain Web Page (Vanilla HTML + JS)

Include the Noto Sans Meetei Mayek font so Meitei Mayek glyphs render across operating systems, and wire up a live `<textarea>` input using an ES module script:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Meitei Mayek Transliterator</title>
  <link
    href="https://fonts.googleapis.com/css2?family=Noto+Sans+Meetei+Mayek&display=swap"
    rel="stylesheet"
  />
  <style>
    textarea {
      width: 100%;
      min-height: 100px;
      font-size: 1.1rem;
    }
    #output {
      font-family: "Noto Sans Meetei Mayek", sans-serif;
    }
  </style>
</head>
<body>
  <textarea id="input" placeholder="Type Meiteilon in Latin letters..."></textarea>
  <textarea id="output" lang="mni" readonly></textarea>

  <script type="module">
    // Load from a CDN ESM endpoint (once published) or from your local ./dist/index.js bundle
    import { transliterate } from "https://esm.sh/@meiteilon/meitei-mayek";

    const inputEl = document.getElementById("input");
    const outputEl = document.getElementById("output");

    inputEl.addEventListener("input", () => {
      outputEl.value = transliterate(inputEl.value);
    });
  </script>
</body>
</html>
```

### 3. React / Next.js Component

```tsx
"use client";

import { useState } from "react";
import { transliterate } from "@meiteilon/meitei-mayek";

export function TransliteratorBox() {
  const [input, setInput] = useState("eikhoigi meiteilon");
  const output = transliterate(input);

  return (
    <div>
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Type Manipuri in Latin letters..."
      />
      <p lang="mni">{output}</p>
    </div>
  );
}
```

## Sample Outputs

| Input (Latin) | Output (Meitei Mayek) | Notes |
| :--- | :--- | :--- |
| `eikhoigi` | `ꯑꯩꯈꯣꯏꯒꯤ` | Initial vowel, diphthongs, final `i` |
| `kwakeithel` | `ꯀ꯭ꯋꯥꯀꯩꯊꯦꯜ` | *Apun Mayek* (`kw`) and *Lonsum* (`l`) |
| `khwaidagi` | `ꯈ꯭ꯋꯥꯏꯗꯥꯒꯤ` | Digraph `kh` + *Apun Mayek* (`khw`) |
| `kanggi` | `ꯀꯥꯡꯒꯤ` | *Ngou Lonsum* (`ꯡ`) before `g` |
| `nng` | `ꯅꯪ` | Nasal *Nung* (`ꯪ`) |
| `chatlge .` | `ꯆꯥꯠꯂꯒꯦ ꯫` | Consecutive *Lonsum* handling and *Cheikhei* |
| `2026` | `꯲꯰꯲꯶` | Native *Cheising* digits |

## API Reference

### `transliterate(text: string): string`

Transliterates Latin text to Unicode Meitei Mayek using the default rule table. Case-insensitive; non-alphanumeric characters (other than `.`) are passed through as-is.

### `new MeiteiMayekTransliterator(spec?: TransliterationSpec)`

Creates a transliterator instance.

- `spec` (optional): Custom rule table matching `TransliterationSpec`. Defaults to the canonical table from `spec/transliteration/latin-to-mtei.json`.
- `.transliterate(text: string): string`: Converts the given Latin string into Unicode Meitei Mayek.

### Types

- `PhonemeSpec`
- `TransliterationSpec`

## Local Development & Testing

```bash
cd packages/js
npm install
npm run typecheck
npm test
```

Available scripts:

- `npm run sync-spec`: Syncs `../../spec/transliteration/latin-to-mtei.json` into `src/generated/latin-to-mtei.ts`.
- `npm run build`: Syncs the spec and compiles TypeScript to `dist/`.
- `npm run typecheck`: Syncs the spec and runs `tsc --noEmit`.
- `npm test`: Builds `dist/` and runs all shared golden vectors from `../../spec/vectors/transliteration.json` with Node's built-in test runner (`node --test`).

## Links

- GitHub repository: [github.com/meiteilon/meitei-mayek](https://github.com/meiteilon/meitei-mayek)
- Original implementation: [github.com/abhisanoujam/meitei_mayek](https://github.com/abhisanoujam/meitei_mayek) ([original web demo](https://abhisanoujam.github.io/meitei_mayek/))

## License

Apache License 2.0 (see [LICENSE](../../LICENSE)).
