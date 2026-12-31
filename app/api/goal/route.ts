import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { goalProblem, GOAL_MAX, NAME_MAX } from "@/lib/goal-filter";
import { site } from "@/content/site";

const esc = (s = "") => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const schema = z.object({ goal: z.string().max(GOAL_MAX + 10), name: z.string().max(NAME_MAX + 10).default(""), website: z.string().max(200).optional(), startedAt: z.number().optional() });

/** A 2027 goal-wall post: checked, then emailed to Manish for approval. Nothing is stored or shown publicly here. */
export async function POST(req: Request) {
  const limited = rateLimit("goal", clientIp(req), 3, 600_000);
  if (!limited.ok) return NextResponse.json({ error: "Too many posts. Please try again later." }, { status: 429 });
  if (Number(req.headers.get("content-length") ?? 0) > 2_000) return NextResponse.json({ error: "Too large" }, { status: 413 });
  let json: unknown;
  try { json = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const parsed = schema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 422 });
  const d = parsed.data;
  if (d.website || (d.startedAt && Date.now() - d.startedAt < 2500)) return NextResponse.json({ ok: true }); // bots
  const problem = goalProblem(d.goal, d.name);
  if (problem) return NextResponse.json({ error: problem }, { status: 422 });

  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ fallback: "whatsapp" }, { status: 501 });
  const { error } = await new Resend(key).emails.send({
    from: process.env.CONTACT_FROM ?? "Manish Beniwal Portfolio <onboarding@resend.dev>",
    to: process.env.CONTACT_TO || site.email,
    subject: `2027 goal wall: new post${d.name ? ` from ${d.name}` : ""}`,
    html: `<p><b>Goal:</b> ${esc(d.goal.trim())}<br/><b>Name:</b> ${esc(d.name.trim() || "(none)")}</p>
      <p>To show it on manishbeniwal.me/2027, add it to content/goals.ts and push. Ignore this email to leave it off.</p>`,
  });
  if (error) return NextResponse.json({ error: "Could not send. Please try again." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
