import { createHash, randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { cloudinaryConfig, getConfig } from "@/lib/config";
import { ALLOWED_UPLOADS, MAX_UPLOAD_BYTES, uploadDir } from "@/lib/storage";

export const runtime = "nodejs";

/** Signed upload straight to Cloudinary's REST API. */
async function toCloudinary(file: File, c: NonNullable<ReturnType<typeof cloudinaryConfig>>) {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const params: Record<string, string> = { folder: c.folder, timestamp };
  const toSign = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  const signature = createHash("sha1").update(toSign + c.apiSecret).digest("hex");

  const fd = new FormData();
  fd.append("file", file);
  fd.append("api_key", c.apiKey);
  fd.append("timestamp", timestamp);
  fd.append("folder", c.folder);
  fd.append("signature", signature);
  let res: Response;
  try {
    res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(c.cloudName)}/auto/upload`, { method: "POST", body: fd });
  } catch {
    throw new Error("Couldn't reach Cloudinary from the server. Check the server's internet connection and try again.");
  }
  const data = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
  if (!res.ok || !data.secure_url) throw new Error(`Cloudinary: ${data.error?.message || `upload failed (${res.status})`}`);
  return data.secure_url;
}

async function toDisk(file: File, ext: string) {
  const month = new Date().toISOString().slice(0, 7);
  const dir = path.join(uploadDir(), month);
  await mkdir(dir, { recursive: true });
  const base = path.basename(file.name, ext).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "file";
  const name = `${base}-${randomBytes(4).toString("hex")}${ext}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${month}/${name}`;
}

export async function POST(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file received" }, { status: 400 });
  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_UPLOADS[ext]) return NextResponse.json({ error: "Only JPG, PNG, WebP, GIF, SVG or PDF files are allowed" }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "File is larger than 8 MB" }, { status: 400 });

  const cloud = cloudinaryConfig(await getConfig());
  try {
    const url = cloud ? await toCloudinary(file, cloud) : await toDisk(file, ext);
    return NextResponse.json({ url, storage: cloud ? "cloudinary" : "server" });
  } catch (e) {
    console.error("Upload failed", e);
    const msg = e instanceof Error ? e.message : "Upload failed";
    return NextResponse.json(
      { error: cloud ? msg : "The server couldn't save the file. Add your Cloudinary details in Admin › Integrations to store uploads there." },
      { status: 500 },
    );
  }
}
