import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { cloudinaryConfig, getConfig } from "./config";
import { uploadToCloudinary } from "./cloudinary";
import { uploadDir } from "./storage";

/** Only real JPEG, PNG or WebP pictures, checked by their first bytes rather than the file name. */
function sniff(buf: Buffer): { ext: string; type: string } | null {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: ".jpg", type: "image/jpeg" };
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: ".png", type: "image/png" };
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return { ext: ".webp", type: "image/webp" };
  return null;
}

export const PUBLIC_PHOTO_MAX_BYTES = 2 * 1024 * 1024;

/**
 * Saves a photo sent by a website visitor (for example with parent feedback).
 * Goes to Cloudinary when it's set up, otherwise to the server's uploads folder,
 * and as a last resort (hosting that can't save files) is kept inline if small.
 * Returns the link, or throws with a message that can be shown to the visitor.
 */
export async function storePublicPhoto(file: File, prefix = "photo"): Promise<string> {
  if (file.size > PUBLIC_PHOTO_MAX_BYTES) throw new Error("The photo is too large. Please choose one under 2 MB.");
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniff(buf);
  if (!kind) throw new Error("Please choose a JPG, PNG or WebP photo.");

  const cloud = cloudinaryConfig(await getConfig());
  if (cloud) return uploadToCloudinary(new Blob([new Uint8Array(buf)], { type: kind.type }), { ...cloud, folder: `${cloud.folder}/feedback` });

  try {
    const month = new Date().toISOString().slice(0, 7);
    const dir = path.join(uploadDir(), month);
    await mkdir(dir, { recursive: true });
    const name = `${prefix}-${randomBytes(6).toString("hex")}${kind.ext}`;
    await writeFile(path.join(dir, name), buf);
    return `/uploads/${month}/${name}`;
  } catch {
    if (buf.length <= 400 * 1024) return `data:${kind.type};base64,${buf.toString("base64")}`;
    throw new Error("The photo couldn't be saved. Please try a smaller photo.");
  }
}
