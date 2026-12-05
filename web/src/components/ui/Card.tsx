import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={`card ${className}`.trim()}>{children}</section>;
}

export function CardHeader({
  title,
  sub,
  action,
}: {
  title: ReactNode;
  sub?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2 px-4 pt-4 pb-2">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold">{title}</h2>
        {sub ? <p className="muted mt-0.5 text-xs">{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}
