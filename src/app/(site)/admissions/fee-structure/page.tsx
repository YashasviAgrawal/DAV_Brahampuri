import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { getSettings } from "@/lib/settings";
import { telHref } from "@/lib/utils";

export const metadata: Metadata = { title: "Fee Structure" };
export const dynamic = "force-dynamic";

const sampleFees = [
  { grade: "Play Group to Prep", amount: "1,800" },
  { grade: "Classes I to V", amount: "2,200" },
  { grade: "Classes VI to VIII", amount: "2,600" },
  { grade: "Classes IX and X", amount: "3,000" },
  { grade: "Classes XI and XII (Commerce)", amount: "3,400" },
  { grade: "Classes XI and XII (Science)", amount: "3,800" },
].map((row) => ({ ...row, charge: "Tuition", frequency: "Monthly" }));

export default async function FeeStructurePage() {
  const st = await getSettings();
  const fees = st.rows("feeStructure").filter((row) => row.grade && row.amount);
  const preview = fees.length === 0;
  const session = st.s("feeSession");
  const phone = st.s("phone1");

  return (
    <>
      <PageHero crumb="Fee Structure" title="Fee Structure" subtitle={st.s("schoolName")} />
      <section className="bg-cream py-16">
        <div className="container-x max-w-5xl space-y-6">
          <div className="card overflow-hidden">
            <h2 className="bg-ink-900 px-6 py-4 text-xl font-bold text-white">
              {preview ? "Sample monthly tuition" : "Class-wise fees" + (session ? " for " + session : "")}
            </h2>
            {preview && (
              <p className="border-b border-amber-200 bg-amber-50 px-6 py-4 text-amber-950">
                <strong>These amounts are fictional.</strong> Please contact the school office for official fees before budgeting or making a payment.
              </p>
            )}
            <div data-nosnippet={preview || undefined}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-brand-50 text-ink-900">
                    <tr>{["Class", "Fee type", preview ? "Sample amount (INR)" : "Amount (INR)", "Payable"].map((label) => (
                      <th key={label} scope="col" className="px-4 py-4">{label}</th>
                    ))}</tr>
                  </thead>
                  <tbody className="divide-y divide-ink-100">
                    {(preview ? sampleFees : fees).map((fee, index) => (
                      <tr key={index}>
                        <th scope="row" className="px-4 py-4">{fee.grade}</th>
                        <td className="px-4 py-4">{fee.charge}</td>
                        <td className="px-4 py-4 font-bold text-brand-700">{fee.amount}</td>
                        <td className="px-4 py-4">{fee.frequency}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div className="card p-6">
            <h2 className="text-2xl font-bold text-ink-900">Registration and payment</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-700">{st.s("feeInfo")}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/admissions#enquire" className="btn btn-primary">Request fee details</Link>
              {phone && <a href={telHref(phone)} className="btn btn-dark">Call {phone}</a>}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
