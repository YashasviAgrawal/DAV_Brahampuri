import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse|pingdom|monitor/i;
const COOKIE = "dav_vid";

function device(ua: string) {
  if (/ipad|tablet/i.test(ua)) return "tablet";
  if (/mobi|android|iphone/i.test(ua)) return "mobile";
  return "desktop";
}

/** Records one page view. No IP address is stored; visitors are told apart by a random cookie. */
export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent") || "";
  if (!ua || BOT.test(ua)) return new NextResponse(null, { status: 204 });

  let body: { path?: string; referrer?: string } = {};
  try {
    body = await req.json();
  } catch {}
  const path = String(body.path || "/").split("?")[0].slice(0, 200);
  if (!path.startsWith("/") || path.startsWith("/admin") || path.startsWith("/api")) return new NextResponse(null, { status: 204 });

  let referrer = "";
  try {
    const ref = body.referrer ? new URL(body.referrer) : null;
    if (ref && ref.host !== req.nextUrl.host) referrer = ref.hostname.replace(/^www\./, "").slice(0, 100);
  } catch {}

  let visitorId = req.cookies.get(COOKIE)?.value;
  const isNew = !visitorId || !/^[a-f0-9]{24}$/.test(visitorId);
  if (isNew) visitorId = randomBytes(12).toString("hex");

  try {
    await prisma.pageView.create({ data: { path, visitorId: visitorId!, referrer, device: device(ua) } });
    // Keep the table small: occasionally drop views older than 13 months.
    if (Math.random() < 0.002) {
      await prisma.pageView.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 400 * 86_400_000) } } });
    }
  } catch (e) {
    console.error("Could not record page view", e);
  }

  const res = new NextResponse(null, { status: 204 });
  if (isNew) res.cookies.set(COOKIE, visitorId!, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 365 * 86_400, secure: req.nextUrl.protocol === "https:" });
  return res;
}
