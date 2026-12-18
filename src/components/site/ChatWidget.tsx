"use client";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { Bot, Loader2, MessageCircle, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string };

/** Renders **bold**, line breaks and on-site paths like /admissions as links. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|(?<![\w/])\/[a-z][a-z-]*(?:\/[a-z][a-z-]*)*(?:#[a-z-]+)?)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
        if (/^\/[a-z]/.test(p)) return <Link key={i} href={p} className="font-semibold text-brand-600 underline underline-offset-2">{p}</Link>;
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

export function ChatWidget({ name, greeting, suggestions }: { name: string; greeting: string; suggestions: string[] }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      void bottom.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next: Msg[] = [...messages, { role: "user", content: q }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next }) });
      if (!res.ok || !res.body) throw new Error("bad response");
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMessages([...next, { role: "assistant", content: acc }]);
      }
    } catch {
      setMessages([...next, { role: "assistant", content: "Sorry, I couldn't connect just now. Please try again or call the school office." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn("fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-brand-500 py-3.5 pl-4 pr-5 font-semibold text-white shadow-[0_12px_30px_-8px_rgb(226_88_42/0.8)] transition hover:bg-brand-600", open && "pl-3.5 pr-3.5")}
        aria-label={open ? "Close assistant" : `Ask ${name}`}
      >
        {open ? <X className="h-6 w-6" /> : (<><MessageCircle className="h-6 w-6" /><span className="hidden sm:inline">Ask {name}</span></>)}
      </button>

      {open && (
        <div className="fixed inset-x-3 bottom-24 z-50 flex max-h-[75vh] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-ink-100 sm:inset-x-auto sm:right-5 sm:w-[24rem]" role="dialog" aria-label={name}>
          <div className="flex items-center gap-3 bg-gradient-to-r from-brand-600 to-brand-500 px-5 py-4 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20"><Bot className="h-5 w-5" /></span>
            <div>
              <p className="font-semibold">{name}</p>
              <p className="text-xs text-brand-100">Answers about admissions, classes & more</p>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-cream px-4 py-4 text-sm">
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-ink-700 shadow-sm">{greeting}</div>
            {messages.length === 0 && suggestions.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => send(s)} className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-50">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={cn("max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 shadow-sm", m.role === "user" ? "ml-auto rounded-tr-sm bg-ink-900 text-white" : "rounded-tl-sm bg-white text-ink-700")}>
                {m.content ? <RichText text={m.content} /> : <Loader2 className="h-4 w-4 animate-spin text-brand-500" />}
              </div>
            ))}
            <div ref={bottom} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-center gap-2 border-t border-ink-100 bg-white p-3">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your question…" maxLength={500} className="flex-1 rounded-full bg-ink-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-200" aria-label="Your question" />
            <button type="submit" disabled={busy || !input.trim()} className="rounded-full bg-brand-500 p-2.5 text-white transition hover:bg-brand-600 disabled:opacity-40" aria-label="Send">
              <Send className="h-4 w-4" />
            </button>
          </form>
          <p className="bg-white pb-2 text-center text-[10px] text-ink-400">AI answers may contain mistakes. Please confirm important details with the school office.</p>
        </div>
      )}
    </>
  );
}
