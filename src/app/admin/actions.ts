"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { after } from "next/server";
import { autoMoveImages, resetImageMoveFailures } from "@/lib/image-migration";
import { prisma } from "@/lib/db";
import { bcrypt, login, logout, requireAdmin } from "@/lib/auth";
import { model } from "@/lib/models";
import { getResource } from "@/lib/resources";
import { SETTING_GROUPS } from "@/lib/settings-schema";
import { CONFIG_FIELDS, activeAi, cloudinaryConfig, getConfig } from "@/lib/config";
import { describeAiError, streamReply } from "@/lib/ai";

export async function loginAction(_prev: { error?: string } | undefined, form: FormData) {
  const email = String(form.get("email") || "");
  const password = String(form.get("password") || "");
  if (!email || !password) return { error: "Enter your email and password." };
  // small delay to slow down password guessing
  await new Promise((r) => setTimeout(r, 400));
  if (!(await login(email, password))) return { error: "Wrong email or password." };
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

export async function saveSettings(groupId: string, form: FormData) {
  await requireAdmin();
  const group = SETTING_GROUPS.find((g) => g.id === groupId);
  if (!group) throw new Error("Unknown settings group");
  for (const f of group.fields) {
    let value: string;
    if (f.type === "boolean") value = form.get(f.key) === "on" ? "true" : "false";
    else if (f.type === "list") {
      const raw = String(form.get(f.key) ?? "[]");
      try {
        value = JSON.stringify(JSON.parse(raw));
      } catch {
        value = "[]";
      }
    } else value = String(form.get(f.key) ?? "").trim();
    await prisma.setting.upsert({ where: { key: f.key }, create: { key: f.key, value }, update: { value } });
  }
  revalidatePath("/", "layout");
  redirect(`/admin/settings/${groupId}?saved=1`);
}

function coerce(slug: string, form: FormData) {
  const res = getResource(slug);
  if (!res) throw new Error("Unknown collection");
  const data: Record<string, unknown> = {};
  for (const f of res.fields) {
    const raw = form.get(f.name);
    if (f.type === "boolean") data[f.name] = raw === "on";
    else if (f.type === "number" || (f.type === "select" && f.name === "rating")) data[f.name] = Number(raw) || 0;
    else if (f.type === "date") {
      const d = raw ? new Date(String(raw)) : new Date();
      data[f.name] = isNaN(d.getTime()) ? new Date() : d;
    } else {
      const v = String(raw ?? "").trim();
      if (f.required && !v) throw new Error(`${f.label} is required`);
      data[f.name] = v;
    }
  }
  // A testimonial the admin publishes counts as approved.
  if (res.model === "testimonial" && data.published) data.status = "approved";
  return { res, data };
}

export async function saveItem(slug: string, id: string, form: FormData) {
  await requireAdmin();
  const { res, data } = coerce(slug, form);
  if (id === "new") await model(res.model).create({ data });
  else await model(res.model).update({ where: { id: Number(id) }, data });
  revalidatePath("/", "layout");
  redirect(`/admin/r/${slug}?saved=1`);
}

export async function deleteItem(slug: string, id: number) {
  await requireAdmin();
  const res = getResource(slug);
  if (!res) throw new Error("Unknown collection");
  await model(res.model).delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect(`/admin/r/${slug}?saved=1`);
}

export async function togglePublished(slug: string, id: number, published: boolean) {
  await requireAdmin();
  const res = getResource(slug);
  if (!res) throw new Error("Unknown collection");
  await model(res.model).update({ where: { id }, data: res.model === "testimonial" && published ? { published, status: "approved" } : { published } });
  revalidatePath("/", "layout");
}

export async function moderateFeedback(id: number, decision: "approve" | "reject" | "delete") {
  await requireAdmin();
  if (decision === "delete") await prisma.testimonial.delete({ where: { id } });
  else
    await prisma.testimonial.update({
      where: { id },
      data: decision === "approve" ? { status: "approved", published: true } : { status: "rejected", published: false },
    });
  revalidatePath("/", "layout");
}

export async function setEnquiryStatus(id: number, form: FormData) {
  await requireAdmin();
  const status = String(form.get("status"));
  if (!["new", "contacted", "closed"].includes(status)) return;
  await prisma.enquiry.update({ where: { id }, data: { status } });
  revalidatePath("/admin", "layout");
}

export async function deleteEnquiry(id: number) {
  await requireAdmin();
  await prisma.enquiry.delete({ where: { id } });
  revalidatePath("/admin", "layout");
}

export async function changePassword(_prev: { error?: string; ok?: boolean } | undefined, form: FormData) {
  const s = await requireAdmin();
  const current = String(form.get("current") || "");
  const next = String(form.get("next") || "");
  const confirm = String(form.get("confirm") || "");
  const name = String(form.get("name") || "").trim();
  const user = await prisma.adminUser.findUnique({ where: { id: s.uid } });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) return { error: "Your current password is wrong." };
  const data: { name?: string; passwordHash?: string } = {};
  if (name) data.name = name;
  if (next) {
    if (next.length < 8) return { error: "New password must be at least 8 characters." };
    if (next !== confirm) return { error: "The two new passwords don't match." };
    data.passwordHash = await bcrypt.hash(next, 10);
  }
  await prisma.adminUser.update({ where: { id: user.id }, data });
  return { ok: true };
}

