import Link from "next/link";

export type Tab = "queue" | "attention" | "decided";

const TABS: { id: Tab; label: string }[] = [
  { id: "queue", label: "Queue" },
  { id: "attention", label: "Needs attention" },
  { id: "decided", label: "Decided" },
];

export function parseTab(value: string | undefined): Tab {
  return TABS.some((t) => t.id === value) ? (value as Tab) : "queue";
}

/** Tabs are links: every tab state is deep-linkable and back-button safe. */
export function ApprovalTabs({
  tab,
  counts,
}: {
  tab: Tab;
  counts: Record<Tab, number>;
}) {
  return (
    <nav aria-label="Approval views" className="card inline-flex max-w-full gap-1 overflow-x-auto p-1">
      {TABS.map((t) => {
        const active = tab === t.id;
        return (
          <Link
            key={t.id}
            href={`/approvals?tab=${t.id}`}
            aria-current={active ? "page" : undefined}
            className={`tab ${active ? "tab-active" : ""}`}
          >
            {t.label}
            <span className="muted ml-1.5 text-xs">{counts[t.id]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
