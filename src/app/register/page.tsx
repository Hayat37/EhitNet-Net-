"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { StudentProvider, useStudent } from "@/lib/student/student-context";

function RegisterForm() {
  const { register } = useStudent();
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(fullName, email, password);
      router.replace("/student/dashboard");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFF9F6] p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-[#EDE2E6] bg-white p-6 shadow-[0_8px_30px_rgba(75,41,66,0.08)] sm:p-8">
        <h1 className="text-2xl font-bold text-[#343039]">Create your student account</h1>
        <p className="mt-1 text-sm text-[#817780]">Demo registration creates a STUDENT account only.</p>
        {error ? <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}
        <label className="mt-6 block text-sm font-semibold text-[#343039]">Full name
          <input required minLength={2} value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-2 w-full rounded-xl border border-[#EDE2E6] px-4 py-3 font-normal focus:border-[#4B2942] focus:outline-none" />
        </label>
        <label className="mt-4 block text-sm font-semibold text-[#343039]">Email
          <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-[#EDE2E6] px-4 py-3 font-normal focus:border-[#4B2942] focus:outline-none" />
        </label>
        <label className="mt-4 block text-sm font-semibold text-[#343039]">Password
          <input type="password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-[#EDE2E6] px-4 py-3 font-normal focus:border-[#4B2942] focus:outline-none" />
        </label>
        <button type="submit" disabled={submitting} className="mt-6 w-full rounded-xl bg-[#4B2942] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">{submitting ? "Creating account..." : "Create account"}</button>
        <p className="mt-5 text-center text-sm text-[#817780]">Already registered? <Link href="/login" className="font-semibold text-[#4B2942]">Sign in</Link></p>
      </form>
    </main>
  );
}

export default function RegisterPage() {
  return <StudentProvider><RegisterForm /></StudentProvider>;
}
