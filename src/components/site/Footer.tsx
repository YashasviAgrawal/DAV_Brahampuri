import Link from "next/link";
import { MapPin, Mail, Phone, Clock } from "lucide-react";
import { Settings } from "@/lib/settings";
import { telHref } from "@/lib/utils";
import { SocialLinks } from "./Social";

export function Footer({ st, visitors }: { st: Settings; visitors?: string }) {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-ink-950 text-ink-300">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-700 via-brand-500 to-brand-300" />
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-sans text-3xl font-extrabold tracking-tight text-brand-500">D.A.V.</p>
          <p className="mt-1 font-display text-lg text-white">{st.s("schoolName")}</p>
          <p className="text-sm text-ink-400">{st.s("campusName")}</p>
          <p className="mt-4 text-sm leading-relaxed text-ink-400">
            An English-medium, {st.s("schoolType").toLowerCase()}, offering classes from {st.s("classesOffered")}.
          </p>
          <SocialLinks st={st} className="mt-4 -ml-2 text-white" />
        </div>
        <div>
          <h3 className="mb-4 font-sans text-sm font-bold uppercase tracking-widest text-white">Explore</h3>
          <ul className="space-y-2.5 text-sm">
            {[["/about", "About Us"], ["/academics", "Academics"], ["/facilities", "Facilities"], ["/faculty", "Our Faculty"], ["/gallery", "Gallery"], ["/news", "News & Events"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="hover:text-brand-400">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-sans text-sm font-bold uppercase tracking-widest text-white">Parents</h3>
          <ul className="space-y-2.5 text-sm">
            {[["/admissions", "Admissions"], ["/admissions#enquire", "Admission Enquiry"], ["/feedback", "Parent Feedback"], ["/faqs", "FAQs"], ["/mandatory-disclosure", "Mandatory Disclosure"], ["/contact", "Contact Us"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="hover:text-brand-400">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-sans text-sm font-bold uppercase tracking-widest text-white">Reach Us</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" /> <span className="whitespace-pre-line">{st.s("address")}</span></li>
            {[st.s("phone1"), st.s("phone2")].filter(Boolean).map((p) => (
              <li key={p} className="flex gap-3"><Phone className="h-4 w-4 shrink-0 text-brand-400" /><a href={telHref(p)} className="hover:text-white">{p}</a></li>
            ))}
            {st.s("email") && <li className="flex gap-3"><Mail className="h-4 w-4 shrink-0 text-brand-400" /><a href={`mailto:${st.s("email")}`} className="hover:text-white">{st.s("email")}</a></li>}
            {st.s("officeTimings") && <li className="flex gap-3"><Clock className="h-4 w-4 shrink-0 text-brand-400" /> {st.s("officeTimings")}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-ink-500 sm:flex-row">
          <p>© {year} {st.s("schoolName")}, {st.s("campusName")}. All rights reserved.</p>
          {visitors && (
            <p className="rounded-full border border-white/10 px-3 py-1 font-semibold text-ink-300">
              {st.s("visitorCounterLabel") || "Website visitors"}: <span className="text-brand-400">{visitors}</span>
            </p>
          )}
          {st.s("board") && <p>{st.s("affiliationNo") ? `${st.s("board")} Affiliation No. ${st.s("affiliationNo")}` : `Affiliated to ${st.s("board")}`}</p>}
        </div>
      </div>
    </footer>
  );
}
