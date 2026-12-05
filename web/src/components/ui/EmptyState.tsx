import type { ReactNode } from "react";

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="card p-8 text-center">
      <p className="font-medium">{title}</p>
      {hint ? <p className="muted mx-auto mt-1 max-w-md text-sm">{hint}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
