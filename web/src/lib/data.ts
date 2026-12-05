import { computeDashboard } from "./metrics";
import {
  FIXTURE_CLAIMS,
  FIXTURE_DOCS,
  FIXTURE_MEMBERS,
  FIXTURE_ORG,
  FIXTURE_REVIEW_EVENTS,
} from "./fixtures";
import {
  ClaimDraft,
  DashboardData,
  DetentionEvent,
  OrgInfo,
  OrgMember,
  RateConDoc,
} from "./types";

/**
 * THE data-access seam.
 *
 * Every screen gets its data from these functions and nothing else. Today they
 * return clearly-marked dev fixture data; when the co-founder's backend lands,
 * replace the bodies with API calls (or server actions / SDK calls). The DTO
 * shapes in ./types.ts are the contract the backend must satisfy.
 *
 * All getters are async so swapping fixtures for fetches later requires no
 * changes in any component.
 */

export async function getClaims(): Promise<ClaimDraft[]> {
  return FIXTURE_CLAIMS;
}

export async function getClaimById(id: string): Promise<ClaimDraft | undefined> {
  return FIXTURE_CLAIMS.find((c) => c.id === id);
}

export async function getReviewEvents(): Promise<DetentionEvent[]> {
  return FIXTURE_REVIEW_EVENTS;
}

export async function getDashboardData(): Promise<DashboardData> {
  return computeDashboard(FIXTURE_CLAIMS, FIXTURE_REVIEW_EVENTS, "Last 30 days");
}

export async function getRateConDocs(): Promise<RateConDoc[]> {
  return FIXTURE_DOCS;
}

export async function getRateConDocById(id: string): Promise<RateConDoc | undefined> {
  return FIXTURE_DOCS.find((d) => d.id === id);
}

export async function getOrgInfo(): Promise<OrgInfo> {
  return FIXTURE_ORG;
}

export async function getOrgMembers(): Promise<OrgMember[]> {
  return FIXTURE_MEMBERS;
}