export async function addAdmin(_prev: { error?: string; ok?: boolean } | undefined, form: FormData) {
  await requireAdmin();
  const email = String(form.get("email") || "").trim().toLowerCase();
  const name = String(form.get("name") || "").trim() || "Admin";
  const password = String(form.get("password") || "");
  if (!/^[^@\s]+@[^@\s]+$/.test(email)) return { error: "Enter a valid email." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (await prisma.adminUser.findUnique({ where: { email } })) return { error: "An admin with that email already exists." };
  await prisma.adminUser.create({ data: { email, name, passwordHash: await bcrypt.hash(password, 10) } });
  revalidatePath("/admin/account");
  return { ok: true };
}

export async function removeAdmin(id: number) {
  const s = await requireAdmin();
  if (id === s.uid) return;
  await prisma.adminUser.delete({ where: { id } });
  revalidatePath("/admin/account");
}

// ---------- Integrations (AI provider + Cloudinary) ----------

export async function saveConfig(form: FormData) {
  await requireAdmin();
  for (const f of CONFIG_FIELDS) {
    if (!form.has(f.key) && !form.has(`${f.key}__clear`)) continue;
    let value = String(form.get(f.key) ?? "").trim();
    if (f.secret) {
      if (form.get(`${f.key}__clear`) === "on") value = "";
      else if (!value) continue; // empty secret box = keep the saved key
    }
    await prisma.appConfig.upsert({ where: { key: f.key }, create: { key: f.key, value }, update: { value } });
  }
  // New Cloudinary details: retry anything that failed before, and start moving existing images.
  if (CONFIG_FIELDS.some((f) => f.key.startsWith("cloudinary") && form.has(f.key) && (!f.secret || String(form.get(f.key) ?? "").trim()))) {
    await resetImageMoveFailures();
  }
  const origin = await siteOrigin();
  after(() => autoMoveImages(origin));
  revalidatePath("/", "layout");
  redirect("/admin/integrations?saved=1");
}

export async function testAi(): Promise<{ ok: boolean; message: string }> {
  await requireAdmin();
  const ai = activeAi(await getConfig());
  if (!ai.apiKey) return { ok: false, message: `No API key is saved for ${ai.label}.` };
  try {
    let out = "";
    for await (const t of streamReply(ai, "You are a connection test. Reply with exactly: OK", [{ role: "user", content: "Say OK" }], { maxTokens: 256 })) out += t;
    return { ok: true, message: `${ai.label} (${ai.model}) is working. It replied: "${out.trim().slice(0, 60) || "(empty reply)"}"` };
  } catch (e) {
    return { ok: false, message: describeAiError(e) };
  }
}

export async function testCloudinary(): Promise<{ ok: boolean; message: string }> {
  await requireAdmin();
  const c = cloudinaryConfig(await getConfig());
  if (!c) return { ok: false, message: "Cloud name, API key and API secret are all needed." };
  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(c.cloudName)}/usage`, {
      headers: { Authorization: `Basic ${Buffer.from(`${c.apiKey}:${c.apiSecret}`).toString("base64")}` },
    });
    if (res.ok) return { ok: true, message: "Cloudinary is connected. New uploads will be stored there." };
    if (res.status === 401) return { ok: false, message: "Cloudinary rejected the API key or secret." };
    if (res.status === 404) return { ok: false, message: "Cloudinary doesn't know that cloud name." };
    return { ok: false, message: `Cloudinary answered with an error (${res.status}).` };
  } catch {
    return { ok: false, message: "Couldn't reach Cloudinary from the server." };
  }
}


async function siteOrigin() {
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
}

// ---------- Bulk staff update ----------
export type BulkStaffRow = { name: string; designation: string; qualification: string; department: string; photo: string };

export async function bulkSaveStaff(rows: BulkStaffRow[], hideOthers: boolean): Promise<{ ok: boolean; created: number; updated: number; hidden: number; message?: string }> {
  await requireAdmin();
  if (!Array.isArray(rows) || rows.length === 0) return { ok: false, created: 0, updated: 0, hidden: 0, message: "No staff rows to save." };
  if (rows.length > 500) return { ok: false, created: 0, updated: 0, hidden: 0, message: "Please upload at most 500 staff at a time." };
  const s = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);
  const existing = await prisma.faculty.findMany();
  const byName = new Map(existing.map((f) => [f.name.trim().toLowerCase(), f]));
  const seen = new Set<number>();
  let created = 0;
  let updated = 0;
  for (const [i, raw] of rows.entries()) {
    const name = s(raw?.name, 120);
    if (!name) continue;
    const data = {
      designation: s(raw.designation, 120),
      qualification: s(raw.qualification),
      department: s(raw.department, 120),
      photo: s(raw.photo, 2000),
      sortOrder: (i + 1) * 10,
      published: true,
    };
    const match = byName.get(name.toLowerCase());
    if (match) {
      // A blank cell keeps what's already saved; the sheet's order always applies.
      await prisma.faculty.update({
        where: { id: match.id },
        data: {
          sortOrder: data.sortOrder,
          published: true,
          ...(data.designation && { designation: data.designation }),
          ...(data.qualification && { qualification: data.qualification }),
          ...(data.department && { department: data.department }),
          ...(data.photo && { photo: data.photo }),
        },
      });
      seen.add(match.id);
      updated++;
    } else {
      const row = await prisma.faculty.create({ data: { name, ...data } });
      byName.set(name.toLowerCase(), row);
      seen.add(row.id);
      created++;
    }
  }
  let hidden = 0;
  if (hideOthers) {
    const res = await prisma.faculty.updateMany({ where: { id: { notIn: [...seen] }, published: true }, data: { published: false } });
    hidden = res.count;
  }
  revalidatePath("/", "layout");
  return { ok: true, created, updated, hidden };
}
