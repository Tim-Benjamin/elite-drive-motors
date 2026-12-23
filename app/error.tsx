"use client";
export default function ErrorPage() {
  return (
    <main className="shell grid min-h-[80vh] content-center justify-items-start gap-5">
      <h1 className="wide text-4xl lg:text-6xl">This page didn&apos;t load</h1>
      <p className="text-lg text-slate">Check your connection, then load it again.</p>
      <button onClick={() => window.location.reload()} className="btn btn-blue">Load again</button>
    </main>
  );
}
