"use client";
import { useState } from "react";
import { site } from "@/content/site";

export function CopyEmail({ big }: { big?: boolean }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(site.email); setDone(true); setTimeout(() => setDone(false), 1800); } catch { window.location.href = `mailto:${site.email}`; }
  };
  return big ? (
    <div className="nt-mail" data-in>
      <button type="button" onClick={copy} aria-label={`Copy ${site.email}`} data-dot="copy" data-cursor="COPY">{site.email}</button>
      <span className="nt-note" role="status">{done ? "Email address copied!" : ""}</span>
    </div>
  ) : (
    <button type="button" onClick={copy} className="nt-pill"><svg width="12" height="14" viewBox="0 0 12 14" aria-hidden><rect x="3.5" y=".5" width="8" height="10" rx="1.5" fill="none" stroke="#fff" /><rect y="3" width="8" height="11" rx="1.5" fill="#fff" /></svg><span aria-live="polite">{done ? "Email address copied!" : "Copy email address"}</span></button>
  );
}
