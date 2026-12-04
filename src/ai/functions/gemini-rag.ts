import { createServerFn } from "@tanstack/react-start";
import type { RagSearchResult } from "@/ai/rag/rag-engine";

interface ServerRagInput {
  query: string;
  retrieved: RagSearchResult[];
}

export const askServerGeminiWithRag = createServerFn({ method: "POST" })
  .inputValidator((data: ServerRagInput) => data)
  .handler(async ({ data }) => {
    const apiKey = process.env["GEMINI_API_KEY"]?.trim();
    if (!apiKey) {
      return {
        ok: false as const,
        reason: "GEMINI_API_KEY is not configured in server .env",
      };
    }

    const contextBlock = data.retrieved
      .map((r, i) => `[${i + 1}] (${r.doc.kind}) ${r.doc.title}: ${r.doc.text}`)
      .join("\n");

    const prompt = `You are the GreenLedger Mombasa Waste Intelligence AI Assistant.
Answer the user's question concisely and accurately using ONLY the retrieved context below.
You understand the entire GreenLedger Mombasa SaaS website, its 3-tier roles (SaaS Admin, Waste Collector Client, End-Business Customer), Mombasa districts, KES pricing, and live collection routes.
If the context does not contain enough information, state what is missing. Never invent numbers or routes.

RETRIEVED CONTEXT:
${contextBlock}

USER QUESTION: ${data.query}`;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 500,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return {
        ok: false as const,
        reason: `Gemini API HTTP ${response.status}: ${errText.slice(0, 160)}`,
      };
    }

    const json = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const answer = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!answer) {
      return { ok: false as const, reason: "Empty response from Gemini API" };
    }

    return { ok: true as const, answer };
  });
