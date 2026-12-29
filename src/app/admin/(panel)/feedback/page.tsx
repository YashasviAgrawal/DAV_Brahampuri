import { Avatar } from "@/components/site/Avatar";
import Link from "next/link";
import { Check, Mail, Phone, Trash2, X } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDate, telHref } from "@/lib/utils";
import { moderateFeedback } from "../../actions";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Stars } from "@/components/site/Stars";

const TABS = [
  { id: "pending", label: "Waiting for approval" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
];

export default async function FeedbackAdmin({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "pending" } = await searchParams;
  const status = TABS.some((t) => t.id === tab) ? tab : "pending";
  const [items, counts] = await Promise.all([
    prisma.testimonial.findMany({ where: { source: "parent", status }, orderBy: { createdAt: "desc" }, take: 200 }),
    prisma.testimonial.groupBy({ by: ["status"], where: { source: "parent" }, _count: true }),
  ]);
  const count = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <>
      <AdminHeader title="Parent feedback" description="Reviews sent from the Parent Feedback page. Approve one to show it in the testimonials on the website." />
      <div className="mb-6 flex flex-wrap gap-2 text-sm">
        {TABS.map((t) => (
          <Link key={t.id} href={`/admin/feedback?tab=${t.id}`} className={`rounded-full px-4 py-1.5 font-semibold ${status === t.id ? "bg-ink-900 text-white" : "bg-white text-ink-600"}`}>
            {t.label} ({count(t.id)})
          </Link>
        ))}
      </div>
      {items.length === 0 && <div className="rounded-2xl border border-dashed border-ink-300 bg-white p-12 text-center text-ink-500">Nothing here.</div>}
      <div className="space-y-4">
        {items.map((t) => (
          <article key={t.id} className="rounded-2xl border border-ink-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-4">
                <Avatar src={t.photo} name={t.name} className="h-16 w-16 text-lg" />
                <div>
                <Stars value={t.rating} />
                <p className="mt-1 font-bold text-ink-900">{t.name} <span className="font-medium text-ink-500">· {t.role}</span></p>
                <p className="mt-1 flex flex-wrap gap-4 text-xs text-ink-500">
                  {t.phone && <a href={telHref(t.phone)} className="flex items-center gap-1 hover:text-brand-600"><Phone className="h-3 w-3" /> {t.phone}</a>}
                  {t.email && <a href={`mailto:${t.email}`} className="flex items-center gap-1 hover:text-brand-600"><Mail className="h-3 w-3" /> {t.email}</a>}
                </p>
                {t.photo && <a href={t.photo} target="_blank" rel="noreferrer" className="text-xs font-semibold text-brand-600 underline">Open photo</a>}
                </div>
              </div>
              <p className="text-xs text-ink-400">{formatDate(t.createdAt)}</p>
            </div>
            <p className="mt-3 whitespace-pre-line rounded-lg bg-ink-50 p-3 text-sm text-ink-700">{t.quote}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {t.status !== "approved" && (
                <form action={moderateFeedback.bind(null, t.id, "approve")}>
                  <SubmitButton className="!bg-green-600 !px-4 !py-1.5 text-sm hover:!bg-green-700" pendingText="…"><Check className="h-4 w-4" /> Approve & publish</SubmitButton>
                </form>
              )}
              {t.status !== "rejected" && (
                <form action={moderateFeedback.bind(null, t.id, "reject")}>
                  <SubmitButton className="!bg-ink-700 !px-4 !py-1.5 text-sm hover:!bg-ink-800" pendingText="…"><X className="h-4 w-4" /> {t.status === "approved" ? "Unpublish" : "Reject"}</SubmitButton>
                </form>
              )}
              <form action={moderateFeedback.bind(null, t.id, "delete")}>
                <SubmitButton className="!bg-transparent !px-3 !py-1.5 text-sm !text-red-600 hover:!bg-red-50" pendingText="…" confirm="Delete this review?"><Trash2 className="h-4 w-4" /></SubmitButton>
              </form>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
