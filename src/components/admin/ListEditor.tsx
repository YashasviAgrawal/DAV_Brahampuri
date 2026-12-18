"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { SubField } from "@/lib/settings-schema";
import { ImageField } from "./ImageField";

type Row = Record<string, string>;

/** Editable list of rows; the whole list is posted as JSON in a hidden input. */
export function ListEditor({ name, fields, defaultValue }: { name: string; fields: SubField[]; defaultValue: unknown[] }) {
  const simple = fields.length === 1 && fields[0].name === "value";
  const [rows, setRows] = useState<Row[]>(() =>
    (defaultValue || []).map((r) => (typeof r === "string" ? { value: r } : (r as Row))),
  );
  const [keys, setKeys] = useState(() => rows.map((_, i) => i));
  const [next, setNext] = useState(rows.length);

  const out = simple ? rows.map((r) => r.value ?? "").filter((v) => v.trim()) : rows;
  const update = (i: number, k: string, v: string) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= rows.length) return;
    const swap = <T,>(a: T[]) => {
      const c = [...a];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    };
    setRows(swap);
    setKeys(swap);
  };
  const remove = (i: number) => {
    setRows((rs) => rs.filter((_, j) => j !== i));
    setKeys((ks) => ks.filter((_, j) => j !== i));
  };
  const add = () => {
    setRows((rs) => [...rs, Object.fromEntries(fields.map((f) => [f.name, ""]))]);
    setKeys((ks) => [...ks, next]);
    setNext((n) => n + 1);
  };

  return (
    <div className="space-y-3">
      <input type="hidden" name={name} value={JSON.stringify(out)} />
      {rows.map((row, i) => (
        <div key={keys[i]} className="flex gap-3 rounded-xl border border-ink-200 bg-ink-50/60 p-3">
          <div className={simple ? "flex-1" : "grid flex-1 gap-3 md:grid-cols-2"}>
            {fields.map((f) => (
              <div key={f.name} className={f.type === "textarea" || f.type === "image" ? "md:col-span-2" : ""}>
                {!simple && <label className="label">{f.label}</label>}
                {f.type === "textarea" ? (
                  <textarea value={row[f.name] ?? ""} onChange={(e) => update(i, f.name, e.target.value)} rows={3} className="input" />
                ) : f.type === "image" ? (
                  <ImageField defaultValue={row[f.name] ?? ""} onChange={(v) => update(i, f.name, v)} />
                ) : (
                  <input value={row[f.name] ?? ""} onChange={(e) => update(i, f.name, e.target.value)} className="input" />
                )}
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-1">
            <button type="button" onClick={() => move(i, -1)} className="rounded-md p-1.5 text-ink-500 hover:bg-white" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
            <button type="button" onClick={() => move(i, 1)} className="rounded-md p-1.5 text-ink-500 hover:bg-white" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
            <button type="button" onClick={() => remove(i)} className="rounded-md p-1.5 text-red-500 hover:bg-white" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
          </div>
        </div>
      ))}
      <button type="button" onClick={add} className="btn btn-outline !py-2 text-sm"><Plus className="h-4 w-4" /> Add {simple ? "item" : "row"}</button>
    </div>
  );
}
