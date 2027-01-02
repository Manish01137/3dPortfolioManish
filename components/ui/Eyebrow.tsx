/** Small label with a leading dot, e.g. "• Selected work" */
export function Eyebrow({ n, children, className = "", as: Tag = "p" }: { n?: string; children: React.ReactNode; className?: string; as?: "p" | "h2" | "span" }) {
  return (
    <Tag className={`eyebrow mono ${className}`}>
      {n && <span className="text-accent">{n}&ensp;</span>}
      {children}
    </Tag>
  );
}
