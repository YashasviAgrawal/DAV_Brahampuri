"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Download, FileSpreadsheet, ImagePlus, Loader2, TriangleAlert } from "lucide-react";
import { parseTable } from "@/lib/csv";
import { bulkSaveStaff, type BulkStaffRow } from "../../actions";

const COLUMNS = ["name", "designation", "qualification", "department", "photo"] as const;
const slug = (v: string) => v.toLowerCase().replace(/\.[a-z0-9]+$/, "").replace(/^(mr|mrs|ms|miss|dr|shri|smt)\.?\s+/, "").replace(/[^a-z0-9]+/g, "");

type Row = BulkStaffRow & { file?: File; problem?: string };

/** Reads pasted or uploaded spreadsheet rows. Uses the header row when there is one. */
function readRows(text: string): BulkStaffRow[] {
  const table = parseTable(text);
  if (!table.length) return [];
  const head = table[0].map((h) => h.toLowerCase());
  const hasHeader = head.includes("name");
  const index = (col: string) => (hasHeader ? head.findIndex((h) => h.startsWith(col) || (col === "department" && h.startsWith("section"))) : -1);
  const positions = hasHeader ? COLUMNS.map((c) => index(c)) : [0, 1, 2, 3, 4];
  const body = hasHeader ? table.slice(1) : table;
  const orderCol = hasHeader ? head.findIndex((h) => h.startsWith("order") || h === "s.no" || h === "sno" || h === "sr" || h === "#") : -1;
  const rows = body.map((r, i) => ({
    order: orderCol >= 0 ? Number(r[orderCol]) || i + 1 : i + 1,
    i,
    row: Object.fromEntries(COLUMNS.map((c, k) => [c, positions[k] >= 0 ? r[positions[k]] ?? "" : ""])) as BulkStaffRow,
  }));
  rows.sort((a, b) => a.order - b.order || a.i - b.i);
  return rows.map((r) => r.row).filter((r) => r.name);
}

