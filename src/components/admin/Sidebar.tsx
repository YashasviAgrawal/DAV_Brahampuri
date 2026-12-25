"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Award, BarChart3, BookOpenText, PlugZap, Star, Bot, Building2, CalendarDays, ExternalLink, FileText, GraduationCap, HelpCircle, Home, Images,
  Inbox, LayoutDashboard, LogOut, Megaphone, Menu, MessageSquareQuote, School, ShieldCheck, UserCog, Users, X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { title: "Overview", items: [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
    { href: "/admin/feedback", label: "Parent feedback", icon: Star },
    { href: "/admin/analytics", label: "Visitor analytics", icon: BarChart3 },
    { href: "/admin/integrations", label: "AI & uploads setup", icon: PlugZap },
  ] },
  { title: "Site content", items: [
    { href: "/admin/settings/general", label: "School details", icon: School },
    { href: "/admin/settings/contact", label: "Contact & social", icon: Megaphone },
    { href: "/admin/settings/home", label: "Home page", icon: Home },
    { href: "/admin/settings/about", label: "About & principal", icon: BookOpenText },
    { href: "/admin/settings/academics", label: "Academics", icon: GraduationCap },
    { href: "/admin/settings/admissions", label: "Admissions", icon: FileText },
    { href: "/admin/settings/disclosure", label: "Mandatory disclosure", icon: ShieldCheck },
    { href: "/admin/settings/assistant", label: "AI assistant", icon: Bot },
  ] },
  { title: "Collections", items: [
    { href: "/admin/r/notices", label: "Notices", icon: Megaphone },
    { href: "/admin/r/events", label: "Events", icon: CalendarDays },
    { href: "/admin/r/gallery", label: "Gallery", icon: Images },
    { href: "/admin/r/faculty", label: "Faculty", icon: Users },
    { href: "/admin/r/facilities", label: "Facilities", icon: Building2 },
    { href: "/admin/r/achievements", label: "Achievements", icon: Award },
    { href: "/admin/r/testimonials", label: "Testimonials", icon: MessageSquareQuote },
    { href: "/admin/r/faqs", label: "FAQs", icon: HelpCircle },
  ] },
];

export function Sidebar({ name, logout, newEnquiries, pendingFeedback }: { name: string; logout: () => Promise<void>; newEnquiries: number; pendingFeedback: number }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path === href || path.startsWith(href + "/"));

  const nav = (
    <nav className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-sm font-extrabold text-white">DAV</span>
        <div>
          <p className="font-bold text-white">Admin Panel</p>
          <p className="text-xs text-ink-400">{name}</p>
        </div>
      </div>
      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {SECTIONS.map((s) => (
          <div key={s.title}>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-ink-500">{s.title}</p>
            {s.items.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition",
                  active(href) ? "bg-brand-500 text-white" : "text-ink-300 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon className="h-4 w-4" /> <span className="flex-1">{label}</span>
                {href === "/admin/enquiries" && newEnquiries > 0 && <span className="rounded-full bg-white px-2 text-xs font-bold text-brand-600">{newEnquiries}</span>}
                {href === "/admin/feedback" && pendingFeedback > 0 && <span className="rounded-full bg-white px-2 text-xs font-bold text-brand-600">{pendingFeedback}</span>}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="space-y-1 border-t border-white/10 p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-300 hover:bg-white/5 hover:text-white"><ExternalLink className="h-4 w-4" /> View website</Link>
        <Link href="/admin/account" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-300 hover:bg-white/5 hover:text-white"><UserCog className="h-4 w-4" /> My account</Link>
        <form action={logout}>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-300 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" /> Log out</button>
        </form>
      </div>
    </nav>
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex items-center justify-between bg-ink-950 px-4 py-3 lg:hidden">
        <span className="font-bold text-white">DAV Admin</span>
        <button onClick={() => setOpen(true)} className="text-white" aria-label="Open menu"><Menu className="h-6 w-6" /></button>
      </div>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-ink-950 lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-ink-950">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-5 text-white" aria-label="Close menu"><X className="h-5 w-5" /></button>
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}
