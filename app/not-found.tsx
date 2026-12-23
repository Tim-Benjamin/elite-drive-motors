import Link from "next/link";
export default function NotFound() {
  return (
    <main className="shell grid min-h-[80vh] content-center justify-items-start gap-5">
      <h1 className="wide text-4xl lg:text-6xl">This page isn&apos;t here</h1>
      <p className="text-lg text-slate">The car may have been removed, or the link is wrong.</p>
      <Link href="/cars" className="btn btn-blue">Browse cars</Link>
    </main>
  );
}
