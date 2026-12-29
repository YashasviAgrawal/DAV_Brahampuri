import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "./db";
import { model } from "./models";
import { RESOURCES } from "./resources";
import { encodeSetting, loadSettings } from "./settings";
import { cloudinaryConfig, getConfig } from "./config";
import { SETTING_GROUPS } from "./settings-schema";
import { ALLOWED_UPLOADS, uploadDir } from "./storage";
import { isCloudinaryUrl, uploadToCloudinary, type CloudinaryCreds } from "./cloudinary";

/** One place on the site where an image link is stored. */
type Ref =
  | { kind: "row"; model: (typeof RESOURCES)[number]["model"]; id: number; field: string; url: string }
  | { kind: "setting"; key: string; url: string }
  | { kind: "settingRow"; key: string; index: number; field: string; url: string };

const IMAGE_EXT = /\.(jpe?g|png|webp|gif|svg|avif)(\?|$)/i;

/** Links worth moving: anything not already on Cloudinary that is an image, or a file uploaded to this server. */
function movable(url: string | undefined | null): url is string {
  if (!url || typeof url !== "string") return false;
  const u = url.trim();
  if (!u || isCloudinaryUrl(u)) return false;
  if (/^data:image\/(jpeg|png|webp);base64,/.test(u)) return true; // photos kept inline when the server couldn't save files
  if (u.startsWith("/uploads/")) return true;
  if (u.startsWith("/")) return IMAGE_EXT.test(u);
  if (!/^https?:\/\//i.test(u)) return false;
  return IMAGE_EXT.test(u) || /output-format=(webp|png|jpe?g)/i.test(u);
}

/** Every image link stored in the database and in the site settings (defaults included). */
export async function findImageRefs(): Promise<Ref[]> {
  const refs: Ref[] = [];
  for (const res of RESOURCES) {
    const fields = res.fields.filter((f) => f.type === "image").map((f) => f.name);
    if (!fields.length) continue;
    const rows = await model(res.model).findMany();
    for (const row of rows) for (const field of fields) if (movable(row[field] as string)) refs.push({ kind: "row", model: res.model, id: row.id, field, url: String(row[field]).trim() });
  }
  const st = await loadSettings();
  for (const group of SETTING_GROUPS) {
    for (const f of group.fields) {
      if (f.type === "image" && movable(st.s(f.key))) refs.push({ kind: "setting", key: f.key, url: st.s(f.key).trim() });
      if (f.type === "list" && f.fields?.some((sf) => sf.type === "image")) {
        const imageFields = f.fields.filter((sf) => sf.type === "image").map((sf) => sf.name);
        st.rows(f.key).forEach((row, index) => {
          for (const field of imageFields) if (movable(row[field])) refs.push({ kind: "settingRow", key: f.key, index, field, url: row[field].trim() });
        });
      }
    }
  }
  return refs;
}

/** Reads a site-relative file (/uploads/… or a file in /public) from disk, if it's there. */
async function readLocal(url: string): Promise<Blob | null> {
  const clean = decodeURIComponent(url.split("?")[0]);
  const ext = path.extname(clean).toLowerCase();
  const type = ALLOWED_UPLOADS[ext];
  if (!type) return null;
  const candidates = clean.startsWith("/uploads/")
    ? [path.resolve(uploadDir(), clean.slice("/uploads/".length))]
    : [path.resolve(process.cwd(), "public", clean.slice(1))];
  for (const file of candidates) {
    const root = clean.startsWith("/uploads/") ? uploadDir() : path.resolve(process.cwd(), "public");
    if (!file.startsWith(root + path.sep)) continue;
    try {
      return new Blob([new Uint8Array(await readFile(file))], { type });
    } catch {}
  }
  return null;
}

async function moveOne(url: string, c: CloudinaryCreds, origin: string) {
  const inline = url.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (inline) return uploadToCloudinary(new Blob([new Uint8Array(Buffer.from(inline[2], "base64"))], { type: inline[1] }), c);
  if (/^https?:\/\//i.test(url)) return uploadToCloudinary(url, c); // Cloudinary fetches it itself
  const local = await readLocal(url);
  if (local) return uploadToCloudinary(local, c);
  // Not on this server's disk (for example on serverless hosting): let Cloudinary fetch it from the live site.
  return uploadToCloudinary(new URL(url, origin).toString(), c);
}

/**
 * Moves up to `batch` distinct images to Cloudinary and rewrites every link that pointed to them.
 * Call repeatedly until `remaining` is 0. Links in `skip` (earlier failures) are left alone.
 */
export async function migrateBatch(c: CloudinaryCreds, origin: string, skip: string[], batch = 6) {
  const refs = await findImageRefs();
  const skipSet = new Set(skip);
  const pending = [...new Set(refs.map((r) => r.url))].filter((u) => !skipSet.has(u));
  const todo = pending.slice(0, batch);

  const moved = new Map<string, string>();
  const failed: { url: string; error: string }[] = [];
  await Promise.all(
    todo.map(async (url) => {
      try {
        moved.set(url, await moveOne(url, c, origin));
      } catch (e) {
        failed.push({ url, error: e instanceof Error ? e.message : String(e) });
      }
    }),
  );

  // Rewrite references
  const settingsTouched = new Map<string, unknown>();
  const st = await loadSettings();
  for (const r of refs) {
    const to = moved.get(r.url);
    if (!to) continue;
    if (r.kind === "row") await model(r.model).update({ where: { id: r.id }, data: { [r.field]: to } });
    else if (r.kind === "setting") settingsTouched.set(r.key, to);
    else {
      const rows = (settingsTouched.get(r.key) as Record<string, string>[] | undefined) ?? st.rows(r.key).map((x) => ({ ...x }));
      if (rows[r.index]) rows[r.index][r.field] = to;
      settingsTouched.set(r.key, rows);
    }
  }
  for (const [key, value] of settingsTouched) {
    const v = encodeSetting(value);
    await prisma.setting.upsert({ where: { key }, create: { key, value: v }, update: { value: v } });
  }

  return { moved: moved.size, failed, remaining: Math.max(0, pending.length - todo.length) };
}

// ---------- Automatic move ----------
// Once Cloudinary details are saved, the site moves existing images by itself in the
// background (after saving the details, and on later admin page visits until done).

const FAILED_KEY = "cloudinaryMoveFailed";
let running = false;

async function readFailed(): Promise<Record<string, string>> {
  const row = await prisma.appConfig.findUnique({ where: { key: FAILED_KEY } });
  try {
    return row ? (JSON.parse(row.value) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

async function saveFailed(failed: Record<string, string>) {
  const value = JSON.stringify(failed);
  await prisma.appConfig.upsert({ where: { key: FAILED_KEY }, create: { key: FAILED_KEY, value }, update: { value } });
}

/** Forget earlier failures so they're tried again (used when the Cloudinary details change). */
export async function resetImageMoveFailures() {
  await prisma.appConfig.deleteMany({ where: { key: FAILED_KEY } });
}

export async function autoMoveImages(origin: string, budgetMs = 20_000) {
  if (running) return;
  running = true;
  try {
    const c = cloudinaryConfig(await getConfig());
    if (!c) return;
    const failed = await readFailed();
    const deadline = Date.now() + budgetMs;
    while (Date.now() < deadline) {
      const r = await migrateBatch(c, origin, Object.keys(failed));
      for (const f of r.failed) failed[f.url] = f.error;
      if (r.failed.length) await saveFailed(failed);
      if (r.remaining === 0) break;
    }
  } catch (e) {
    console.error("Automatic image move to Cloudinary stopped", e);
  } finally {
    running = false;
  }
}

/** For the admin page: how many images still need moving and which ones failed. */
export async function imageMoveStatus() {
  const [refs, failed] = await Promise.all([findImageRefs(), readFailed()]);
  const pending = new Set(refs.map((r) => r.url));
  const stillFailing = Object.entries(failed).filter(([url]) => pending.has(url));
  return { waiting: pending.size - stillFailing.length, failed: stillFailing.map(([url, error]) => ({ url, error })) };
}
