// Dev check: run the exact system prompt from index.html against a Pollinations model,
// extract the game HTML, and sanity-check it.
import fs from "node:fs";

const K = process.env.PK;
const MODEL = process.argv[2] || "deepseek/deepseek-v4.1-flash-1017";
const IDEA = process.argv[3] || "a neon breakout where the paddle is a sleepy cat";

const app = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const block = app.match(/const SYSTEM = (\[[\s\S]*?\]\.join\(" "\);)/);
if (!block) throw new Error("SYSTEM prompt not found in index.html");
const SYSTEM = new Function("return " + block[1].replace(/;$/, ""))();

const res = await fetch("https://gen.pollinations.ai/v1/chat/completions", {
  method: "POST",
  headers: { "content-type": "application/json", authorization: "Bearer " + K },
  body: JSON.stringify({
    model: MODEL,
    temperature: 0.85,
    max_tokens: Number(process.env.MAXTOK || 12000),
    ...(process.env.REASONING ? { reasoning_effort: process.env.REASONING } : {}),
    messages: [
      { role: "system", content: SYSTEM },
      { role: "user", content: "Game idea: " + IDEA + "\n\nBuild this game now. Output only the HTML document." },
    ],
  }),
});

const json = await res.json();
const raw = json?.choices?.[0]?.message?.content || "";
const usage = json?.usage || {};
console.log("model:", MODEL, "| status:", res.status, "| out tokens:", usage.completion_tokens, "| chars:", raw.length);

let s = raw.trim();
const fence = s.match(/```(?:html)?\s*([\s\S]*?)```/i);
if (fence && /<html[\s>]/i.test(fence[1])) s = fence[1].trim();
const start = Math.max(s.toLowerCase().indexOf("<!doctype"), s.toLowerCase().indexOf("<html"));
if (start > 0) s = s.slice(start);
const end = s.toLowerCase().lastIndexOf("</html>");
if (end >= 0) s = s.slice(0, end + 7);

const checks = {
  doctype: /^<!doctype html>/i.test(s),
  hasBody: /<body[\s>]/i.test(s),
  closesHtml: /<\/html>\s*$/i.test(s),
  hasScript: /<script/i.test(s),
  hasCanvasOrDom: /<canvas|createElement/i.test(s),
  externalSrc: /<(script|link|img|video|audio|iframe)[^>]+(src|href)\s*=\s*["']https?:/i.test(s),
  networkCall: /\b(fetch|XMLHttpRequest|WebSocket)\s*\(/.test(s),
  storage: /localStorage|sessionStorage|document\.cookie/.test(s),
  bytes: s.length,
};

const scripts = [...s.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
fs.mkdirSync("/tmp/dream-test", { recursive: true });
fs.writeFileSync("/tmp/dream-test/game.html", s);
scripts.forEach((code, i) => fs.writeFileSync(`/tmp/dream-test/game-script-${i}.js`, code));
console.log("checks:", JSON.stringify(checks));
console.log("wrote /tmp/dream-test/game.html (" + scripts.length + " inline script(s))");
