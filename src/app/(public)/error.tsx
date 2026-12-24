"use client";

import { BrandMark } from "@/components/Brand";

export default function PublicError({ retry }: { retry: () => void }) {
  return (
    <main className="shell grid min-h-dvh content-center justify-items-start py-20">
      <BrandMark className="mb-8 size-14" />
      <h1 className="text-4xl lg:text-5xl">This page did not load</h1>
      <p className="mt-3 max-w-prose">Something went wrong on our side. Please try again.</p>
      <button type="button" className="btn btn-primary mt-6" onClick={() => retry()}>
        Try again
      </button>
    </main>
  );
}
