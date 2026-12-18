import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { ALLOWED_UPLOADS, MAX_UPLOAD_BYTES, uploadDir } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file received" }, { status: 400 });
  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_UPLOADS[ext]) return NextResponse.json({ error: "Only JPG, PNG, WebP, GIF, SVG or PDF files are allowed" }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "File is larger than 8 MB" }, { status: 400 });

  const month = new Date().toISOString().slice(0, 7);
  const dir = path.join(uploadDir(), month);
  await mkdir(dir, { recursive: true });
  const base = path.basename(file.name, ext).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "file";
  const name = `${base}-${randomBytes(4).toString("hex")}${ext}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url: `/uploads/${month}/${name}` });
}
