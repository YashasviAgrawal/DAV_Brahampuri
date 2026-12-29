import { Avatar } from "@/components/site/Avatar";
import type { Metadata } from "next";
import { Quote } from "lucide-react";
import { prisma } from "@/lib/db";
import { PageHero, SectionHeading } from "@/components/site/PageHero";
import { FeedbackForm } from "@/components/site/FeedbackForm";
import { Stars } from "@/components/site/Stars";

export const metadata: Metadata = { title: "Parent Feedback" };

export default async function FeedbackPage() {
  const reviews = await prisma.testimonial.findMany({ where: { published: true, status: "approved" }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  return (
    <>
      <PageHero crumb="Parent Feedback" title="Parent Feedback" subtitle="Your experience helps us grow and helps other families choose with confidence." />
      <section className="bg-cream py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div className="card p-6 md:p-10">
            <SectionHeading eyebrow="Share your experience" title="Rate and review DAV" />
            <FeedbackForm />
          </div>
          <div>
            <div className="card mb-6 flex items-center gap-5 p-6">
              <p className="text-5xl font-bold text-ink-900">{reviews.length ? avg.toFixed(1) : "–"}</p>
              <div>
                <Stars value={avg} className="h-5 w-5" />
                <p className="mt-1 text-sm text-ink-500">{reviews.length ? `Based on ${reviews.length} review${reviews.length > 1 ? "s" : ""}` : "No reviews yet. Be the first!"}</p>
              </div>
            </div>
            <div className="space-y-4">
              {reviews.map((t) => (
                <figure key={t.id} className="card p-6">
                  <div className="flex items-center justify-between"><Stars value={t.rating} /><Quote className="h-6 w-6 text-brand-300" /></div>
                  <blockquote className="mt-3 whitespace-pre-line text-ink-600">{t.quote}</blockquote>
                  <figcaption className="mt-4 flex items-center gap-3">
                    <Avatar src={t.photo} name={t.name} />
                    <span className="font-semibold text-ink-900">{t.name} <span className="block text-xs font-medium text-brand-600">{t.role}</span></span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
