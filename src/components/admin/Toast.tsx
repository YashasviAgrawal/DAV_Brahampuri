"use client";
import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

/** Shows a short "Saved" message when the page URL has ?saved=1. */
export function SavedToast({ show, text = "Changes saved" }: { show: boolean; text?: string }) {
  const [visible, setVisible] = useState(show);
  useEffect(() => {
    if (!show) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 3000);
    return () => clearTimeout(t);
  }, [show]);
  if (!visible) return null;
  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-ink-900 px-5 py-3 text-sm font-semibold text-white shadow-xl">
      <CheckCircle2 className="h-5 w-5 text-green-400" /> {text}
    </div>
  );
}
