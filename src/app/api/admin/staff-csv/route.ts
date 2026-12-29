import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { toCsv } from "@/lib/csv";

export const dynamic = "force-dynamic";

/** Downloads the current staff list as a spreadsheet (CSV) to edit and upload again. */
export async function GET(req: Request) {
  if (!(await getSession())) return new Response("Unauthorised", { status: 401 });
  const template = new URL(req.url).searchParams.get("template") === "1";
  const header = ["Order", "Name", "Designation", "Qualification", "Section", "Photo"];
  const rows = template
    ? [header, [1, "Mrs. Example Sharma", "Principal", "M.A., B.Ed.", "D.A.V. Leaders", "example-sharma.jpg"], [2, "Mr. Example Verma", "PGT - Physics", "M.Sc., B.Ed.", "Senior Secondary School Staff", ""]]
    : [header, ...(await prisma.faculty.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] })).map((f, i) => [i + 1, f.name, f.designation, f.qualification, f.department, f.photo])];
  return new Response("\uFEFF" + toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${template ? "staff-template" : "staff"}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
