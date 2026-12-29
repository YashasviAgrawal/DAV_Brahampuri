import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { getResource } from "@/lib/resources";
import { model } from "@/lib/models";
import { formatDate } from "@/lib/utils";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { SavedToast } from "@/components/admin/Toast";
import { PublishToggle } from "@/components/admin/PublishToggle";

function show(v: unknown) {
  if (v instanceof Date) return formatDate(v);
  return v === null || v === undefined ? "" : String(v);
}

export default async function ResourceList({ params, searchParams }: { params: Promise<{ resource: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { resource } = await params;
  const { saved } = await searchParams;
  const res = getResource(resource);
  if (!res) notFound();
  const rows = await model(res.model).findMany({ where: res.where, orderBy: res.orderBy });

  return (
    <>
      <AdminHeader title={res.label} description={res.description} action={{ href: `/admin/r/${res.slug}/new`, label: `+ Add ${res.singular.toLowerCase()}` }} />
      {res.slug === "faculty" && (
        <Link href="/admin/staff-bulk" className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-5 py-4 text-sm hover:bg-brand-100">
          <span><b className="text-ink-900">Bulk add or update staff</b> <span className="text-ink-600">from a spreadsheet, with photos, in your own order.</span></span>
          <span className="font-semibold text-brand-700">Open</span>
        </Link>
      )}
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-300 bg-white p-12 text-center text-ink-500">Nothing here yet.</div>
      ) : (
        <div className={res.imageField ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-200 bg-white"}>
          {rows.map((r) => {
            const title = show(r[res.titleField]) || "(untitled)";
            const sub = res.subtitleField ? show(r[res.subtitleField]) : "";
            const img = res.imageField ? String(r[res.imageField] || "") : "";
            const thumb = res.slug === "gallery" ? String(r.thumbUrl || "") || img : img;
            const published = r.published !== false;
            if (res.imageField)
              return (
                <div key={r.id} className={`overflow-hidden rounded-2xl border bg-white ${published ? "border-ink-200" : "border-dashed border-ink-300 opacity-70"}`}>
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumb} alt="" className="aspect-video w-full bg-ink-100 object-cover" loading="lazy" />
                  ) : (
                    <div className="flex aspect-video items-center justify-center bg-ink-100 text-sm text-ink-400">No image</div>
                  )}
                  <div className="flex items-start justify-between gap-2 p-4">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink-900">{title}</p>
                      {sub && <p className="truncate text-xs text-ink-500">{sub}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <PublishToggle slug={res.slug} id={r.id} published={published} />
                      <Link href={`/admin/r/${res.slug}/${r.id}`} className="rounded-lg p-2 text-ink-500 hover:bg-ink-100" aria-label="Edit"><Pencil className="h-4 w-4" /></Link>
                    </div>
                  </div>
                </div>
              );
            return (
              <div key={r.id} className={`flex items-center justify-between gap-3 px-5 py-4 ${published ? "" : "opacity-60"}`}>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink-900">{title}</p>
                  {sub && <p className="truncate text-xs text-ink-500">{sub}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <PublishToggle slug={res.slug} id={r.id} published={published} />
                  <Link href={`/admin/r/${res.slug}/${r.id}`} className="rounded-lg p-2 text-ink-500 hover:bg-ink-100" aria-label="Edit"><Pencil className="h-4 w-4" /></Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <SavedToast show={saved === "1"} />
    </>
  );
}
