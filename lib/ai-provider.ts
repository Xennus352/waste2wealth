import { buildRagContext } from "@/utils/data/waste-knowledge";

/**
 * W2W AI — fully online provider (Groq).
 *
 * Uses qwen/qwen3.8-27b: free tier, strong Burmese, and image input (vision).
 * RAG context from utils/data/waste-knowledge.ts grounds every answer in this
 * app's own waste/material knowledge.
 */

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = process.env.GROQ_AI_MODEL || "qwen/qwen3.8-27b";

export type AiRequest = {
  question: string;
  system?: string;
  language?: string;
  image?: string; // data:image/... base64
  onToken?: (text: string) => void;
};

export type AiResult = {
  text: string;
  provider: "groq";
  model: string;
};

function buildMessages(req: AiRequest) {
  const rag = buildRagContext(req.question);
  const system = [
    req.system || "",
    "You are W2W AI, a friendly recycling robot for Waste to Wealth.",
    "Answer in short, kid-friendly steps with emojis. Only recycling, reuse, upcycling and marketplace topics.",
    rag ? `REFERENCE INFORMATION (use when relevant, do not invent details):\n${rag}` : "",
    req.language || "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const userContent: Array<
    { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } }
  > = [{ type: "text", text: req.question }];

  if (req.image?.startsWith("data:image/")) {
    userContent.push({ type: "image_url", image_url: { url: req.image } });
  }
  return [
    { role: "system", content: system },
    { role: "user", content: userContent },
  ];
}

export async function generateAiAnswer(req: AiRequest): Promise<AiResult> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("Online AI is not configured (missing GROQ_API_KEY).");

  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: buildMessages(req),
      max_tokens: 700,
      temperature: 0.6,
      stream: true,
    }),
  });

  if (!response.ok || !response.body) {
    let detail = "";
    try {
      detail = (await response.text()).slice(0, 300);
    } catch {
      // ignore
    }
    throw new Error(`Online AI request failed (${response.status}). ${detail}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let full = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") continue;
      try {
        const chunk = JSON.parse(payload);
        const delta = chunk.choices?.[0]?.delta?.content;
        if (delta) {
          full += delta;
          req.onToken?.(delta);
        }
      } catch {
        // ignore malformed/keepalive chunks
      }
    }
  }

  if (!full.trim()) throw new Error("Online AI returned an empty answer.");
  return { text: full.trim(), provider: "groq", model: GROQ_MODEL };
}
