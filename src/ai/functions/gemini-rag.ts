import { createServerFn } from "@tanstack/react-start";
import type { RagSearchResult } from "@/ai/rag/rag-engine";

interface ServerRagInput {
  query: string;
  localDraft: string;
  retrieved: RagSearchResult[];
  portfolioSummary?: string;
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

    const prompt = `You are the Green Intelligence Mombasa AI Assistant (powered by Google Gemini).
Review the USER QUESTION, the LOCAL AI DRAFT ANSWER, and the RETRIEVED CONTEXT below.
Your job: refine and return ONLY the exact, direct answer to the user's question in 1–3 concise sentences or bullets.
- Strip out any unrelated details from the Local AI draft.
- If the user asks about a business/lead's waste types, weight, or cost, state only those specific figures clearly in kg and KES.
- Never dump raw records or extra commentary.

${data.portfolioSummary ? `PLATFORM SUMMARY:\n${data.portfolioSummary}\n\n` : ""}LOCAL AI DRAFT ANSWER:
${data.localDraft}

RETRIEVED CONTEXT:
${contextBlock}

USER QUESTION: ${data.query}`;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 280,
          thinkingConfig: { thinkingBudget: 0 },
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
