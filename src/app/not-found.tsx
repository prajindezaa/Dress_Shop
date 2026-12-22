import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F0E6] px-5 text-[#14213D]">
      <div className="max-w-md w-full rounded-2xl border border-[#E4DDD0] bg-white p-8 text-center shadow-xs space-y-4">
        <p className="text-xs uppercase tracking-[0.2em] text-[#D95D24] font-semibold">404</p>
        <h1 className="font-display text-4xl font-normal">Page Not Found</h1>
        <p className="text-sm text-[#4A5568]">
          The page you&apos;re looking for doesn&apos;t exist or was moved.
        </p>
        <Link
          href="/"
          className="inline-block rounded-xl bg-[#14213D] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
        >
          Back to Sunday Fit
        </Link>
      </div>
    </div>
  );
}
