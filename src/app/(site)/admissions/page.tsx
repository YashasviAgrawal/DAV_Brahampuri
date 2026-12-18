import Link from "next/link";
import type { Metadata } from "next";
import { FileText, IndianRupee, Phone } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { telHref } from "@/lib/utils";
import { PageHero, SectionHeading } from "@/components/site/PageHero";
import { EnquiryForm } from "@/components/site/EnquiryForm";

export const metadata: Metadata = { title: "Admissions" };

export default async function AdmissionsPage() {
  const st = await getSettings();
  return (
    <>
      <PageHero crumb="Admissions" title={st.b("admissionsOpen") ? `Admissions Open ${st.s("admissionSession")}` : "Admissions"} subtitle={st.s("admissionIntro")} image={st.rows("heroSlides")[2]?.image} />
      <section className="bg-white py-20">
        <div className="container-x">
          <SectionHeading center eyebrow="How to apply" title="Admission process" />
          <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {st.rows("admissionSteps").map((s, i) => (
              <li key={i} className="relative rounded-3xl border border-ink-100 bg-cream p-7">
                <span className="absolute -top-5 left-7 flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 font-bold text-white shadow-lg">{i + 1}</span>
                <h3 className="mt-3 font-sans text-lg font-bold text-ink-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-sand py-20">
        <div className="container-x grid gap-8 lg:grid-cols-3">
          <div className="card overflow-hidden">
            <h3 className="bg-ink-900 px-6 py-4 font-sans font-bold text-white">Age criteria (as on 1 April)</h3>
            <table className="w-full text-sm">
              <tbody>
                {st.rows("ageCriteria").map((r) => (
                  <tr key={r.grade} className="border-b border-ink-100 last:border-0">
                    <td className="px-6 py-3 font-medium text-ink-700">{r.grade}</td>
                    <td className="px-6 py-3 text-right font-semibold text-brand-700">{r.age}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card p-6">
            <h3 className="mb-4 flex items-center gap-2 font-sans font-bold text-ink-900"><FileText className="h-5 w-5 text-brand-500" /> Documents required</h3>
            <ul className="space-y-2.5 text-sm text-ink-600">
              {st.list("documents").map((d) => <li key={d} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" /> {d}</li>)}
            </ul>
          </div>
          <div className="card p-6">
            <h3 className="mb-4 flex items-center gap-2 font-sans font-bold text-ink-900"><IndianRupee className="h-5 w-5 text-brand-500" /> Fees</h3>
            <p className="text-sm leading-relaxed text-ink-600">{st.s("feeInfo")}</p>
            <Link className="mt-4 block font-semibold text-brand-700 underline" href="/admissions/fee-structure">View fee structure</Link>
            {st.s("phone1") && <a href={telHref(st.s("phone1"))} className="btn btn-dark mt-6 !py-2.5 text-sm"><Phone className="h-4 w-4" /> Call {st.s("phone1")}</a>}
          </div>
        </div>
      </section>

      <section id="enquire" className="scroll-mt-24 bg-white py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHeading eyebrow="Admission enquiry" title="Tell us about your child" intro="Share a few details and our admissions team will get in touch to guide you through the next steps." />
          </div>
          <div className="card p-6 md:p-10"><EnquiryForm type="admission" /></div>
        </div>
      </section>
    </>
  );
}
