"use client";

import { Analytics } from "@vercel/analytics/next";
import { isOwnerBrowser } from "@/lib/owner-visit";

// Vercel Web Analytics, minus the visits from Vipin's own browsers (see lib/owner-visit.ts).
export function VercelAnalytics() {
  return <Analytics beforeSend={(event) => (isOwnerBrowser() ? null : event)} />;
}
