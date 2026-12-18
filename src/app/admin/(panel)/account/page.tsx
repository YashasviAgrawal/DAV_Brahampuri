import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { removeAdmin } from "../../actions";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { AddAdminForm, PasswordForm } from "./forms";

export default async function AccountPage() {
  const s = await requireAdmin();
  const admins = await prisma.adminUser.findMany({ orderBy: { createdAt: "asc" } });
  const me = admins.find((a) => a.id === s.uid);
  return (
    <>
      <AdminHeader title="My account" description="Change your name or password, and manage who can log in." />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-ink-200 bg-white p-6">
          <h2 className="mb-4 font-sans text-lg font-bold">Profile & password</h2>
          <PasswordForm name={me?.name ?? ""} email={me?.email ?? s.email} />
        </section>
        <section className="rounded-2xl border border-ink-200 bg-white p-6">
          <h2 className="mb-4 font-sans text-lg font-bold">Admins</h2>
          <ul className="mb-6 divide-y divide-ink-100">
            {admins.map((a) => (
              <li key={a.id} className="flex items-center justify-between py-3 text-sm">
                <div><p className="font-semibold">{a.name}</p><p className="text-ink-500">{a.email}</p></div>
                {a.id === s.uid ? (
                  <span className="text-xs text-ink-400">You</span>
                ) : (
                  <form action={removeAdmin.bind(null, a.id)}>
                    <SubmitButton className="!bg-transparent !px-3 !py-1 text-xs !text-red-600 hover:!bg-red-50" confirm={`Remove ${a.email}?`} pendingText="…">Remove</SubmitButton>
                  </form>
                )}
              </li>
            ))}
          </ul>
          <h3 className="mb-3 font-sans font-bold">Add another admin</h3>
          <AddAdminForm />
        </section>
      </div>
    </>
  );
}
