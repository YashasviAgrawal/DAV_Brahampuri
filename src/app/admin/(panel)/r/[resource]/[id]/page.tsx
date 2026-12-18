import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { getResource } from "@/lib/resources";
import { model } from "@/lib/models";
import { deleteItem, saveItem } from "../../../../actions";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ImageField } from "@/components/admin/ImageField";
import { SubmitButton } from "@/components/admin/SubmitButton";

function dateValue(v: unknown) {
  const d = v instanceof Date ? v : new Date();
  return d.toISOString().slice(0, 10);
}

export default async function ResourceForm({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  const res = getResource(resource);
  if (!res) notFound();
  const isNew = id === "new";
  const item = isNew ? null : await model(res.model).findUnique({ where: { id: Number(id) } });
  if (!isNew && !item) notFound();
  const val = (k: string) => (item ? item[k] : undefined);

  return (
    <>
      <Link href={`/admin/r/${res.slug}`} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-ink-500 hover:text-brand-600"><ArrowLeft className="h-4 w-4" /> {res.label}</Link>
      <AdminHeader title={isNew ? `Add ${res.singular.toLowerCase()}` : `Edit ${res.singular.toLowerCase()}`} />
      <form action={saveItem.bind(null, res.slug, id)} className="space-y-5 rounded-2xl border border-ink-200 bg-white p-6">
        {res.fields.map((f) => {
          const v = val(f.name);
          return (
            <div key={f.name}>
              {f.type !== "boolean" && <label className="label" htmlFor={f.name}>{f.label}{f.required && <span className="text-brand-600"> *</span>}</label>}
              {f.help && <p className="mb-2 text-xs text-ink-500">{f.help}</p>}
              {f.type === "text" && <input id={f.name} name={f.name} defaultValue={String(v ?? "")} required={f.required} className="input" />}
              {f.type === "textarea" && <textarea id={f.name} name={f.name} defaultValue={String(v ?? "")} required={f.required} rows={5} className="input" />}
              {f.type === "number" && <input id={f.name} name={f.name} type="number" defaultValue={Number(v ?? 0)} className="input max-w-40" />}
              {f.type === "date" && <input id={f.name} name={f.name} type="date" defaultValue={dateValue(v)} required={f.required} className="input max-w-60" />}
              {f.type === "image" && <ImageField name={f.name} defaultValue={String(v ?? "")} />}
              {f.type === "select" && (
                <select id={f.name} name={f.name} defaultValue={String(v ?? f.options?.[0] ?? "")} className="input max-w-72">
                  {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              )}
              {f.type === "boolean" && (
                <label className="flex items-center gap-3 text-sm font-medium text-ink-700">
                  <input type="checkbox" name={f.name} defaultChecked={isNew ? f.name === "published" : Boolean(v)} className="h-5 w-5 accent-brand-500" /> {f.label}
                </label>
              )}
            </div>
          );
        })}
        <div className="flex justify-end border-t border-ink-100 pt-5"><SubmitButton>Save</SubmitButton></div>
      </form>
      {!isNew && (
        <form action={deleteItem.bind(null, res.slug, Number(id))} className="mt-6 flex justify-end">
          <SubmitButton className="!bg-red-600 hover:!bg-red-700" pendingText="Deleting…" confirm={`Delete this ${res.singular.toLowerCase()}? This can't be undone.`}>
            <Trash2 className="h-4 w-4" /> Delete
          </SubmitButton>
        </form>
      )}
    </>
  );
}
