import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { BulkStaff } from "./BulkStaff";

export default function StaffBulkPage() {
  return (
    <>
      <Link href="/admin/r/faculty" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-ink-500 hover:text-brand-600"><ArrowLeft className="h-4 w-4" /> Faculty</Link>
      <AdminHeader title="Bulk add or update staff" description="Add or update many staff members at once, with their photos. The website shows them in the same order as your sheet." />
      <BulkStaff />
    </>
  );
}
