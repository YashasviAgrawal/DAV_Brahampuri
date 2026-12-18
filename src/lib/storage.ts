import path from "node:path";

/** Folder where admin uploads are saved. Served at /uploads/... */
export function uploadDir() {
  return path.resolve(process.env.UPLOAD_DIR || "./uploads");
}

export const ALLOWED_UPLOADS: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
