# Tawafu fil Manfa

An interactive piece by Halim Madi on the instability of meaning in translation,
based on طواف في المنفى (Perambulation in Exile) by سركون بولص (Sargon Boulus).

The poem's 25 Arabic lines sit on the right. Drag a line to the left (on a phone,
tap it) and three models translate it at once into the language picked in the
header: OpenAI, Anthropic and Mistral, side by side. Changing the language
clears the panel. First published in re·mediate, Issue 4 (December 2025).

## How it is built

No framework and no build step: the page is three static files and the
translations come from one serverless function. The page lives in `public/`.

| File | What it is |
| --- | --- |
| `public/index.html`, `style.css`, `app.js` | The page: two panels, drag and drop, the About dialog |
| `public/poem.js` | The 25 lines and the 7 languages, shared by the page and the function |
| `api/translate.js` | `GET /api/translate?line=3&language=French`, answers `{ openai, anthropic, mistral }` |
| `scripts/dev.mjs` | Local server |
| `scripts/check.mjs` | Checks the poem and the function's guards, calls no model |

The function translates only the poem's own lines into the listed languages, so
it cannot be used as a free translator. A full answer is cached at the edge for
a day, so at most 25 x 7 sets of calls a day reach the paid models. If a model
fails, its box says "Translation failed" and the answer is not cached.

## Run it

```bash
npm install
npm run dev -- --mock   # no keys: each box names the model that would answer
npm run dev             # real models, keys read from .env (copy .env.example)
npm run check
```

## Host it

Import the repository in Vercel (framework preset: Other, no build command) and
set three environment variables: `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`,
`MISTRAL_API_KEY`. The models can be changed without touching the code with
`OPENAI_MODEL`, `ANTHROPIC_MODEL` and `MISTRAL_MODEL` (defaults in
`.env.example`).

## History

Version 1 was built on Replit in July 2025 (Express, React, Tailwind) and went
offline with its Replit deployment. It is kept in this repository's history,
before the commit that introduced this version.
