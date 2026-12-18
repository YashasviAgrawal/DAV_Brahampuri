import type { Metadata } from "next";
import { FileDown } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { PageHero } from "@/components/site/PageHero";

export const metadata: Metadata = { title: "Mandatory Public Disclosure" };

export default async function DisclosurePage() {
  const st = await getSettings();
  return (
    <>
      <PageHero crumb="Mandatory Disclosure" title="Mandatory Public Disclosure" subtitle="School information and public documents" />
      <section className="bg-cream py-20">
        <div className="container-x max-w-4xl">
          {st.s("disclosurePdf") && (
            <a href={st.s("disclosurePdf")} target="_blank" rel="noopener noreferrer" className="btn btn-primary mb-8"><FileDown className="h-4 w-4" /> Download disclosure (PDF)</a>
          )}
          <div className="card overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-ink-900 text-white">
                <tr><th className="w-16 px-5 py-4">S.No.</th><th className="px-5 py-4">Information</th><th className="px-5 py-4">Details</th></tr>
              </thead>
              <tbody>
                {st.rows("disclosureRows").map((r, i) => (
                  <tr key={i} className="border-b border-ink-100 last:border-0 even:bg-cream/60">
                    <td className="px-5 py-4 text-ink-400">{i + 1}</td>
                    <td className="px-5 py-4 font-semibold text-ink-800">{r.label}</td>
                    <td className="px-5 py-4 text-ink-600">{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
