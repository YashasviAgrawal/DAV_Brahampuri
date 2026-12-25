"use client";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { testAi, testCloudinary } from "../../actions";

export function TestButton({ kind }: { kind: "ai" | "cloudinary" }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  return (
    <div>
      <button type="button" disabled={pending} onClick={() => start(async () => setResult(await (kind === "ai" ? testAi() : testCloudinary())))} className="btn btn-outline !px-4 !py-1.5 text-sm">
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} Test connection
      </button>
      {result && <p className={`mt-2 text-sm ${result.ok ? "text-green-700" : "text-red-700"}`}>{result.message}</p>}
    </div>
  );
}
