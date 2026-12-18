import Link from "next/link";
import { Clock, Mail, Phone } from "lucide-react";
import { Settings } from "@/lib/settings";
import { telHref } from "@/lib/utils";
import { SocialLinks } from "./Social";

export function TopBar({ st }: { st: Settings }) {
  return (
    <div className="bg-ink-900 text-ink-200">
      <div className="container-x flex h-10 items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-5 overflow-hidden">
          {st.s("phone1") && (
            <a href={telHref(st.s("phone1"))} className="flex items-center gap-1.5 hover:text-white">
              <Phone className="h-3.5 w-3.5 text-brand-400" /> {st.s("phone1")}
            </a>
          )}
          {st.s("email") && (
            <a href={`mailto:${st.s("email")}`} className="hidden items-center gap-1.5 hover:text-white md:flex">
              <Mail className="h-3.5 w-3.5 text-brand-400" /> {st.s("email")}
            </a>
          )}
          {st.s("schoolTimings") && (
            <span className="hidden items-center gap-1.5 lg:flex">
              <Clock className="h-3.5 w-3.5 text-brand-400" /> {st.s("schoolTimings")}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Link href="/mandatory-disclosure" className="hidden hover:text-white sm:inline">Mandatory Disclosure</Link>
          <Link href="/faqs" className="hidden hover:text-white sm:inline">FAQs</Link>
          <SocialLinks st={st} iconClass="h-3.5 w-3.5" className="gap-0" />
        </div>
      </div>
    </div>
  );
}