export function BulkStaff() {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [hideOthers, setHideOthers] = useState(false);
  const [busy, setBusy] = useState("");
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const csvInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);

  // Match each row to a photo: by the file name in the Photo column, or by the person's name.
  const rows: Row[] = useMemo(() => {
    const parsed = readRows(text);
    const bySlug = new Map(files.map((f) => [slug(f.name), f]));
    const byFile = new Map(files.map((f) => [f.name.toLowerCase(), f]));
    const fromSheet = parsed.map((r) => {
      const photoCell = r.photo.trim();
      let file: File | undefined;
      let problem: string | undefined;
      if (photoCell && !/^https?:\/\//i.test(photoCell) && !photoCell.startsWith("/")) {
        file = byFile.get(photoCell.toLowerCase()) ?? bySlug.get(slug(photoCell));
        if (!file) problem = `Photo "${photoCell}" not among the chosen photos`;
      } else if (!photoCell) file = bySlug.get(slug(r.name));
      return { ...r, photo: file ? "" : photoCell, file, problem };
    });
    if (parsed.length || !files.length) return fromSheet;
    // Photos only, no sheet: one staff member per photo, named after the file.
    return files.map((f) => ({
      name: f.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim(),
      designation: "",
      qualification: "",
      department: "",
      photo: "",
      file: f,
    }));
  }, [text, files]);

  const unusedPhotos = files.filter((f) => !rows.some((r) => r.file === f)).length;

  async function run() {
    setResult(null);
    const out: BulkStaffRow[] = [];
    try {
      for (const [i, r] of rows.entries()) {
        let photo = r.photo;
        if (r.file) {
          setBusy(`Uploading photo ${i + 1} of ${rows.length}…`);
          const fd = new FormData();
          fd.append("file", r.file);
          const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
          const data = await res.json();
          if (!res.ok) throw new Error(`${r.name}: ${data.error || "photo upload failed"}`);
          photo = data.url;
        }
        out.push({ name: r.name, designation: r.designation, qualification: r.qualification, department: r.department, photo });
      }
      setBusy("Saving staff…");
      const res = await bulkSaveStaff(out, hideOthers);
      setResult(
        res.ok
          ? { ok: true, message: `Done: ${res.created} added, ${res.updated} updated${hideOthers ? `, ${res.hidden} hidden` : ""}. The Faculty page now follows this order.` }
          : { ok: false, message: res.message || "Couldn't save the staff." },
      );
    } catch (e) {
      setResult({ ok: false, message: e instanceof Error ? e.message : "Something went wrong." });
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-ink-200 bg-white p-6">
        <h2 className="font-sans text-lg font-bold text-ink-900">1. Make the staff list</h2>
        <p className="mt-1 text-sm text-ink-600">
          Use the columns <b>Order, Name, Designation, Qualification, Section, Photo</b>. Put staff in the order they should appear on the website. People with the same Section (for example Management Team or Office Staff) are shown together under that heading. In the Photo column write the photo&apos;s file name (for example <code>anita-sharma.jpg</code>), or leave it empty and name the photo file after the person.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="/api/admin/staff-csv?template=1" className="btn btn-outline !py-2 text-sm"><Download className="h-4 w-4" /> Blank template</a>
          <a href="/api/admin/staff-csv" className="btn btn-outline !py-2 text-sm"><Download className="h-4 w-4" /> Current staff, to edit</a>
        </div>
      </section>

      <section className="rounded-2xl border border-ink-200 bg-white p-6">
        <h2 className="font-sans text-lg font-bold text-ink-900">2. Add the list and the photos</h2>
        <p className="mt-1 text-sm text-ink-600">Upload the sheet saved as CSV, or copy the rows from Excel or Google Sheets and paste them below.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => csvInput.current?.click()} className="btn btn-outline !py-2 text-sm"><FileSpreadsheet className="h-4 w-4" /> Upload CSV</button>
          <button type="button" onClick={() => photoInput.current?.click()} className="btn btn-outline !py-2 text-sm"><ImagePlus className="h-4 w-4" /> Choose photos{files.length ? ` (${files.length})` : ""}</button>
          <input ref={csvInput} type="file" accept=".csv,.tsv,.txt,text/csv" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setText(await f.text()); e.target.value = ""; }} />
          <input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => { setFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} className="input mt-4 font-mono text-xs" placeholder={"Order,Name,Designation,Qualification,Section,Photo\n1,Mrs. Anita Sharma,Principal,M.A. B.Ed.,D.A.V. Leaders,anita-sharma.jpg"} />
        <p className="mt-2 text-xs text-ink-500">No sheet? Choose only the photos, named after each person, and one staff member is added per photo.</p>
      </section>

      {rows.length > 0 && (
        <section className="rounded-2xl border border-ink-200 bg-white p-6">
          <h2 className="font-sans text-lg font-bold text-ink-900">3. Check and save</h2>
          <p className="mt-1 text-sm text-ink-600">Staff with the same name as someone already saved are updated; others are added. Empty cells keep what&apos;s already saved.</p>
          <div className="mt-4 max-h-[28rem] overflow-auto rounded-xl border border-ink-100">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-ink-50 text-xs uppercase text-ink-500">
                <tr><th className="px-3 py-2">#</th><th className="px-3 py-2">Photo</th><th className="px-3 py-2">Name</th><th className="px-3 py-2">Designation</th><th className="px-3 py-2">Qualification</th><th className="px-3 py-2">Section</th></tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} className="border-t border-ink-100">
                    <td className="px-3 py-2 text-ink-400">{i + 1}</td>
                    <td className="px-3 py-2">
                      {r.file ? <Thumb file={r.file} /> : r.photo ? <span className="text-xs text-ink-500">link</span> : <span className="text-xs text-ink-400">none</span>}
                      {r.problem && <span className="mt-1 flex items-center gap-1 text-xs text-amber-700"><TriangleAlert className="h-3 w-3" /> {r.problem}</span>}
                    </td>
                    <td className="px-3 py-2 font-semibold text-ink-900">{r.name}</td>
                    <td className="px-3 py-2">{r.designation}</td>
                    <td className="px-3 py-2">{r.qualification}</td>
                    <td className="px-3 py-2">{r.department}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {unusedPhotos > 0 && <p className="mt-3 text-sm text-amber-700">{unusedPhotos} chosen photo{unusedPhotos > 1 ? "s don't" : " doesn't"} match anyone in the list and won&apos;t be used.</p>}
          <label className="mt-4 flex items-center gap-2 text-sm text-ink-700">
            <input type="checkbox" checked={hideOthers} onChange={(e) => setHideOthers(e.target.checked)} className="h-4 w-4 accent-brand-500" />
            Hide staff who aren&apos;t in this list (they&apos;re kept in the admin panel, not deleted)
          </label>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <button type="button" onClick={run} disabled={Boolean(busy)} className="btn btn-primary disabled:opacity-60">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} {busy || `Save ${rows.length} staff`}
            </button>
            {result && (
              <p className={`text-sm ${result.ok ? "text-green-700" : "text-red-700"}`}>
                {result.message} {result.ok && <Link href="/faculty" target="_blank" className="font-semibold underline">View Faculty page</Link>}
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

function Thumb({ file }: { file: File }) {
  const url = useMemo(() => URL.createObjectURL(file), [file]);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="" className="h-10 w-10 rounded-full object-cover" />;
}
