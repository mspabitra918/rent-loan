import { BrandMark } from "@/components/Brand";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell grid min-h-dvh content-center justify-items-start py-20">
      <BrandMark className="mb-8 size-14" />
      <h1 className="text-4xl lg:text-5xl">We could not find that page</h1>
      <p className="mt-3 max-w-prose">The address may be wrong, or the page may have moved.</p>
      <Link href="/" className="btn btn-primary mt-6">
        Go to the application
      </Link>
    </main>
  );
}
