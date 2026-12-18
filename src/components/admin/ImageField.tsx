"use client";
import { useRef, useState } from "react";
import { ImageUp, Loader2, X } from "lucide-react";

/** URL box + upload button + preview. Submits as a normal text input. */
export function ImageField({ name, defaultValue = "", accept = "image/*,.pdf", onChange }: { name?: string; defaultValue?: string; accept?: string; onChange?: (v: string) => void }) {
  const [value, setValue] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const set = (v: string) => {
    setValue(v);
    onChange?.(v);
  };

  async function upload(file: File) {
    setBusy(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      set(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  const isPdf = value.toLowerCase().split("?")[0].endsWith(".pdf");
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input name={name} value={value} onChange={(e) => set(e.target.value)} placeholder="Paste an image link or upload" className="input flex-1" />
        <button type="button" onClick={() => input.current?.click()} className="btn btn-outline shrink-0 !px-4" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageUp className="h-4 w-4" />} Upload
        </button>
        <input ref={input} type="file" accept={accept} className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {value && (
        <div className="relative inline-block">
          {isPdf ? (
            <a href={value} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand-600 underline">Open PDF</a>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-24 rounded-lg border border-ink-200 object-cover" />
          )}
          <button type="button" onClick={() => set("")} className="absolute -right-2 -top-2 rounded-full bg-ink-900 p-1 text-white" aria-label="Remove">
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}
