# meitei-mayek

Visit [meiteilon.org](https://meiteilon.org) for more details about the project.

Open-source Unicode Meitei Mayek script and text libraries for Meiteilon (Manipuri).

The goal of this repository is to maintain consistent, zero-dependency language bindings across multiple ecosystems (JavaScript/TypeScript, Python, Java, and others) from a single set of language-agnostic JSON specs and shared golden test vectors. Currently, the **JavaScript / TypeScript (`npm`)** package is implemented, with Python and Java bindings planned next.

## Language Bindings

| Language / Runtime | Directory | Package | Status |
| :--- | :--- | :--- | :--- |
| JavaScript / TypeScript (Node & Browser) | [`packages/js`](./packages/js) | `@meiteilon/meitei-mayek` | Available ([JS README](./packages/js/README.md)) |
| Python | `packages/python` | `meitei-mayek` | Planned |
| Java | `packages/java` | `org.meiteilon:meitei-mayek` | Planned |

## Repository Layout

```text
.
├── spec/
│   ├── transliteration/
│   │   └── latin-to-mtei.json     # Canonical Latin -> Meitei Mayek rules (phonemes, digits, apun mayek)
│   └── vectors/
│       └── transliteration.json   # Shared golden test cases run by every language binding
├── packages/
│   └── js/                        # TypeScript / JavaScript package (@meiteilon/meitei-mayek)
└── .github/workflows/
    └── js.yml                     # Path-filtered CI for spec/ and packages/js/
```

## How the Shared Spec Works

1. Mapping tables, character rules, and phoneme definitions live in `spec/` as plain JSON files.
2. Golden input/output test cases live in `spec/vectors/`.
3. Each language binding under `packages/` embeds or loads the rules from `spec/` and validates its implementation against the same `spec/vectors/` files in CI.

This keeps transliteration and future text utilities (Unicode normalization, script detection, and tokenization) behaving identically across JavaScript, Python, and Java.

## Getting Started (JS / TS)

See [`packages/js/README.md`](./packages/js/README.md) for installation, API docs, browser and React examples, and local development commands.

Quick local test from the repo root:

```bash
cd packages/js
npm install
npm test
```

## Contributing

Issues, bug reports, linguistic edge cases, and ports to additional languages (such as Python or Java) are welcome. When adding or changing transliteration rules, update `spec/transliteration/latin-to-mtei.json` and add matching test cases to `spec/vectors/transliteration.json`.

## Origin & Links

- GitHub repository: [github.com/meiteilon/meitei-mayek](https://github.com/meiteilon/meitei-mayek)
- Original implementation: [github.com/abhisanoujam/meitei_mayek](https://github.com/abhisanoujam/meitei_mayek) ([original web demo](https://abhisanoujam.github.io/meitei_mayek/))

## License

Apache License 2.0 (see [LICENSE](./LICENSE)).
