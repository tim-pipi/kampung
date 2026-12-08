export function Card({
  as: Tag = "div",
  flat = false,
  className = "",
  children,
}: {
  as?: "div" | "li";
  // Flat/bordered treatment instead of the default elevated white card —
  // for rows that should read as "already handled" (e.g. bought shopping
  // items), not another actionable surface.
  flat?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const surface = flat ? "border border-line" : "bg-surface shadow-card";
  return (
    <Tag className={`rounded-xl p-3.5 ${surface} ${className}`.trim()}>
      {children}
    </Tag>
  );
}
