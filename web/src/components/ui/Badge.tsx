import type { ReactNode } from "react";

type BadgeProps = {
  children: ReactNode;
  className?: string;
};

/** Neutral badge — the default when no state is being conveyed. */
export function Badge({ children, className = "" }: BadgeProps) {
  return <span className={`badge ${className}`.trim()}>{children}</span>;
}

export function BadgeSuccess({ children, className = "" }: BadgeProps) {
  return <span className={`badge badge-success ${className}`.trim()}>{children}</span>;
}

export function BadgeWarning({ children, className = "" }: BadgeProps) {
  return <span className={`badge badge-warning ${className}`.trim()}>{children}</span>;
}

export function BadgeDanger({ children, className = "" }: BadgeProps) {
  return <span className={`badge badge-danger ${className}`.trim()}>{children}</span>;
}

export function BadgeAccent({ children, className = "" }: BadgeProps) {
  return <span className={`badge badge-accent ${className}`.trim()}>{children}</span>;
}
