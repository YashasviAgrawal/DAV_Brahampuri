import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { telHref } from "@/lib/utils";
import { PageHero, SectionHeading } from "@/components/site/PageHero";
import { EnquiryForm } from "@/components/site/EnquiryForm";

export const metadata: Metadata = { title: "Contact Us" };

export default async function ContactPage() {
  const st = await getSettings();
  const phones = [st.s("phone1"), st.s("phone2")].filter(Boolean);
  const items = [
    { icon: MapPin, label: "Address", value: <span className="whitespace-pre-line">{st.s("address")}</span> },
    phones.length ? { icon: Phone, label: "Phone", value: <>{phones.map((p) => <a key={p} href={telHref(p)} className="block hover:text-brand-600">{p}{p === st.s("phone2") ? " (Branch)" : ""}</a>)}</> } : null,
    st.s("whatsapp") ? { icon: MessageCircle, label: "WhatsApp", value: <a href={`https://wa.me/${st.s("whatsapp").replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="hover:text-brand-600">Chat with us</a> } : null,
    st.s("email") ? { icon: Mail, label: "Email", value: <a href={`mailto:${st.s("email")}`} className="hover:text-brand-600">{st.s("email")}</a> } : null,
    st.s("schoolTimings") ? { icon: Clock, label: "School hours", value: st.s("schoolTimings") } : null,
    st.s("officeTimings") ? { icon: Clock, label: "Office hours", value: st.s("officeTimings") } : null,
  ].filter(Boolean) as { icon: typeof MapPin; label: string; value: React.ReactNode }[];

  return (
    <>
      <PageHero crumb="Contact" title="Contact Us" subtitle="We'd love to hear from you. Visit, call or write to us." />
      <section className="bg-cream py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-4">
            {items.map(({ icon: Icon, label, value }) => (
              <div key={label} className="card flex gap-4 p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white"><Icon className="h-5 w-5" /></span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-ink-400">{label}</p>
                  <div className="mt-1 font-medium text-ink-800">{value}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="card p-6 md:p-10">
            <SectionHeading eyebrow="Write to us" title="Send a message" />
            <EnquiryForm type="contact" />
          </div>
        </div>
      </section>
      <section className="bg-white">
        <iframe
          title="School location"
          src={`https://www.google.com/maps?q=${encodeURIComponent(st.s("mapQuery") || st.s("address"))}&output=embed`}
          className="h-[420px] w-full border-0 grayscale-[30%]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>
    </>
  );
}
