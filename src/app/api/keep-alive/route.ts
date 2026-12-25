import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Runs one tiny database query so Supabase sees activity and doesn't pause the
 * free project. Called once a day by .github/workflows/keep-database-alive.yml.
 * If CRON_SECRET is set on the server, the caller must send it as a Bearer token.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorised" }, { status: 401 });
  }
  const started = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true, ms: Date.now() - started, at: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("Keep-alive database query failed", e);
    return NextResponse.json({ ok: false, error: "Database query failed" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
