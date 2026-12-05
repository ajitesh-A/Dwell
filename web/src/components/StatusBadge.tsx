import {
  Badge,
  BadgeAccent,
  BadgeDanger,
  BadgeSuccess,
  BadgeWarning,
} from "@/components/ui/Badge";
import type { ClaimStatus, DocStatus } from "@/lib/types";

/** Status label for a claim lifecycle state — text always, never color-alone. */
export function ClaimStatusBadge({ status }: { status: ClaimStatus }) {
  switch (status) {
    case "pending_approval":
      return <BadgeWarning>Pending approval</BadgeWarning>;
    case "approved":
      return <BadgeAccent>Approved</BadgeAccent>;
    case "rejected":
      return <BadgeDanger>Rejected</BadgeDanger>;
    case "sent":
      return <BadgeAccent>Sent</BadgeAccent>;
    case "paid":
      return <BadgeSuccess>Paid</BadgeSuccess>;
    case "written_off":
      return <Badge>Written off</Badge>;
  }
}

/** Extraction status for a rate-con document. */
export function DocStatusBadge({ status }: { status: DocStatus }) {
  switch (status) {
    case "extracted":
      return <BadgeSuccess>Extracted</BadgeSuccess>;
    case "processing":
      return <Badge>Processing</Badge>;
    case "needs_review":
      return <BadgeWarning>Needs review</BadgeWarning>;
    case "failed":
      return <BadgeDanger>Failed</BadgeDanger>;
  }
}
