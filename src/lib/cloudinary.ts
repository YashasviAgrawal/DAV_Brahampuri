import "server-only";
import { createHash } from "node:crypto";
import type { cloudinaryConfig } from "./config";

export type CloudinaryCreds = NonNullable<ReturnType<typeof cloudinaryConfig>>;

export const isCloudinaryUrl = (url: string) => /^https:\/\/res\.cloudinary\.com\//i.test(url);

/**
 * Signed upload to Cloudinary's REST API.
 * `file` is either the file itself, or a public https link that Cloudinary fetches on its own.
 */
export async function uploadToCloudinary(file: Blob | string, c: CloudinaryCreds): Promise<string> {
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
