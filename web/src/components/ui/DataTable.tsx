import type { ReactNode } from "react";

/**
 * Table shell with horizontal overflow contained. `minWidth` keeps columns
 * legible on phones; the page body itself never scrolls sideways.
 */
export function DataTable({
  children,
  minWidth = "560px",
  className = "",
}: {
  children: ReactNode;
  minWidth?: string;
  className?: string;
}) {
  return (
    <div className={`overflow-x-auto ${className}`.trim()}>
      <table className="w-full" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

export function Th({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <th scope="col" className={`th ${className}`.trim()}>
      {children}
    </th>
  );
}

export function Td({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <td className={`td ${className}`.trim()}>{children}</td>;
}

/** Numeric cell: tabular-nums so digits line up in columns. */
export function TdNum({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <td className={`td tnum ${className}`.trim()}>{children}</td>;
}
