import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Sidebar } from "@/components/admin/Sidebar";
import { logoutAction } from "../actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const s = await requireAdmin();
  const newEnquiries = await prisma.enquiry.count({ where: { status: "new" } });
  return (
    <div className="min-h-screen bg-ink-50">
      <Sidebar name={s.name || s.email} logout={logoutAction} newEnquiries={newEnquiries} />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl p-4 md:p-8">{children}</div>
      </main>
    </div>
  );
}
