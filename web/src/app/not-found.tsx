import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <EmptyState
      title="Not found"
      hint="That page or record doesn’t exist. It may have been removed, or the link may be wrong."
      action={
        <Link href="/" className="btn btn-primary">
          Back to Dashboard
        </Link>
      }
    />
  );
}
