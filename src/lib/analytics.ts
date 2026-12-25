import "server-only";
import { prisma } from "./db";

export const ANALYTICS_TZ = process.env.ANALYTICS_TIMEZONE || "Asia/Kolkata";

const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: ANALYTICS_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

export async function getAnalytics(days: number) {
  const now = new Date();
  const since = new Date(now.getTime() - days * 86_400_000);
  const today = dayKey(now);

  const [views, allTimeViews, allTimeVisitors] = await Promise.all([
    prisma.pageView.findMany({ where: { createdAt: { gte: since } }, select: { path: true, visitorId: true, referrer: true, device: true, createdAt: true } }),
    prisma.pageView.count(),
    prisma.pageView.findMany({ distinct: ["visitorId"], select: { visitorId: true } }).then((r) => r.length),
  ]);

  // Daily buckets, oldest first
  const daily = new Map<string, { views: number; visitors: Set<string> }>();
  for (let i = days - 1; i >= 0; i--) daily.set(dayKey(new Date(now.getTime() - i * 86_400_000)), { views: 0, visitors: new Set() });

  const visitors = new Set<string>();
  const pages = new Map<string, number>();
  const refs = new Map<string, number>();
  const devices = new Map<string, Set<string>>();
  const firstSeen = new Map<string, number>();

  for (const v of views) {
    visitors.add(v.visitorId);
    const k = dayKey(v.createdAt);
    const b = daily.get(k);
    if (b) {
      b.views++;
      b.visitors.add(v.visitorId);
    }
    pages.set(v.path, (pages.get(v.path) ?? 0) + 1);
    const prev = firstSeen.get(v.visitorId);
    if (prev === undefined || v.createdAt.getTime() < prev) firstSeen.set(v.visitorId, v.createdAt.getTime());
    if (!devices.has(v.device)) devices.set(v.device, new Set());
    devices.get(v.device)!.add(v.visitorId);
  }
  // Count each visitor's referrer once, from their first view in the period
  const firstRef = new Map<string, string>();
  for (const v of [...views].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())) {
    if (!firstRef.has(v.visitorId)) firstRef.set(v.visitorId, v.referrer || "Direct / typed");
  }
  for (const r of firstRef.values()) refs.set(r, (refs.get(r) ?? 0) + 1);

  const todayBucket = daily.get(today);
  const sortDesc = (m: Map<string, number>) => [...m.entries()].sort((a, b) => b[1] - a[1]);

  return {
    days,
    todayVisitors: todayBucket?.visitors.size ?? 0,
    todayViews: todayBucket?.views ?? 0,
    visitors: visitors.size,
    views: views.length,
    allTimeViews,
    allTimeVisitors,
    pagesPerVisitor: visitors.size ? views.length / visitors.size : 0,
    daily: [...daily.entries()].map(([date, b]) => ({ date, views: b.views, visitors: b.visitors.size })),
    topPages: sortDesc(pages).slice(0, 10),
    topReferrers: sortDesc(refs).slice(0, 8),
    devices: [...devices.entries()].map(([d, s]) => [d, s.size] as [string, number]).sort((a, b) => b[1] - a[1]),
  };
}

export async function visitorsToday() {
  const start = new Date(Date.now() - 36 * 3_600_000);
  const today = dayKey(new Date());
  const rows = await prisma.pageView.findMany({ where: { createdAt: { gte: start } }, select: { visitorId: true, createdAt: true } });
  return new Set(rows.filter((r) => dayKey(r.createdAt) === today).map((r) => r.visitorId)).size;
}
