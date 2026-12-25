import { CheckCircle2, CircleAlert } from "lucide-react";
import { AI_PROVIDERS, CONFIG_SECTIONS, activeAi, cloudinaryConfig, getConfig, maskSecret } from "@/lib/config";
import { saveConfig } from "../../actions";
import { imageMoveStatus } from "@/lib/image-migration";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { SavedToast } from "@/components/admin/Toast";
import { TestButton } from "./TestButton";

export default async function IntegrationsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const cfg = await getConfig();
  const ai = activeAi(cfg);
  const cloud = cloudinaryConfig(cfg);
  const moving = cloud ? await imageMoveStatus() : null;

  return (
    <>
      <AdminHeader title="Integrations" description="Connect the AI assistant and image uploads. Keys are stored privately in the database and are never shown on the website." />
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <Status ok={Boolean(ai.apiKey)} title="AI assistant" text={ai.apiKey ? `Using ${ai.label}, model ${ai.model}` : `No key saved for ${ai.label}. Answers come from FAQs only.`}>
          <TestButton kind="ai" />
        </Status>
        <Status ok={Boolean(cloud)} title="Image uploads" text={cloud ? `Uploads go to Cloudinary (folder ${cloud.folder})` : "Not connected. Uploads are saved on the server's disk."}>
          {moving && (
            <div className="mb-3 text-sm">
              {moving.waiting > 0 ? (
                <p className="text-ink-700">Moving {moving.waiting} existing image{moving.waiting > 1 ? "s" : ""} to Cloudinary in the background. Refresh this page in a minute to see progress.</p>
              ) : moving.failed.length === 0 ? (
                <p className="text-green-700">All images on the website are on Cloudinary.</p>
              ) : null}
              {moving.failed.length > 0 && (
                <details className="mt-2 text-red-700">
                  <summary className="cursor-pointer">{moving.failed.length} image{moving.failed.length > 1 ? "s" : ""} couldn&apos;t be moved. They stay where they are; saving this page tries again.</summary>
                  <ul className="mt-2 space-y-1 text-xs">
                    {moving.failed.slice(0, 20).map((f) => (
                      <li key={f.url} className="break-all"><span className="text-ink-600">{f.url}</span>: {f.error}</li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          )}
          <TestButton kind="cloudinary" />
        </Status>
      </div>

      <form action={saveConfig} className="space-y-6">
        {CONFIG_SECTIONS.map((sec) => (
          <section key={sec.id} id={sec.id} className="rounded-2xl border border-ink-200 bg-white p-6">
            <h2 className="font-sans text-lg font-bold text-ink-900">{sec.title}</h2>
            <p className="mb-5 mt-1 text-sm text-ink-500">{sec.description}</p>
            {sec.id === "ai" && (
              <p className="mb-5 text-xs text-ink-500">
                Get a key:{" "}
                {AI_PROVIDERS.map((p, i) => (
                  <span key={p.value}>
                    {i > 0 && " · "}
                    <a href={p.keyUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-600 underline">{p.label}</a>
                  </span>
                ))}
              </p>
            )}
            <div className="grid gap-5 md:grid-cols-2">
              {sec.fields.map((f) => (
                <div key={f.key} className={f.options ? "md:col-span-2" : ""}>
                  <label className="label" htmlFor={f.key}>{f.label}</label>
                  {f.options ? (
                    <div className="flex flex-wrap gap-3">
                      {f.options.map((o) => (
                        <label key={o.value} className="flex cursor-pointer items-center gap-2 rounded-xl border border-ink-200 px-4 py-2.5 text-sm font-semibold has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
                          <input type="radio" name={f.key} value={o.value} defaultChecked={cfg[f.key] === o.value} className="accent-brand-500" /> {o.label}
                        </label>
                      ))}
                    </div>
                  ) : f.secret ? (
                    <>
                      <input id={f.key} name={f.key} type="password" autoComplete="off" placeholder={cfg[f.key] ? `Saved (${maskSecret(cfg[f.key])}). Leave empty to keep it.` : "Paste the key here"} className="input" />
                      {cfg[f.key] && (
                        <label className="mt-2 flex items-center gap-2 text-xs text-ink-500">
                          <input type="checkbox" name={`${f.key}__clear`} className="accent-red-600" /> Remove the saved key
                        </label>
                      )}
                    </>
                  ) : (
                    <input id={f.key} name={f.key} defaultValue={cfg[f.key]} className="input" />
                  )}
                  {f.help && <p className="mt-1 text-xs text-ink-500">{f.help}</p>}
                </div>
              ))}
            </div>
          </section>
        ))}
        <div className="sticky bottom-4 flex justify-end"><SubmitButton className="shadow-xl">Save integrations</SubmitButton></div>
      </form>
      <SavedToast show={saved === "1"} />
    </>
  );
}

function Status({ ok, title, text, children }: { ok: boolean; title: string; text: string; children: React.ReactNode }) {
  return (
    <div className={`rounded-2xl border p-5 ${ok ? "border-green-200 bg-green-50" : "border-amber-200 bg-amber-50"}`}>
      <p className="flex items-center gap-2 font-bold text-ink-900">
        {ok ? <CheckCircle2 className="h-5 w-5 text-green-600" /> : <CircleAlert className="h-5 w-5 text-amber-500" />} {title}
      </p>
      <p className="mt-1 text-sm text-ink-600">{text}</p>
      <div className="mt-3">{children}</div>
    </div>
  );
}
