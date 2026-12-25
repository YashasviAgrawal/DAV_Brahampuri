"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; children?: { href: string; label: string }[] };

export const NAV: NavItem[] = [
  { href: "/", label: "Home" },
  {
    href: "/about",
    label: "About",
    children: [
      { href: "/about", label: "About the School" },
      { href: "/about#principal", label: "Principal's Message" },
      { href: "/faculty", label: "Our Faculty" },
      { href: "/feedback", label: "Parent Feedback" },
      { href: "/mandatory-disclosure", label: "Mandatory Disclosure" },
    ],
  },
  { href: "/academics", label: "Academics" },
  {
    href: "/admissions",
    label: "Admissions",
    children: [
      { href: "/admissions", label: "Admission Procedure" },
      { href: "/admissions/fee-structure", label: "Fee Structure" },
    ],
  },
  { href: "/facilities", label: "Facilities" },
  { href: "/gallery", label: "Gallery" },
  { href: "/news", label: "News & Events" },
  { href: "/contact", label: "Contact" },
];

export function Header({ logoUrl }: { logoUrl: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.split("#")[0]));

  return (
    <header className={cn("sticky top-0 z-40 border-b transition-all", scrolled ? "border-ink-100 bg-white/95 shadow-sm backdrop-blur" : "border-transparent bg-white")}>
      <div className="container-x flex h-20 items-center justify-between gap-4">
        <Link href="/" aria-label="Home">
          <Logo logoUrl={logoUrl} name="D.A.V. Group of Schools" />
        </Link>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
          {NAV.map((item) =>
            item.children ? (
              <div key={item.label} className="group relative">
                <Link href={item.href} className={cn("flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-semibold transition", isActive(item.href) ? "text-brand-600" : "text-ink-700 hover:text-brand-600")}>
                  {item.label} <ChevronDown className="h-3.5 w-3.5 transition group-hover:rotate-180" />
                </Link>
                <div className="invisible absolute left-0 top-full w-60 translate-y-2 pt-2 opacity-0 transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                  <div className="card overflow-hidden p-2">
                    {item.children.map((c) => (
                      <Link key={c.href} href={c.href} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-ink-700 hover:bg-brand-50 hover:text-brand-700">
                        {c.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link key={item.href} href={item.href} className={cn("rounded-full px-3.5 py-2 text-sm font-semibold transition", isActive(item.href) ? "text-brand-600" : "text-ink-700 hover:text-brand-600")}>
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/admissions#enquire" className="btn btn-primary hidden !px-5 !py-2.5 text-sm sm:inline-flex">
            Enquire Now
          </Link>
          <button type="button" onClick={() => setOpen((o) => !o)} className="rounded-full p-2.5 text-ink-800 hover:bg-ink-100 xl:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-ink-100 bg-white xl:hidden">
          <nav className="container-x flex max-h-[75vh] flex-col overflow-y-auto py-3" aria-label="Mobile">
            {NAV.map((item) => (
              <div key={item.label}>
                <Link href={item.href} className={cn("block rounded-lg px-3 py-3 font-semibold", isActive(item.href) ? "bg-brand-50 text-brand-700" : "text-ink-800")}>
                  {item.label}
                </Link>
                {item.children?.slice(1).map((c) => (
                  <Link key={c.href} href={c.href} className="block rounded-lg py-2 pl-8 pr-3 text-sm text-ink-600">
                    {c.label}
                  </Link>
                ))}
              </div>
            ))}
            <Link href="/admissions#enquire" className="btn btn-primary mt-3">
              Enquire Now
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
