// Local server: the static page plus /api/translate, the way Vercel serves them.
//
//   npm run dev            real models, keys read from .env
//   npm run dev -- --mock  no keys needed, the three boxes say which model would answer
//
// PORT changes the port (default 3000).

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const mock = process.argv.includes("--mock");
const port = Number(process.env.PORT) || 3000;

const envFile = join(root, ".env");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match && match[2] && !(match[1] in process.env)) process.env[match[1]] = match[2];
  }
}

const { POEM_LINES, LANGUAGES } = await import("../public/poem.js");
const handler = mock ? null : (await import("../api/translate.js")).default;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};
const PUBLIC = new Set(["/index.html", "/style.css", "/app.js", "/poem.js"]);

function mocked(query) {
  const line = Number(query.line);
  if (!POEM_LINES[line - 1] || !LANGUAGES.includes(query.language)) return null;
  const say = (model) => `[${model}, line ${line}, ${query.language}]`;
  return { openai: say("openai"), anthropic: say("anthropic"), mistral: say("mistral") };
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/translate") {
    const query = Object.fromEntries(url.searchParams);
    res.status = (code) => ((res.statusCode = code), res);
    res.json = (body) => {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify(body));
    };
    if (mock) {
      const body = mocked(query);
      return body ? res.status(200).json(body) : res.status(400).json({ error: "bad line or language" });
    }
    req.query = query;
    try {
      return await handler(req, res);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "translate failed" });
    }
  }
  const path = normalize(url.pathname === "/" ? "/index.html" : url.pathname);
  if (!PUBLIC.has(path)) {
    res.statusCode = 404;
    return res.end("Not found");
  }
  res.setHeader("Content-Type", TYPES[extname(path)]);
  res.end(await readFile(join(root, "public", path)));
}).listen(port, () => {
  console.log(`Tawafu fil Manfa on http://localhost:${port}${mock ? " (mock translations)" : ""}`);
});
