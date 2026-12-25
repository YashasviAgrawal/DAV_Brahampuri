import Link from "next/link";
import { AlertTriangle, ArrowRight, Inbox } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { SETTING_GROUPS } from "@/lib/settings-schema";
import { formatDate } from "@/lib/utils";
import { visitorsToday } from "@/lib/analytics";
import { activeAi, getConfig } from "@/lib/config";
import { AdminHeader } from "@/components/admin/AdminHeader";

export default async function Dashboard() {
  const [notices, events, photos, faculty, faqs, enquiries, recent, saved, visitors, pendingFeedback, cfg] = await Promise.all([
    prisma.notice.count(),
    prisma.event.count(),
    prisma.galleryImage.count(),
    prisma.faculty.count(),
    prisma.faq.count(),
    prisma.enquiry.count({ where: { status: "new" } }),
    prisma.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.setting.findMany({ select: { key: true } }),
    visitorsToday(),
    prisma.testimonial.count({ where: { status: "pending" } }),
    getConfig(),
  ]);
  const st = await getSettings();
  const savedKeys = new Set(saved.map((s) => s.key));
  const toCheck = SETTING_GROUPS.flatMap((g) => g.fields.filter((f) => f.placeholder && !savedKeys.has(f.key)).map((f) => ({ group: g, field: f })));
  const ai = activeAi(cfg);
  const aiReady = Boolean(ai.apiKey);

  const cards = [
    { label: "Visitors today", value: visitors, href: "/admin/analytics" },
    { label: "New enquiries", value: enquiries, href: "/admin/enquiries", hot: enquiries > 0 },
    { label: "Reviews to approve", value: pendingFeedback, href: "/admin/feedback", hot: pendingFeedback > 0 },
    { label: "Notices", value: notices, href: "/admin/r/notices" },
    { label: "Events", value: events, href: "/admin/r/events" },
    { label: "Gallery photos", value: photos, href: "/admin/r/gallery" },
    { label: "Faculty", value: faculty, href: "/admin/r/faculty" },
    { label: "FAQs", value: faqs, href: "/admin/r/faqs" },
  ];

  return (
    <>
      <AdminHeader title={`Welcome to ${st.s("schoolShortName")}`} description="Everything on the website can be changed from here. Changes show on the site straight away." />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={`rounded-2xl border p-5 transition hover:shadow-md ${c.hot ? "border-brand-300 bg-brand-50" : "border-ink-200 bg-white"}`}>
            <p className="text-3xl font-bold text-ink-900">{c.value}</p>
            <p className="mt-1 text-sm text-ink-500">{c.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-ink-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-sans text-lg font-bold text-ink-900"><Inbox className="h-5 w-5 text-brand-500" /> Latest enquiries</h2>
            <Link href="/admin/enquiries" className="text-sm font-semibold text-brand-600">View all</Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-ink-500">No enquiries yet. Forms on the Admissions and Contact pages arrive here.</p>
          ) : (
            <ul className="divide-y divide-ink-100">
              {recent.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-semibold text-ink-900">{e.name} <span className="ml-1 rounded bg-ink-100 px-1.5 py-0.5 text-xs font-medium capitalize text-ink-600">{e.type}</span></p>
                    <p className="text-ink-500">{e.phone}{e.grade ? ` · ${e.grade}` : ""}</p>
                  </div>
                  <span className="text-xs text-ink-400">{formatDate(e.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="flex items-center gap-2 font-sans text-lg font-bold text-ink-900"><AlertTriangle className="h-5 w-5 text-amber-500" /> Please check these details</h2>
          <p className="mb-4 mt-1 text-sm text-ink-600">These were filled in from public listings and couldn&apos;t be confirmed. Open each, correct it if needed, and press Save. It leaves this list once saved.</p>
          {toCheck.length === 0 ? (
            <p className="text-sm font-semibold text-green-700">All details have been reviewed. 🎉</p>
          ) : (
            <ul className="space-y-1.5">
              {toCheck.map(({ group, field }) => (
                <li key={field.key}>
                  <Link href={`/admin/settings/${group.id}#${field.key}`} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm hover:text-brand-600">
                    <span><span className="text-ink-400">{group.label} ›</span> {field.label}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-ink-200 bg-white p-6 text-sm">
        <h2 className="font-sans text-lg font-bold text-ink-900">AI assistant</h2>
        {aiReady ? (
          <p className="mt-1 text-ink-600">The assistant is using {ai.label} ({ai.model}) and answers from the site content, the FAQs, notices and events. Change the provider or key under <Link className="font-semibold text-brand-600" href="/admin/integrations">AI &amp; uploads setup</Link>.</p>
        ) : (
          <p className="mt-1 text-ink-600">No AI key is saved yet, so the assistant is in basic mode: it uses published school records and exact FAQ matches. Add an OpenAI, Gemini or Anthropic key under <Link className="font-semibold text-brand-600" href="/admin/integrations">AI &amp; uploads setup</Link> for full answers.</p>
        )}
      </section>
    </>
  );
}
