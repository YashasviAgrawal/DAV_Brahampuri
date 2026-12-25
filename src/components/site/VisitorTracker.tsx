"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** Sends one page view to /api/track each time the visitor opens a page. */
export function VisitorTracker() {
  const pathname = usePathname();
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (!pathname || last.current === pathname) return;
    const first = last.current === null;
    last.current = pathname;
    const body = JSON.stringify({ path: pathname, referrer: first ? document.referrer : "" });
    fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  }, [pathname]);
  return null;
}
