/** Bracket label, e.g. "[ 02 / Selected work ]" */
export function Eyebrow({ n, children, className = "", as: Tag = "p" }: { n?: string; children: React.ReactNode; className?: string; as?: "p" | "h2" | "span" }) {
  return (
    <Tag className={`mono text-muted ${className}`}>
      <span aria-hidden>[ </span>
      {n && <span className="text-accent">{n} / </span>}
      {children}
      <span aria-hidden> ]</span>
    </Tag>
  );
}
