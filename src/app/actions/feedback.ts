"use server";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { storePublicPhoto } from "@/lib/store-image";

export type FeedbackState = { ok: boolean; message: string } | null;

const clean = (v: FormDataEntryValue | null, max = 500) => String(v ?? "").trim().slice(0, max);

// Small in-memory guard: at most 3 reviews per hour from one connection.
const recent = new Map<string, number[]>();

export async function submitFeedback(_prev: FeedbackState, form: FormData): Promise<FeedbackState> {
  if (clean(form.get("website"))) return { ok: true, message: "Thank you!" };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  if (times.length >= 3) return { ok: false, message: "You've already sent feedback recently. Thank you!" };

  const name = clean(form.get("name"), 80);
  const relation = clean(form.get("relation"), 40) || "Parent";
  const studentClass = clean(form.get("studentClass"), 40);
  const phone = clean(form.get("phone"), 20);
  const email = clean(form.get("email"), 120);
  const quote = clean(form.get("review"), 1200);
  const rating = Math.min(5, Math.max(1, Number(form.get("rating")) || 0));

  if (!name) return { ok: false, message: "Please enter your name." };
  if (!Number(form.get("rating"))) return { ok: false, message: "Please choose a star rating." };
  if (quote.length < 10) return { ok: false, message: "Please write a few words about your experience." };
  if (phone && !/^[+\d][\d\s-]{6,18}$/.test(phone)) return { ok: false, message: "Please enter a valid phone number." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "Please enter a valid email address." };

  // Optional photo of the parent. It stays hidden until an admin approves the review.
  let photo = "";
  const file = form.get("photo");
  if (file instanceof File && file.size > 0) {
    try {
      photo = await storePublicPhoto(file, "parent");
    } catch (e) {
      return { ok: false, message: e instanceof Error ? e.message : "The photo couldn't be saved." };
    }
  }

  await prisma.testimonial.create({
    data: {
      photo,
      name,
      role: studentClass ? `${relation}, ${studentClass}` : relation,
      quote,
      rating,
      phone,
      email,
      source: "parent",
      status: "pending",
      published: false,
    },
  });
  times.push(now);
  recent.set(ip, times);
  if (recent.size > 5000) recent.clear();
  return { ok: true, message: "Thank you for your feedback! It will appear on the website once the school has reviewed it." };
}
