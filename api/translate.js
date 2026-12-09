// GET /api/translate?line=<1-25>&language=<one of LANGUAGES>
//
// Sends one line of the poem to three models at once and answers with the
// three translations: { openai, anthropic, mistral }.
//
// The function only ever translates the poem's own lines into the listed
// languages, so it cannot be used as a free translator, and a full answer is
// cached at the edge for a day: at most 25 x 7 sets of calls a day reach the
// paid models, however many people visit.

import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { POEM_LINES, LANGUAGES } from "../public/poem.js";

const FAILED = "Translation failed";

const MODELS = {
  openai: process.env.OPENAI_MODEL || "gpt-4o",
  anthropic: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
  mistral: process.env.MISTRAL_MODEL || "mistral-large-latest",
};

const prompt = (language) =>
  `Translate the Arabic text to ${language}. Respond with ONLY the translation. ` +
  `If you cannot translate, respond with exactly "${FAILED}".`;

async function viaOpenAI(text, language) {
  const client = new OpenAI(); // OPENAI_API_KEY
  const response = await client.chat.completions.create({
    model: MODELS.openai,
    max_tokens: 150,
    messages: [
      { role: "system", content: prompt(language) },
      { role: "user", content: text },
    ],
  });
  return response.choices[0]?.message?.content;
}

async function viaAnthropic(text, language) {
  const client = new Anthropic(); // ANTHROPIC_API_KEY
  const response = await client.beta.messages.create({
    model: MODELS.anthropic,
    // Thinking is always on with this model and counts toward max_tokens.
    max_tokens: 4000,
    output_config: { effort: "low" },
    // If the model declines, the API reruns the request on a fallback model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: prompt(language),
    messages: [{ role: "user", content: text }],
  });
  if (response.stop_reason === "refusal") return FAILED;
  return response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");
}

async function viaMistral(text, language) {
  const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODELS.mistral,
      max_tokens: 150,
      messages: [
        { role: "system", content: prompt(language) },
        { role: "user", content: text },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Mistral answered ${response.status}`);
  const data = await response.json();
  return data.choices?.[0]?.message?.content;
}

const PROVIDERS = { openai: viaOpenAI, anthropic: viaAnthropic, mistral: viaMistral };

// Warm instances remember what they already translated.
const memory = new Map();

export async function translateLine(index, language) {
  const key = `${index}|${language}`;
  if (memory.has(key)) return memory.get(key);

  const names = Object.keys(PROVIDERS);
  const settled = await Promise.allSettled(
    names.map((name) => PROVIDERS[name](POEM_LINES[index], language)),
  );
  const result = {};
  let complete = true;
  settled.forEach((outcome, i) => {
    const text = outcome.status === "fulfilled" ? (outcome.value || "").trim() : "";
    if (outcome.status === "rejected") {
      console.error(`${names[i]}: ${outcome.reason?.message || outcome.reason}`);
    }
    if (!text || text === FAILED) complete = false;
    result[names[i]] = text || FAILED;
  });
  const answer = { result, complete };
  if (complete) memory.set(key, answer);
  return answer;
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "GET only" });
  }
  const line = Number(req.query.line);
  const language = String(req.query.language || "");
  if (!Number.isInteger(line) || line < 1 || line > POEM_LINES.length) {
    return res.status(400).json({ error: `line must be 1 to ${POEM_LINES.length}` });
  }
  if (!LANGUAGES.includes(language)) {
    return res.status(400).json({ error: `language must be one of: ${LANGUAGES.join(", ")}` });
  }

  const { result, complete } = await translateLine(line - 1, language);
  // Only a full answer is worth keeping; a failed one is asked again next time.
  res.setHeader(
    "Cache-Control",
    complete ? "public, s-maxage=86400, stale-while-revalidate=604800" : "no-store",
  );
  return res.status(200).json(result);
}
