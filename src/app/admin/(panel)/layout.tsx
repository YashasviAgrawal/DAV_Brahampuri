import type { Metadata } from "next";
import { headers } from "next/headers";
import { after } from "next/server";
import { prisma } from "@/lib/db";
import { autoMoveImages } from "@/lib/image-migration";
import { requireAdmin } from "@/lib/auth";
import { Sidebar } from "@/components/admin/Sidebar";
import { logoutAction } from "../actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const s = await requireAdmin();
  const [newEnquiries, pendingFeedback] = await Promise.all([
    prisma.enquiry.count({ where: { status: "new" } }),
    prisma.testimonial.count({ where: { status: "pending" } }),
  ]);
  // Keep moving any images that aren't on Cloudinary yet (does nothing until Cloudinary is set up).
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  after(() => autoMoveImages(origin));
  return (
    <div className="min-h-screen bg-ink-50">
      <Sidebar name={s.name || s.email} logout={logoutAction} newEnquiries={newEnquiries} pendingFeedback={pendingFeedback} />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl p-4 md:p-8">{children}</div>
      </main>
    </div>
  );
}
