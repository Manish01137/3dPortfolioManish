"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X, ArrowUp } from "lucide-react";
import { CHAT_LIMITS } from "@/lib/chat-limits";
import { site } from "@/content/site";

type Msg = { role: "user" | "assistant"; content: string };
const SUGGESTIONS = ["What do you build?", "How much does a Shopify store cost?", "How long does a website take?", "Show me an AI project"];

/** Turns bare URLs / emails in the assistant's plain-text answer into links (http(s) and mailto only). */
function Linkified({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (/^https?:\/\//.test(p)) {
          const internal = p.startsWith(site.siteUrl);
          const href = internal ? p.slice(site.siteUrl.length) || "/" : p;
          return <a key={i} href={href} {...(internal ? {} : { target: "_blank", rel: "noopener noreferrer" })} className="break-all underline underline-offset-2 hover:text-accent">{p.replace(/^https?:\/\//, "")}</a>;
        }
        if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(p)) return <a key={i} href={`mailto:${p}`} className="underline underline-offset-2 hover:text-accent">{p}</a>;
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

/** "Ask about my work" assistant. Rendered only when ANTHROPIC_API_KEY is set (see app/layout.tsx). */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const path = usePathname();
  const launcher = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);

  // On the home page the launcher waits until the hero is scrolled past (it would sit on the hero's corner badge).
  useEffect(() => {
    if (path !== "/") { setShown(true); return; }
    const on = () => setShown(window.scrollY > window.innerHeight * 0.6);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [path]);

  useEffect(() => {
    if (!open) return;
    field.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [msgs]);

  const close = () => { setOpen(false); launcher.current?.focus(); };

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    if (q.length > CHAT_LIMITS.maxChars) return setError(`Please keep it under ${CHAT_LIMITS.maxChars} characters.`);
    const history: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    setInput(""); setError(""); setBusy(true);
    abort.current = new AbortController();
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history.slice(-(CHAT_LIMITS.maxTurns * 2 - 1)) }), signal: abort.current.signal });
      if (!r.ok || !r.body) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j.error ?? "Something went wrong.");
      }
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMsgs([...history, { role: "assistant", content: acc }]);
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setMsgs(history.slice(0, -1)); // drop the unanswered question so it can be retried
        setInput(q);
        setError((e as Error).message || "Something went wrong.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        ref={launcher}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="ask-panel"
        className={`fixed bottom-5 right-5 z-[80] flex h-14 items-center gap-2 rounded-full bg-fg pl-5 pr-6 text-bg shadow-[0_12px_30px_-10px_rgba(0,0,0,.45)] transition-[opacity,transform] duration-300 hover:bg-accent hover:text-[var(--accent-fg)] motion-reduce:transition-none ${open || !shown ? "pointer-events-none translate-y-4 opacity-0" : ""}`}
        tabIndex={open || !shown ? -1 : 0}
      >
        <MessageCircle size={18} aria-hidden />
        <span className="text-sm font-medium">Ask about my work</span>
      </button>

      {open && (
        <div id="ask-panel" role="dialog" aria-modal="false" aria-labelledby="ask-title" className="fixed inset-x-3 bottom-3 z-[90] flex max-h-[min(640px,calc(100svh-1.5rem))] flex-col overflow-hidden border border-line bg-bg shadow-[0_30px_80px_-20px_rgba(0,0,0,.5)] sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[400px]">
          <div className="flex items-start justify-between gap-4 border-b border-line p-5">
            <div>
              <p id="ask-title" className="font-display text-lg font-semibold tracking-tight">Ask about my work</p>
              <p className="mono mt-1 text-[0.62rem] text-muted">AI assistant · answers from this site only</p>
            </div>
            <button onClick={close} aria-label="Close chat" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line hover:border-accent"><X size={16} aria-hidden /></button>
          </div>

          <div ref={log} className="flex-1 space-y-4 overflow-y-auto p-5" aria-live="polite" aria-busy={busy}>
            {msgs.length === 0 && (
              <div>
                <p className="text-sm text-muted">Hi — I&apos;m an AI assistant. Ask me about Manish&apos;s services, projects, process or prices.</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <li key={s}><button onClick={() => send(s)} className="min-h-11 rounded-full border border-line px-4 text-left text-sm hover:border-accent">{s}</button></li>
                  ))}
                </ul>
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "ml-8 bg-fg p-3 text-sm text-bg" : "mr-4 whitespace-pre-wrap text-sm leading-relaxed"}>
                <span className="sr-only">{m.role === "user" ? "You: " : "Assistant: "}</span>
                {m.role === "assistant" ? (m.content ? <Linkified text={m.content} /> : <span className="mono text-muted">Thinking…</span>) : m.content}
              </div>
            ))}
            {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="border-t border-line p-3">
            <label htmlFor="ask-input" className="sr-only">Your question</label>
            <div className="flex items-end gap-2">
              <textarea
                id="ask-input" ref={field} rows={1} value={input} maxLength={CHAT_LIMITS.maxChars}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                placeholder="Ask a question…"
                className="max-h-32 min-h-11 flex-1 resize-none border border-line bg-transparent px-3 py-2.5 text-sm outline-none focus:border-accent"
              />
              <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-fg text-bg disabled:opacity-40"><ArrowUp size={18} aria-hidden /></button>
            </div>
            <p className="mono mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.6rem] text-muted">
              <span>Prefer a human?</span>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="underline hover:text-accent">WhatsApp</a>
              <a href={`mailto:${site.email}`} className="underline hover:text-accent">Email</a>
              {site.calLink && <a href={site.calLink} target="_blank" rel="noopener noreferrer" className="underline hover:text-accent">Book a call</a>}
            </p>
          </form>
        </div>
      )}
    </>
  );
}
