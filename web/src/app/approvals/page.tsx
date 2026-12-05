import { ApprovalQueue } from "./ApprovalQueue";
import { getClaims, getReviewEvents } from "@/lib/data";

export default async function ApprovalsPage() {
  const [claims, reviewEvents] = await Promise.all([getClaims(), getReviewEvents()]);
  return <ApprovalQueue claims={claims} reviewEvents={reviewEvents} />;
}
