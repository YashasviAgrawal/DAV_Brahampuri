"use client";
import { useActionState, useState } from "react";
import { CheckCircle2, Loader2, Send, Star } from "lucide-react";
import { submitFeedback, type FeedbackState } from "@/app/actions/feedback";

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export function FeedbackForm() {
  const [state, action, pending] = useActionState<FeedbackState, FormData>(submitFeedback, null);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);

  if (state?.ok) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-green-50 p-10 text-center">
        <CheckCircle2 className="h-12 w-12 text-green-600" />
        <p className="text-lg font-semibold text-ink-900">{state.message}</p>
      </div>
    );
  }

  const shown = hover || rating;
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <input type="hidden" name="rating" value={rating} />
      <div className="sm:col-span-2">
        <span className="label">Your rating *</span>
        <div className="flex items-center gap-3" onMouseLeave={() => setHover(0)}>
          <div className="flex gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={rating === i}
                aria-label={`${i} star${i > 1 ? "s" : ""}`}
                onClick={() => setRating(i)}
                onMouseEnter={() => setHover(i)}
                className="rounded p-0.5 transition hover:scale-110"
              >
                <Star className={`h-9 w-9 ${i <= shown ? "fill-amber-400 text-amber-400" : "fill-ink-100 text-ink-300"}`} />
              </button>
            ))}
          </div>
          <span className="text-sm font-semibold text-ink-600">{LABELS[shown]}</span>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="fb-name">Your name *</label>
        <input id="fb-name" name="name" required className="input !py-3" placeholder="Full name" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="fb-relation">You are a</label>
          <select id="fb-relation" name="relation" className="input !py-3">
            <option>Parent</option>
            <option>Guardian</option>
            <option>Student</option>
            <option>Alumnus</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="fb-class">Child&apos;s class</label>
          <input id="fb-class" name="studentClass" className="input !py-3" placeholder="e.g. Class V" />
        </div>
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="fb-review">Your review *</label>
        <textarea id="fb-review" name="review" required minLength={10} maxLength={1200} rows={5} className="input" placeholder="Tell other parents about your experience with the school" />
      </div>
      <div>
        <label className="label" htmlFor="fb-phone">Mobile number</label>
        <input id="fb-phone" name="phone" inputMode="tel" className="input !py-3" placeholder="Not shown on the website" />
      </div>
      <div>
        <label className="label" htmlFor="fb-email">Email</label>
        <input id="fb-email" name="email" type="email" className="input !py-3" placeholder="Not shown on the website" />
      </div>
      {state && !state.ok && <p className="text-sm text-red-600 sm:col-span-2">{state.message}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
        <p className="text-xs text-ink-500">Reviews are published after the school checks them. Your phone and email stay private.</p>
        <button type="submit" disabled={pending} className="btn btn-primary">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Submit feedback
        </button>
      </div>
    </form>
  );
}
