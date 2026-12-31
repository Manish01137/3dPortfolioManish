"use client";
import { useEffect, useRef, useState } from "react";
import { goals } from "@/content/goals";
import { goalProblem, GOAL_MAX, NAME_MAX } from "@/lib/goal-filter";
import { site } from "@/content/site";

const MINE = "mb-goal27";

/**
 * 2027 goal wall. Approved goals come from content/goals.ts. A new post is emailed to Manish and shows
 * on the wall only after he approves it; until then the visitor sees their own post marked "waiting".
 */
export function GoalWall() {
  const [goal, setGoal] = useState("");
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "fallback">("idle");
  const [msg, setMsg] = useState("");
  const [mine, setMine] = useState<{ goal: string; name: string } | null>(null);
  const started = useRef(0);

  useEffect(() => {
    started.current = Date.now();
    try { const m = localStorage.getItem(MINE); if (m) setMine(JSON.parse(m)); } catch {}
  }, []);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const hp = (e.currentTarget.elements.namedItem("website") as HTMLInputElement)?.value;
    const p = goalProblem(goal, name);
    if (p) { setState("error"); setMsg(p); return; }
    setState("sending"); setMsg("");
    try {
      const r = await fetch("/api/goal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ goal, name, website: hp, startedAt: started.current }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 501) { setState("fallback"); return; }
      if (!r.ok) { setState("error"); setMsg(j.error || "Could not send. Please try again."); return; }
      const m = { goal: goal.trim(), name: name.trim() };
      try { localStorage.setItem(MINE, JSON.stringify(m)); } catch {}
      setMine(m); setGoal(""); setName(""); setState("sent");
    } catch { setState("error"); setMsg("Could not send. Please try again."); }
  };

  const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`My 2027 goal: ${goal.trim()}${name.trim() ? ` (${name.trim()})` : ""}`)}`;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <form onSubmit={submit} noValidate className="self-start rounded-2xl border border-line bg-elev p-6">
        <label htmlFor="goal-text" className="mono text-muted">Your 2027 business goal</label>
        <textarea id="goal-text" value={goal} onChange={(e) => setGoal(e.target.value)} maxLength={GOAL_MAX} rows={3} placeholder="e.g. Take our bakery online and get 50 orders a week" className="mt-3 block w-full resize-none rounded-xl border border-line bg-bg p-4 text-base outline-none focus:border-accent" />
        <p className="mono mt-1 text-right text-muted">{goal.length}/{GOAL_MAX}</p>
        <label htmlFor="goal-name" className="mono mt-3 block text-muted">Name or business (optional)</label>
        <input id="goal-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={NAME_MAX} className="mt-3 block min-h-12 w-full rounded-xl border border-line bg-bg px-4 text-base outline-none focus:border-accent" />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <button type="submit" disabled={state === "sending"} className="mt-5 inline-flex min-h-12 items-center rounded-full bg-sig px-6 text-sm font-semibold text-sig-fg disabled:opacity-60">
          {state === "sending" ? "Sending…" : "Add my goal"}
        </button>
        <p role="status" className="mt-3 text-sm text-muted">
          {state === "sent" && "Thanks! It shows on the wall once it's approved."}
          {state === "error" && <span className="text-fg">{msg}</span>}
          {state === "fallback" && <>Posting isn't open right now. You can <a className="underline" href={wa} target="_blank" rel="noopener noreferrer">send it to Manish on WhatsApp</a> instead.</>}
        </p>
        <p className="mono mt-2 text-muted">Every goal is checked by hand before it goes up.</p>
      </form>
      <ul className="columns-1 gap-4 sm:columns-2 [&>li]:mb-4">
        {mine && (
          <li className="break-inside-avoid rounded-2xl border border-dashed border-sig-ink/60 p-5">
            <p className="text-lg leading-snug">“{mine.goal}”</p>
            <p className="mono mt-3 text-muted">{mine.name || "You"} · waiting for approval</p>
          </li>
        )}
        {goals.map((g, i) => (
          <li key={i} className="ny-goal break-inside-avoid rounded-2xl border border-line bg-elev p-5" style={{ ["--d" as string]: `${i * 80}ms` }}>
            <p className="text-lg leading-snug">“{g.goal}”</p>
            <p className="mono mt-3 text-sig-ink">{g.name || "Anonymous"}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
