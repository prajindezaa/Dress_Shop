"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F0E6] px-5 text-[#14213D]">
      <div className="max-w-md w-full rounded-2xl border border-[#E4DDD0] bg-white p-8 text-center shadow-xs space-y-4">
        <h1 className="font-display text-3xl font-normal">Something went wrong</h1>
        <p className="text-sm text-[#4A5568]">
          An unexpected error occurred. Please try again.
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl bg-[#D95D24] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-xl border border-[#14213D] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
