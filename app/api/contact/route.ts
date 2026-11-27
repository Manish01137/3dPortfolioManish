import { NextResponse } from "next/server";
import { Resend } from "resend";
import { contactSchema } from "@/lib/contact-schema";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { site } from "@/content/site";

const esc = (s = "") => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  const limited = rateLimit("contact", clientIp(req), 5, 600_000);
  if (!limited.ok) return NextResponse.json({ error: "Too many messages in a short time. Please try again later or email directly." }, { status: 429, headers: { "Retry-After": String(limited.retryAfter) } });
  if (Number(req.headers.get("content-length") ?? 0) > 20_000) return NextResponse.json({ error: "Message too large" }, { status: 413 });
  let json: unknown;
  try { json = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const parsed = contactSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 422 });
  const d = parsed.data;
  // Bots: filled the hidden field, or submitted faster than a person can type. Pretend it worked.
  if (d.website || (d.startedAt && Date.now() - d.startedAt < 3000)) return NextResponse.json({ ok: true });

  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ fallback: "mailto" }, { status: 501 });

  const resend = new Resend(key);
  const { error } = await resend.emails.send({
    from: process.env.CONTACT_FROM ?? "Manish Beniwal Portfolio <onboarding@resend.dev>",
    to: process.env.CONTACT_TO || site.email,
    replyTo: d.email,
    subject: `New enquiry — ${d.name}${d.company ? ` (${d.company})` : ""}`,
    html: `<h2>New project enquiry</h2>
      <p><b>Name:</b> ${esc(d.name)}<br/><b>Email:</b> ${esc(d.email)}<br/><b>Company:</b> ${esc(d.company)}<br/>
      <b>Budget:</b> ${esc(d.budget)}<br/><b>Services:</b> ${esc(d.services.join(", "))}</p>
      <p style="white-space:pre-wrap">${esc(d.message)}</p>`,
  });
  if (error) return NextResponse.json({ error: "Send failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
