"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { bcrypt, login, logout, requireAdmin } from "@/lib/auth";
import { model } from "@/lib/models";
import { getResource } from "@/lib/resources";
import { SETTING_GROUPS } from "@/lib/settings-schema";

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
    else if (f.type === "number") data[f.name] = Number(raw) || 0;
    else if (f.type === "date") {
      const d = raw ? new Date(String(raw)) : new Date();
      data[f.name] = isNaN(d.getTime()) ? new Date() : d;
    } else {
      const v = String(raw ?? "").trim();
      if (f.required && !v) throw new Error(`${f.label} is required`);
      data[f.name] = v;
    }
  }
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
  await model(res.model).update({ where: { id }, data: { published } });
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
