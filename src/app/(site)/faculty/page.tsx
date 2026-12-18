import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PageHero, SectionHeading } from "@/components/site/PageHero";
import { SafeImage } from "@/components/site/SafeImage";

export const metadata: Metadata = { title: "Our Faculty" };

export default async function FacultyPage() {
  const staff = await prisma.faculty.findMany({ where: { published: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
  return (
    <>
      <PageHero crumb="Our Faculty" title="Our Faculty" subtitle="Qualified, experienced and caring teachers who give every child individual attention." />
      <section className="bg-cream py-20">
        <div className="container-x">
          <SectionHeading center eyebrow="The people behind DAV" title="Meet our team" />
          {staff.length === 0 ? (
            <p className="text-center text-ink-500">Faculty profiles will be added soon.</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {staff.map((f) => (
                <div key={f.id} className="card overflow-hidden text-center">
                  <SafeImage src={f.photo} alt={f.name} className="aspect-square w-full object-cover" />
                  <div className="p-5">
                    <h3 className="font-sans text-lg font-bold text-ink-900">{f.name}</h3>
                    <p className="text-sm font-semibold text-brand-600">{f.designation}</p>
                    {(f.qualification || f.department) && <p className="mt-1 text-xs text-ink-500">{[f.qualification, f.department].filter(Boolean).join(" · ")}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
