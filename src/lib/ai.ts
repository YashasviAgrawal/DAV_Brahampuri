import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import type { AiProvider } from "./config";

export type ChatTurn = { role: "user" | "assistant"; content: string };
export type AiSettings = { provider: AiProvider; apiKey: string; model: string };

/** Claude models that accept the effort setting and server-side fallbacks. */
const MODERN_CLAUDE = /^claude-(opus-5|fable-5|mythos-5|sonnet-5-5)/;

/**
 * Streams a reply from whichever provider the admin picked.
 * Yields plain text chunks.
 */
export async function* streamReply(
  ai: AiSettings,
  system: string,
  messages: ChatTurn[],
  { maxTokens = 1024, signal, timeoutMs = 30_000 }: { maxTokens?: number; signal?: AbortSignal; timeoutMs?: number } = {},
): AsyncGenerator<string> {
  if (ai.provider === "anthropic") {
    const client = new Anthropic({ apiKey: ai.apiKey, timeout: timeoutMs, maxRetries: 1 });
    const modern = MODERN_CLAUDE.test(ai.model);
    const stream = client.beta.messages.stream({
      model: ai.model,
      max_tokens: maxTokens,
      system,
      messages,
      // Cache the large, rarely changing school knowledge in the system prompt.
      cache_control: { type: "ephemeral" },
      ...(modern
        ? {
            // Visitor chat needs quick, short answers rather than deep reasoning.
            output_config: { effort: "low" as const },
            // If the model declines a request, the API retries it on a fallback model.
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default" as const,
          }
        : {}),
    }, { signal });
    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") yield event.delta.text;
    }
    return;
  }

  if (ai.provider === "openai") {
    const client = new OpenAI({ apiKey: ai.apiKey, timeout: timeoutMs, maxRetries: 1 });
    const stream = await client.chat.completions.create({
      model: ai.model,
      stream: true,
      max_completion_tokens: maxTokens,
      messages: [{ role: "system", content: system }, ...messages],
    }, { signal });
    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content;
      if (text) yield text;
    }
    return;
  }

  const client = new GoogleGenAI({ apiKey: ai.apiKey });
  const stream = await client.models.generateContentStream({
    model: ai.model,
    contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    config: { systemInstruction: system, maxOutputTokens: maxTokens, abortSignal: signal, httpOptions: { timeout: timeoutMs } },
  });
  for await (const chunk of stream) {
    const text = chunk.text;
    if (text) yield text;
  }
}

/** Short readable reason for a provider error, for the admin "Test" button and logs. */
export function describeAiError(err: unknown): string {
  const status = typeof err === "object" && err && "status" in err ? Number((err as { status?: number }).status) : undefined;
  const msg = err instanceof Error ? err.message : String(err);
  if (status === 401 || status === 403 || /api key|unauthori[sz]ed|permission/i.test(msg)) return "The API key was rejected. Check that it was copied fully and is active.";
  if (status === 404 || /not found|does not exist|model/i.test(msg)) return `The model name wasn't accepted (${msg.slice(0, 160)}). Check the model name in your provider's dashboard.`;
  if (status === 429 || /quota|rate/i.test(msg)) return "The provider says the account is over its limit or has no credit. Check billing on the provider's site.";
  return msg.slice(0, 200);
}
