import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { prisma } from "@/lib/db";
import { PageHero } from "@/components/site/PageHero";

export const metadata: Metadata = { title: "FAQs" };

export default async function FaqPage() {
  const faqs = await prisma.faq.findMany({ where: { published: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  const groups = Array.from(new Set(faqs.map((f) => f.category)));
  return (
    <>
      <PageHero crumb="FAQs" title="Frequently Asked Questions" subtitle="Quick answers for parents. Can't find yours? Ask our assistant at the bottom right of the page." />
      <section className="bg-cream py-20">
        <div className="container-x max-w-4xl space-y-12">
          {groups.map((g) => (
            <div key={g}>
              <h2 className="mb-5 text-2xl font-bold text-ink-900">{g}</h2>
              <div className="space-y-3">
                {faqs.filter((f) => f.category === g).map((f) => (
                  <details key={f.id} className="card group p-0 [&_summary::-webkit-details-marker]:hidden">
                    <summary className="flex cursor-pointer items-center justify-between gap-4 p-5 font-semibold text-ink-900">
                      {f.question}
                      <ChevronDown className="h-5 w-5 shrink-0 text-brand-500 transition group-open:rotate-180" />
                    </summary>
                    <p className="whitespace-pre-line px-5 pb-5 text-ink-600">{f.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
