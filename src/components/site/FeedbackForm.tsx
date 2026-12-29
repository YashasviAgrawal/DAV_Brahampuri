"use client";
import { useActionState, useRef, useState } from "react";
import { Camera, CheckCircle2, Loader2, Send, Star, X } from "lucide-react";
import { submitFeedback, type FeedbackState } from "@/app/actions/feedback";

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export function FeedbackForm() {
  const [state, action, pending] = useActionState<FeedbackState, FormData>(submitFeedback, null);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [photoError, setPhotoError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  // Shrink the photo in the browser (max 800 px, JPEG) so it uploads quickly.
  async function pickPhoto(file: File) {
    setPhotoError("");
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setPhotoError("Please choose a JPG, PNG or WebP photo.");
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
      if (!blob) throw new Error();
      if (photo) URL.revokeObjectURL(photo.url);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setPhotoError("That photo couldn't be read. Please try another one.");
    }
  }

  const submit = (fd: FormData) => {
    fd.delete("photo");
    if (photo) fd.set("photo", photo.blob, "photo.jpg");
    return action(fd);
  };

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
    <form action={submit} className="grid gap-4 sm:grid-cols-2">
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
      <div className="sm:col-span-2">
        <span className="label">Your photo (optional)</span>
        <div className="flex items-center gap-4">
          {photo ? (
            <span className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt="Your photo" className="h-16 w-16 rounded-full object-cover ring-2 ring-brand-200" />
              <button type="button" onClick={() => { URL.revokeObjectURL(photo.url); setPhoto(null); }} className="absolute -right-1 -top-1 rounded-full bg-ink-900 p-1 text-white" aria-label="Remove photo"><X className="h-3 w-3" /></button>
            </span>
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ink-100 text-ink-400"><Camera className="h-6 w-6" /></span>
          )}
          <button type="button" onClick={() => fileInput.current?.click()} className="btn btn-outline !py-2 text-sm">{photo ? "Change photo" : "Add a photo"}</button>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) pickPhoto(f); e.target.value = ""; }} />
        </div>
        {photoError ? <p className="mt-1 text-sm text-red-600">{photoError}</p> : <p className="mt-1 text-xs text-ink-500">Shown with your review once the school approves it.</p>}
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
