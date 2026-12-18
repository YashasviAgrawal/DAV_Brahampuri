"use client";
import { useActionState } from "react";
import { addAdmin, changePassword } from "../../actions";
import { SubmitButton } from "@/components/admin/SubmitButton";

export function PasswordForm({ name, email }: { name: string; email: string }) {
  const [state, action] = useActionState(changePassword, undefined);
  return (
    <form action={action} className="space-y-4">
      <div><label className="label">Email</label><input value={email} disabled className="input bg-ink-50" /></div>
      <div><label className="label">Name</label><input name="name" defaultValue={name} className="input" /></div>
      <div><label className="label">Current password</label><input name="current" type="password" required className="input" autoComplete="current-password" /></div>
      <div><label className="label">New password (leave empty to keep)</label><input name="next" type="password" className="input" autoComplete="new-password" /></div>
      <div><label className="label">Repeat new password</label><input name="confirm" type="password" className="input" autoComplete="new-password" /></div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.ok && <p className="text-sm text-green-700">Saved.</p>}
      <SubmitButton>Save</SubmitButton>
    </form>
  );
}

export function AddAdminForm() {
  const [state, action] = useActionState(addAdmin, undefined);
  return (
    <form action={action} className="space-y-3">
      <input name="name" placeholder="Name" className="input" />
      <input name="email" type="email" placeholder="Email" required className="input" />
      <input name="password" type="password" placeholder="Password (8+ characters)" required className="input" autoComplete="new-password" />
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.ok && <p className="text-sm text-green-700">Admin added.</p>}
      <SubmitButton>Add admin</SubmitButton>
    </form>
  );
}
