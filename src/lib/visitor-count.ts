import "server-only";
import { unstable_cache } from "next/cache";
import { prisma } from "./db";

/** Number of different visitors (browsers) ever recorded. Refreshed every 5 minutes. */
const uniqueVisitors = unstable_cache(
  async () => {
    const rows = await prisma.$queryRaw<{ n: bigint | number }[]>`SELECT COUNT(DISTINCT "visitorId") AS n FROM "PageView"`;
    return Number(rows[0]?.n ?? 0);
  },
  ["public-visitor-count"],
  { revalidate: 300 },
);

/**
 * The figure shown on the public website: the starting number set in the admin
 * panel plus every real visitor. The admin analytics keep using the real numbers.
 */
export async function publicVisitorCount(start: string) {
  const base = Number(String(start).replace(/[^\d]/g, "")) || 0;
  try {
    return base + (await uniqueVisitors());
  } catch (e) {
    console.error("Could not count visitors", e);
    return base;
  }
}

export const formatCount = (n: number) => n.toLocaleString("en-IN");
