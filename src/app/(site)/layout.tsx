import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { TopBar } from "@/components/site/TopBar";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ChatWidget } from "@/components/site/ChatWidget";
import { VisitorTracker } from "@/components/site/VisitorTracker";
import { formatCount, publicVisitorCount } from "@/lib/visitor-count";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const st = await getSettings();
  const visitors = st.b("showVisitorCounter") ? formatCount(await publicVisitorCount(st.s("visitorCounterStart"))) : undefined;
  return (
    <>
      {st.b("admissionsOpen") && st.s("admissionBanner") && (
        <Link href="/admissions#enquire" className="block bg-brand-500 px-4 py-2 text-center text-xs font-semibold text-white hover:bg-brand-600 sm:text-sm">
          {st.s("admissionBanner")}
        </Link>
      )}
      <TopBar st={st} />
      <Header logoUrl={st.s("logoUrl")} />
      <main>{children}</main>
      <Footer st={st} visitors={visitors} />
      <VisitorTracker />
      {st.b("assistantEnabled") && <ChatWidget name={st.s("assistantName")} greeting={st.s("assistantGreeting")} suggestions={st.list("assistantSuggestions")} />}
    </>
  );
}
