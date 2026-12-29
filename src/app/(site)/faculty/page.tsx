import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PageHero, SectionHeading } from "@/components/site/PageHero";
import { SafeImage } from "@/components/site/SafeImage";

export const metadata: Metadata = { title: "Our Team" };

type Staff = Awaited<ReturnType<typeof prisma.faculty.findMany>>[number];

export default async function FacultyPage() {
  const staff = await prisma.faculty.findMany({ where: { published: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });

  // Staff are shown in sections (the "Team section" field), in the order the sections first appear.
  const sections: { title: string; people: Staff[] }[] = [];
  for (const f of staff) {
    const title = f.department.trim();
    const existing = sections.find((s) => s.title.toLowerCase() === title.toLowerCase());
    if (existing) existing.people.push(f);
    else sections.push({ title, people: [f] });
  }

  return (
    <>
      <PageHero crumb="Our Team" title="Our Team" subtitle="Qualified, experienced and caring people who give every child individual attention." />
      <div className="bg-cream py-16">
        {staff.length === 0 && <p className="container-x text-center text-ink-500">Team profiles will be added soon.</p>}
        {sections.map((sec, i) => {
          const featured = i === 0 && sec.people.length <= 3; // first, small group (e.g. leaders) gets bigger cards
          return (
            <section key={sec.title || "team"} className="container-x py-10">
              {sec.title ? (
                <SectionHeading center eyebrow={i === 0 ? "The people behind DAV" : "Our Team"} title={sec.title} />
              ) : (
                i === 0 && <SectionHeading center eyebrow="The people behind DAV" title="Meet our team" />
              )}
              <div className="flex flex-wrap justify-center gap-6">
                {sec.people.map((f) => (
                  <article
                    key={f.id}
                    className={
                      featured
                        ? "card w-full overflow-hidden text-center sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
                        : "card w-[calc(50%-12px)] overflow-hidden text-center md:w-[calc(33.333%-16px)] lg:w-[calc(20%-19.2px)]"
                    }
                  >
                    <SafeImage src={f.photo} alt={f.name} className={featured ? "aspect-[4/5] w-full object-cover object-top" : "aspect-square w-full object-cover object-top"} />
                    <div className={featured ? "p-6" : "p-4"}>
                      <h3 className={`font-sans font-bold text-ink-900 ${featured ? "text-xl" : "text-sm md:text-base"}`}>{f.name}</h3>
                      {f.qualification && <p className="mt-0.5 text-xs text-ink-500">{f.qualification}</p>}
                      {f.designation && <p className={`mt-1 font-semibold text-brand-600 ${featured ? "text-base" : "text-xs md:text-sm"}`}>{f.designation}</p>}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
