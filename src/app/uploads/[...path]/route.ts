import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { ALLOWED_UPLOADS, uploadDir } from "@/lib/storage";

export const runtime = "nodejs";

/** Serves files that admins uploaded (Next.js only serves /public files that existed at build time). */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  const root = uploadDir();
  const file = path.resolve(root, ...parts);
  if (!file.startsWith(root + path.sep)) return new Response("Not found", { status: 404 });
  const type = ALLOWED_UPLOADS[path.extname(file).toLowerCase()];
  if (!type) return new Response("Not found", { status: 404 });
  try {
    const info = await stat(file);
    if (!info.isFile()) throw new Error("not a file");
    const body = await readFile(file);
    const headers: Record<string, string> = { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" };
    if (type === "image/svg+xml") headers["Content-Security-Policy"] = "default-src 'none'; style-src 'unsafe-inline'";
    return new Response(new Uint8Array(body), { headers });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
