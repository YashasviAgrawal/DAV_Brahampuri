"use client";
import { useActionState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";

const GRADES = ["Play Group", "Nursery", "UKG", "Prep", "Class I", "Class II", "Class III", "Class IV", "Class V", "Class VI", "Class VII", "Class VIII", "Class IX", "Class X", "Class XI", "Class XII"];

export function EnquiryForm({ type }: { type: "admission" | "contact" }) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, null);

  if (state?.ok) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-green-50 p-10 text-center">
        <CheckCircle2 className="h-12 w-12 text-green-600" />
        <p className="text-lg font-semibold text-ink-900">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="type" value={type} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className={type === "admission" ? "" : "sm:col-span-2"}>
        <label className="label" htmlFor="name">{type === "admission" ? "Parent's name" : "Your name"} *</label>
        <input id="name" name="name" required className="input !py-3" placeholder="Full name" />
      </div>
      {type === "admission" && (
        <div>
          <label className="label" htmlFor="studentName">Child&apos;s name</label>
          <input id="studentName" name="studentName" className="input !py-3" placeholder="Child's full name" />
        </div>
      )}
      <div>
        <label className="label" htmlFor="phone">Mobile number *</label>
        <input id="phone" name="phone" required inputMode="tel" className="input !py-3" placeholder="10-digit mobile" />
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" className="input !py-3" placeholder="you@example.com" />
      </div>
      {type === "admission" && (
        <div className="sm:col-span-2">
          <label className="label" htmlFor="grade">Admission sought for</label>
          <select id="grade" name="grade" className="input !py-3" defaultValue="">
            <option value="" disabled>Select class</option>
            {GRADES.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
      )}
      <div className="sm:col-span-2">
        <label className="label" htmlFor="message">Message</label>
        <textarea id="message" name="message" rows={4} className="input !py-3" placeholder={type === "admission" ? "Any questions about admission?" : "How can we help?"} />
      </div>
      {state && !state.ok && <p className="text-sm font-medium text-red-600 sm:col-span-2">{state.message}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {type === "admission" ? "Submit Enquiry" : "Send Message"}
        </button>
      </div>
    </form>
  );
}
