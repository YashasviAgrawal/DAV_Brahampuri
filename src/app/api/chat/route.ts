import { buildKnowledge, systemPrompt } from "@/lib/knowledge";
import { describeAiError, streamReply } from "@/lib/ai";
import { activeAi, getConfig } from "@/lib/config";
import { schoolAnswer, unavailable } from "@/lib/school-answer";

let billingRetryAt = 0;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ChatMessage = { role: "user" | "assistant"; content: string };

// Very small in-memory rate limit: 20 messages per minute per visitor IP.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 20;
}

function textStream(text: string) {
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return textStream("You're sending messages very quickly. Please wait a minute and try again.");

  let body: { messages?: ChatMessage[] };
  try {
    body = await req.json();
  } catch {
    return new Response("Bad request", { status: 400 });
  }

  // Keep the last 10 turns, trimmed, and make sure the conversation starts with the visitor.
  if (!Array.isArray(body?.messages)) return new Response("Bad request", { status: 400 });
  const messages = body.messages
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") return new Response("Bad request", { status: 400 });

  const facts = await buildKnowledge();
  const { text: knowledge, st } = facts;
  if (!st.b("assistantEnabled")) return textStream("The assistant is currently unavailable. Please contact the school office.");

  const question = messages[messages.length - 1].content;
  const previous = messages.slice(0, -1).reverse().find((m) => m.role === "user")?.content;
  const fallback = () => schoolAnswer(question, facts, previous) || unavailable(st);

  // Provider, key and model come from Admin > AI & uploads setup.
  const ai = activeAi(await getConfig());
  if (!ai.apiKey || Date.now() < billingRetryAt) return textStream(fallback());

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false;
      try {
        for await (const text of streamReply(ai, systemPrompt(st, knowledge), messages, { maxTokens: 2048, signal: req.signal })) {
          if (req.signal.aborted) return;
          if (text && (sent || text.trim())) {
            controller.enqueue(encoder.encode(text));
            sent = true;
          }
        }
      } catch (error) {
        if (!req.signal.aborted) {
          const status = typeof error === "object" && error && "status" in error ? (error as { status?: number }).status : undefined;
          // Out of credit: stop calling the provider for a minute and use the built-in answers.
          if (status === 402 || status === 429) billingRetryAt = Date.now() + 60_000;
          console.warn(`AI request failed (${ai.provider} / ${ai.model}): ${describeAiError(error)}`);
        }
      } finally {
        if (!req.signal.aborted && controller.desiredSize !== null) {
          if (!sent) controller.enqueue(encoder.encode(fallback()));
          controller.close();
        }
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
