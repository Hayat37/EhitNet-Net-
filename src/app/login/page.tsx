"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense, type FormEvent } from "react";
import { StudentProvider, useStudent } from "@/lib/student/student-context";

function LoginForm() {
  const { login, token, loading } = useStudent();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && token) {
    router.replace(searchParams.get("next") || "/student/dashboard");
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      router.replace(searchParams.get("next") || "/student/dashboard");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFF9F6] p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-[#EDE2E6] bg-white p-6 shadow-[0_8px_30px_rgba(75,41,66,0.08)] sm:p-8">
        <div className="mb-6">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4B2942] text-xl font-bold text-white">e</span>
          <h1 className="mt-4 text-2xl font-bold text-[#343039]">Welcome to ehetNET</h1>
          <p className="mt-1 text-sm text-[#817780]">Sign in to your student support space.</p>
        </div>
        {error ? <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}
        <label className="block text-sm font-semibold text-[#343039]">
          Email
          <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-[#EDE2E6] px-4 py-3 font-normal focus:border-[#4B2942] focus:outline-none" />
        </label>
        <label className="mt-4 block text-sm font-semibold text-[#343039]">
          Password
          <input type="password" required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-[#EDE2E6] px-4 py-3 font-normal focus:border-[#4B2942] focus:outline-none" />
        </label>
        <button type="submit" disabled={submitting} className="mt-6 w-full rounded-xl bg-[#4B2942] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
          {submitting ? "Signing in..." : "Sign in"}
        </button>
        <p className="mt-5 text-center text-sm text-[#817780]">New student? <Link href="/register" className="font-semibold text-[#4B2942]">Create an account</Link></p>
      </form>
    </main>
  );
}

export default function LoginPage() {
  return (
    <StudentProvider>
      <Suspense fallback={<div className="min-h-screen bg-[#FFF9F6]" />}>
        <LoginForm />
      </Suspense>
    </StudentProvider>
  );
}
