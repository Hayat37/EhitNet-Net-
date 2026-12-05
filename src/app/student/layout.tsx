"use client";

import { Suspense, type ReactNode } from "react";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useStudent } from "@/lib/student/student-context";
import { StudentProvider } from "@/lib/student/student-context";
import { StudentShell } from "@/components/student/StudentShell";

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <StudentProvider>
      <ProtectedStudentLayout>{children}</ProtectedStudentLayout>
    </StudentProvider>
  );
}

function ProtectedStudentLayout({ children }: { children: ReactNode }) {
  const { token, loading, error } = useStudent();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !token) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, token, pathname, router]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-[#FFF9F6] text-sm text-[#817780]">Loading your student space...</div>;
  }
  if (!token) {
    return null;
  }
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF9F6] p-6">
        <div className="max-w-md rounded-2xl border border-red-200 bg-white p-6 text-center">
          <p className="font-bold text-[#343039]">Could not connect to EhitNet</p>
          <p className="mt-2 text-sm text-[#817780]">{error}</p>
        </div>
      </div>
    );
  }
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF9F6]" />}>
      <StudentShell>{children}</StudentShell>
    </Suspense>
  );
}
