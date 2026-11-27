import Anthropic from "@anthropic-ai/sdk";
import { buildChatSystemPrompt } from "@/lib/chat-context";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { site } from "@/content/site";
import { CHAT_LIMITS } from "@/lib/chat-limits";

export const runtime = "nodejs";

const PER_10_MIN = 12;
const PER_DAY = 60;

const SYSTEM = buildChatSystemPrompt(site.calLink);
const HANDOFF = `\n\nI can't help with that one. You can reach Manish directly at ${site.email} or on WhatsApp (+${site.whatsapp}).`;

type Turn = { role: "user" | "assistant"; content: string };

function parse(body: unknown): Turn[] | null {
  const msgs = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(msgs) || msgs.length === 0 || msgs.length > CHAT_LIMITS.maxTurns * 2) return null;
  const out: Turn[] = [];
  for (const [i, m] of msgs.entries()) {
    const role = (m as Turn)?.role, content = (m as Turn)?.content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    if (role !== (i % 2 === 0 ? "user" : "assistant")) return null; // must alternate, starting with the visitor
    const text = content.trim();
    if (!text) return null;
    // Visitor turns are capped; earlier assistant turns are trimmed so a forged history can't bloat the request.
    if (role === "user" && text.length > CHAT_LIMITS.maxChars) return null;
    out.push({ role, content: role === "assistant" ? text.slice(0, 2000) : text });
  }
  return out.at(-1)?.role === "user" ? out.slice(-CHAT_LIMITS.maxTurns * 2 + 1) : null;
}

export async function POST(req: Request) {
  // No key → feature is off (the widget is hidden too).
  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ error: "Chat is not configured" }, { status: 404 });

  const ip = clientIp(req);
  for (const [bucket, limit, ms] of [["chat-10m", PER_10_MIN, 600_000], ["chat-day", PER_DAY, 86_400_000]] as const) {
    const r = rateLimit(bucket, ip, limit, ms);
    if (!r.ok) return Response.json({ error: "Too many messages — please try again a little later." }, { status: 429, headers: { "Retry-After": String(r.retryAfter) } });
  }

  if (Number(req.headers.get("content-length") ?? 0) > 40_000) return Response.json({ error: "Request too large" }, { status: 413 });
  let input: unknown = null;
  try { input = await req.json(); } catch { /* handled below */ }
  const messages = parse(input);
  if (!messages) {
    const sent = (input as { messages?: unknown })?.messages;
    const tooLong = Array.isArray(sent) && sent.some((m: Turn) => m?.role === "user" && typeof m.content === "string" && m.content.trim().length > CHAT_LIMITS.maxChars);
    return Response.json({ error: tooLong ? `Please keep messages under ${CHAT_LIMITS.maxChars} characters.` : "Invalid message format." }, { status: 400 });
  }

  const client = new Anthropic(); // reads ANTHROPIC_API_KEY on the server only
  const stream = client.beta.messages.stream({
    model: "claude-opus-5-5",
    max_tokens: 1024, // replies are kept to a few sentences by the prompt
    output_config: { effort: "low" }, // short factual chat: low effort is fast and cheap
    // If the model declines on a safety classifier, the API re-runs the request on a fallback model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    cache_control: { type: "ephemeral" }, // the system prompt is identical for every visitor
    system: SYSTEM,
    messages,
  }, { signal: req.signal });

  const enc = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(ctrl) {
      try {
        // Only visible answer text is forwarded; thinking blocks are never sent to the browser.
        stream.on("text", (t) => ctrl.enqueue(enc.encode(t)));
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") ctrl.enqueue(enc.encode(HANDOFF));
      } catch (err) {
        if (!req.signal.aborted) {
          console.error("chat error", err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err);
          ctrl.enqueue(enc.encode(`\n\nSorry, something went wrong on my side. You can email ${site.email} instead.`));
        }
      } finally {
        ctrl.close();
      }
    },
    cancel() { stream.abort(); },
  });
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}
