"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isLogin = mode === "login";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await (isLogin ? api.login : api.register)(email, password);
      router.replace("/workspace");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-5xl items-center gap-12 px-6 py-12 md:grid-cols-2">
      <section aria-label="What DocChat does">
        <h1 className="font-serif text-4xl leading-tight">Ask your documents. See the exact sentence behind every answer.</h1>
        <p className="mt-5 max-w-md font-serif text-lg leading-relaxed text-muted">
          Upload contracts, policies and reports. Every answer quotes the passage it came from, and if your documents don&apos;t
          say, DocChat says so instead of guessing.
        </p>
        <figure className="mt-8 max-w-md rounded-md border border-rule bg-white p-4 font-serif text-[15px] leading-relaxed">
          <figcaption className="mb-2 font-sans text-xs text-muted">lease.pdf · page 4</figcaption>
          The tenant shall give <mark>sixty (60) days written notice</mark> before vacating the premises.
        </figure>
      </section>

      <form onSubmit={submit} className="rounded-lg border border-rule bg-white p-6 shadow-sm" aria-labelledby="auth-title">
        <h2 id="auth-title" className="text-xl font-semibold">{isLogin ? "Sign in" : "Create your account"}</h2>
        <p className="mt-1 text-sm text-muted">Your documents are visible only to you.</p>

        <label className="mt-5 block text-sm font-medium" htmlFor="email">Email</label>
        <input id="email" type="email" required autoComplete="email" className="input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} />

        <label className="mt-4 block text-sm font-medium" htmlFor="password">Password</label>
        <input id="password" type="password" required minLength={8} autoComplete={isLogin ? "current-password" : "new-password"} className="input mt-1" value={password} onChange={(e) => setPassword(e.target.value)} />
        {!isLogin && <p className="mt-1 text-xs text-muted">At least 8 characters.</p>}

        {error && <p role="alert" className="mt-4 text-sm text-alert">{error}</p>}

        <button type="submit" disabled={busy} className="btn-primary mt-5 w-full">
          {busy ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
        </button>
        <p className="mt-4 text-center text-sm text-muted">
          {isLogin ? "New here? " : "Already have an account? "}
          <Link href={isLogin ? "/register" : "/login"} className="font-medium text-ink underline">
            {isLogin ? "Create an account" : "Sign in"}
          </Link>
        </p>
      </form>
    </main>
  );
}
