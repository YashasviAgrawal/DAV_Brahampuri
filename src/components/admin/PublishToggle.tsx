"use client";
import { useTransition } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { togglePublished } from "@/app/admin/actions";

export function PublishToggle({ slug, id, published }: { slug: string; id: number; published: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      title={published ? "Shown on the site — click to hide" : "Hidden — click to show on the site"}
      onClick={() => start(() => togglePublished(slug, id, !published))}
      className={`rounded-lg p-2 hover:bg-ink-100 ${published ? "text-green-600" : "text-ink-400"}`}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
    </button>
  );
}
