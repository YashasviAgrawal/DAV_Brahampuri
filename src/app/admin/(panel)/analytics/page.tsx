import Link from "next/link";
import { getAnalytics } from "@/lib/analytics";
import { AdminHeader } from "@/components/admin/AdminHeader";

const PAGE_NAMES: Record<string, string> = {
  "/": "Home", "/about": "About", "/academics": "Academics", "/admissions": "Admissions", "/facilities": "Facilities",
  "/gallery": "Gallery", "/news": "News & Events", "/faculty": "Faculty", "/faqs": "FAQs", "/contact": "Contact",
  "/mandatory-disclosure": "Mandatory Disclosure", "/feedback": "Parent Feedback",
};
const PERIODS = [7, 30, 90];

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const { days: d } = await searchParams;
  const days = PERIODS.includes(Number(d)) ? Number(d) : 30;
  const a = await getAnalytics(days);
  const max = Math.max(1, ...a.daily.map((x) => x.views));
  const fmtDay = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const totalDevices = a.devices.reduce((s, [, n]) => s + n, 0) || 1;
  const labelEvery = days <= 7 ? 1 : days <= 30 ? 5 : 15;

  const stats = [
    { label: "Visitors today", value: a.todayVisitors, sub: `${a.todayViews} page views` },
    { label: `Visitors, last ${days} days`, value: a.visitors, sub: `${a.views} page views` },
    { label: "Pages per visitor", value: a.pagesPerVisitor.toFixed(1), sub: `last ${days} days` },
    { label: "All-time visitors", value: a.allTimeVisitors, sub: `${a.allTimeViews} page views` },
  ];

  return (
    <>
      <AdminHeader title="Visitor analytics" description="How many people visit the website and what they look at. A visitor is one browser; returning visitors are counted once per period. Search engine bots are not counted." />
      <div className="mb-6 flex gap-2 text-sm">
        {PERIODS.map((p) => (
          <Link key={p} href={`/admin/analytics?days=${p}`} className={`rounded-full px-4 py-1.5 font-semibold ${p === days ? "bg-ink-900 text-white" : "bg-white text-ink-600"}`}>Last {p} days</Link>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-ink-200 bg-white p-5">
            <p className="text-3xl font-bold text-ink-900">{s.value}</p>
            <p className="mt-1 text-sm font-semibold text-ink-700">{s.label}</p>
            <p className="text-xs text-ink-400">{s.sub}</p>
          </div>
        ))}
      </div>

      <section className="mt-6 rounded-2xl border border-ink-200 bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-sans text-lg font-bold text-ink-900">Daily traffic</h2>
          <div className="flex gap-4 text-xs text-ink-500">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-brand-200" /> Page views</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-brand-500" /> Visitors</span>
          </div>
        </div>
        <div className="flex h-56 items-end gap-[2px] border-b border-ink-200">
          {a.daily.map((x) => (
            <div key={x.date} className="group relative flex h-full flex-1 items-end" title={`${fmtDay(x.date)}: ${x.visitors} visitors, ${x.views} page views`}>
              <div className="relative w-full rounded-t bg-brand-200" style={{ height: `${(x.views / max) * 100}%` }}>
                <div className="absolute inset-x-0 bottom-0 rounded-t bg-brand-500" style={{ height: x.views ? `${(x.visitors / x.views) * 100}%` : 0 }} />
              </div>
              <span className="pointer-events-none absolute -top-8 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink-900 px-2 py-1 text-[11px] text-white group-hover:block">
                {fmtDay(x.date)}: {x.visitors} / {x.views}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-[2px] text-[10px] text-ink-400">
          {a.daily.map((x, i) => (
            <span key={x.date} className="flex-1 truncate text-center">{i % labelEvery === 0 || i === a.daily.length - 1 ? fmtDay(x.date) : ""}</span>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Table title="Most viewed pages" rows={a.topPages.map(([p, n]) => [PAGE_NAMES[p] ?? p, n])} unit="views" />
        <Table title="Where visitors came from" rows={a.topReferrers} unit="visitors" />
        <section className="rounded-2xl border border-ink-200 bg-white p-6">
          <h2 className="mb-4 font-sans text-lg font-bold text-ink-900">Devices</h2>
          {a.devices.length === 0 && <p className="text-sm text-ink-500">No visits yet.</p>}
          <div className="space-y-3">
            {a.devices.map(([d, n]) => (
              <div key={d}>
                <div className="mb-1 flex justify-between text-sm"><span className="font-medium capitalize text-ink-700">{d}</span><span className="text-ink-500">{Math.round((n / totalDevices) * 100)}%</span></div>
                <div className="h-2 rounded-full bg-ink-100"><div className="h-2 rounded-full bg-brand-500" style={{ width: `${(n / totalDevices) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function Table({ title, rows, unit }: { title: string; rows: [string, number][]; unit: string }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section className="rounded-2xl border border-ink-200 bg-white p-6">
      <h2 className="mb-4 font-sans text-lg font-bold text-ink-900">{title}</h2>
      {rows.length === 0 && <p className="text-sm text-ink-500">No visits yet.</p>}
      <ul className="space-y-2">
        {rows.map(([label, n]) => (
          <li key={label} className="relative overflow-hidden rounded-lg px-3 py-2 text-sm">
            <span className="absolute inset-y-0 left-0 bg-brand-50" style={{ width: `${(n / max) * 100}%` }} />
            <span className="relative flex justify-between gap-3"><span className="truncate text-ink-700">{label}</span><span className="font-semibold text-ink-900">{n} <span className="font-normal text-ink-400">{unit}</span></span></span>
          </li>
        ))}
      </ul>
    </section>
  );
}
