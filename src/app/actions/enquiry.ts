"use server";
import { prisma } from "@/lib/db";

export type EnquiryState = { ok: boolean; message: string } | null;

const clean = (v: FormDataEntryValue | null, max = 500) => String(v ?? "").trim().slice(0, max);

export async function submitEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  // Simple spam trap: real visitors never fill the hidden "website" field.
  if (clean(form.get("website"))) return { ok: true, message: "Thank you!" };

  const type = clean(form.get("type")) === "admission" ? "admission" : "contact";
  const name = clean(form.get("name"), 120);
  const phone = clean(form.get("phone"), 20);
  const email = clean(form.get("email"), 120);
  const message = clean(form.get("message"), 2000);

  if (!name) return { ok: false, message: "Please enter your name." };
  if (!/^[+\d][\d\s-]{6,18}$/.test(phone)) return { ok: false, message: "Please enter a valid phone number." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "Please enter a valid email address." };

  await prisma.enquiry.create({
    data: {
      type,
      name,
      phone,
      email,
      message,
      studentName: clean(form.get("studentName"), 120),
      grade: clean(form.get("grade"), 40),
    },
  });
  return {
    ok: true,
    message: type === "admission" ? "Thank you! Our admissions team will call you shortly." : "Thank you! Your message has been sent to the school office.",
  };
}
