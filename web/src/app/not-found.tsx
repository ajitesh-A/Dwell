import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl items-center px-4 py-10">
      <div className="w-full">
        <EmptyState
          title="Not found"
          hint="That page or record doesn’t exist. It may have been removed, or the link may be wrong."
          action={
            <Link href="/" className="btn btn-primary">
              Back to Dashboard
            </Link>
          }
        />
      </div>
    </main>
  );
}
