import { Mail, Phone, Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDate, telHref } from "@/lib/utils";
import { deleteEnquiry, setEnquiryStatus } from "../../actions";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { SubmitButton } from "@/components/admin/SubmitButton";

const FILTERS = ["all", "new", "contacted", "closed"] as const;

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ status?: string; type?: string }> }) {
  const { status = "all", type = "all" } = await searchParams;
  const where: { status?: string; type?: string } = {};
  if (status !== "all") where.status = status;
  if (type !== "all") where.type = type;
  const list = await prisma.enquiry.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 });

  const link = (s: string, t: string) => `/admin/enquiries?status=${s}&type=${t}`;
  return (
    <>
      <AdminHeader title="Enquiries" description="Messages from the Admissions and Contact forms. Mark each one when you've called back." />
      <div className="mb-6 flex flex-wrap gap-2 text-sm">
        {FILTERS.map((s) => (
          <a key={s} href={link(s, type)} className={`rounded-full px-4 py-1.5 font-semibold capitalize ${status === s ? "bg-ink-900 text-white" : "bg-white text-ink-600"}`}>{s}</a>
        ))}
        <span className="mx-2 border-l border-ink-200" />
        {["all", "admission", "contact"].map((t) => (
          <a key={t} href={link(status, t)} className={`rounded-full px-4 py-1.5 font-semibold capitalize ${type === t ? "bg-brand-500 text-white" : "bg-white text-ink-600"}`}>{t}</a>
        ))}
      </div>
      {list.length === 0 && <div className="rounded-2xl border border-dashed border-ink-300 bg-white p-12 text-center text-ink-500">No enquiries here.</div>}
      <div className="space-y-4">
        {list.map((e) => (
          <article key={e.id} className="rounded-2xl border border-ink-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold text-ink-900">
                  {e.name}
                  <span className="ml-2 rounded bg-ink-100 px-2 py-0.5 text-xs font-medium capitalize text-ink-600">{e.type}</span>
                  {e.status === "new" && <span className="ml-1 rounded bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-700">New</span>}
                </p>
                <p className="mt-1 flex flex-wrap gap-4 text-sm text-ink-600">
                  <a href={telHref(e.phone)} className="flex items-center gap-1 hover:text-brand-600"><Phone className="h-3.5 w-3.5" /> {e.phone}</a>
                  {e.email && <a href={`mailto:${e.email}`} className="flex items-center gap-1 hover:text-brand-600"><Mail className="h-3.5 w-3.5" /> {e.email}</a>}
                </p>
              </div>
              <p className="text-xs text-ink-400">{formatDate(e.createdAt, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}</p>
            </div>
            {(e.studentName || e.grade) && <p className="mt-3 text-sm text-ink-700"><b>Student:</b> {e.studentName || "—"} {e.grade && <>· <b>Class:</b> {e.grade}</>}</p>}
            {e.message && <p className="mt-2 whitespace-pre-line rounded-lg bg-ink-50 p-3 text-sm text-ink-700">{e.message}</p>}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <form action={setEnquiryStatus.bind(null, e.id)} className="flex items-center gap-2">
                <select name="status" defaultValue={e.status} className="input !w-auto !py-1.5 text-sm">
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="closed">Closed</option>
                </select>
                <SubmitButton className="!px-4 !py-1.5 text-sm" pendingText="…">Update</SubmitButton>
              </form>
              <form action={deleteEnquiry.bind(null, e.id)}>
                <SubmitButton className="!bg-transparent !px-2 !py-1.5 !text-red-600 hover:!bg-red-50" pendingText="…" confirm="Delete this enquiry?">
                  <Trash2 className="h-4 w-4" />
                </SubmitButton>
              </form>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
