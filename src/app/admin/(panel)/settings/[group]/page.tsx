import { notFound } from "next/navigation";
import { getSettings } from "@/lib/settings";
import { SETTING_GROUPS } from "@/lib/settings-schema";
import { prisma } from "@/lib/db";
import { saveSettings } from "../../../actions";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ImageField } from "@/components/admin/ImageField";
import { ListEditor } from "@/components/admin/ListEditor";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { SavedToast } from "@/components/admin/Toast";

export default async function SettingsPage({ params, searchParams }: { params: Promise<{ group: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { group: id } = await params;
  const { saved } = await searchParams;
  const group = SETTING_GROUPS.find((g) => g.id === id);
  if (!group) notFound();
  const st = await getSettings();
  const savedKeys = new Set((await prisma.setting.findMany({ select: { key: true } })).map((s) => s.key));
  const action = saveSettings.bind(null, group.id);

  return (
    <>
      <AdminHeader title={group.label} description={group.description} />
      <form action={action} className="space-y-5">
        {group.fields.map((f) => {
          const value = st.raw[f.key];
          return (
            <div key={f.key} id={f.key} className="scroll-mt-20 rounded-2xl border border-ink-200 bg-white p-5">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <label className="label !mb-0" htmlFor={`f-${f.key}`}>{f.label}</label>
                {f.placeholder && !savedKeys.has(f.key) && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">Please confirm</span>}
              </div>
              {f.help && <p className="mb-2 text-xs text-ink-500">{f.help}</p>}
              {f.type === "text" && <input id={`f-${f.key}`} name={f.key} defaultValue={String(value ?? "")} className="input" />}
              {f.type === "textarea" && <textarea id={`f-${f.key}`} name={f.key} defaultValue={String(value ?? "")} rows={6} className="input" />}
              {f.type === "image" && <ImageField name={f.key} defaultValue={String(value ?? "")} />}
              {f.type === "boolean" && (
                <label className="flex items-center gap-3 text-sm text-ink-700">
                  <input id={`f-${f.key}`} type="checkbox" name={f.key} defaultChecked={value === true} className="h-5 w-5 accent-brand-500" /> Turned on
                </label>
              )}
              {f.type === "list" && <ListEditor name={f.key} fields={f.fields ?? [{ name: "value", label: "Value" }]} defaultValue={Array.isArray(value) ? value : []} />}
            </div>
          );
        })}
        <div className="sticky bottom-4 flex justify-end">
          <SubmitButton className="shadow-xl">Save changes</SubmitButton>
        </div>
      </form>
      <SavedToast show={saved === "1"} />
    </>
  );
}
