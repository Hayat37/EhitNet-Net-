"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRole, DemoRole } from "@/context/RoleContext";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { role, setRole, userName } = useRole();
  const pathname = usePathname();
  const router = useRouter();
  const [quickExit, setQuickExit] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setQuickExit(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleRoleSwitch = (newRole: DemoRole) => {
    setRole(newRole);
    if (newRole === "STUDENT") router.push("/student/academic-review");
    if (newRole === "ACADEMIC_ADMIN") router.push("/admin");
    if (newRole === "SAFEGUARDING_OFFICER") router.push("/admin/safeguarding");
  };

  if (quickExit) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 p-8 font-sans">
        <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
          <div className="flex justify-between items-center border-b pb-4 mb-6">
            <div>
              <h1 className="text-xl font-bold text-slate-900">University Digital Library & OPAC</h1>
              <p className="text-sm text-slate-500">Academic Journals, Course Reserves & Research Database</p>
            </div>
            <button
              onClick={() => setQuickExit(false)}
              className="text-xs text-slate-400 hover:text-slate-600 border border-slate-200 px-3 py-1.5 rounded"
            >
              Return to Portal
            </button>
          </div>
          <input
            type="text"
            placeholder="Search textbooks, IEEE papers, past exam archives..."
            className="w-full border border-slate-300 rounded-md px-4 py-2.5 text-sm mb-6"
          />
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 border rounded bg-slate-50">
              <p className="font-semibold">Introduction to Database Systems (4th Ed.)</p>
              <p className="text-slate-500 text-xs mt-1">Available • Main Library Reserve Shelf B4</p>
            </div>
            <div className="p-4 border rounded bg-slate-50">
              <p className="font-semibold">Discrete Mathematics and Its Applications</p>
              <p className="text-slate-500 text-xs mt-1">Available • Science Library Digital Copy</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const studentNav = [
    { href: "/student/academic-review", label: "Academic Review Request" },
    { href: "/student/safeguarding", label: "Confidential Safeguarding" },
    { href: "/student/track", label: "My Cases & Tracking" },
  ];

  const adminNav = [
    { href: "/admin", label: "Admin Overview & Audit" },
    { href: "/admin/academic", label: "Academic Cases" },
    { href: "/admin/safeguarding", label: "Safeguarding Cases" },
  ];

  const navItems = role === "STUDENT" ? studentNav : adminNav;

  return (
    <div className="min-h-screen flex bg-[#FAF9FB] text-[#1E1B24]">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#E6DFEC] flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-[#E6DFEC]">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#5B2C6F] text-white flex items-center justify-center font-bold text-lg">
                እ
              </div>
              <div>
                <div className="font-bold text-lg tracking-tight text-[#5B2C6F]">
                  EhitNet <span className="text-xs font-normal text-slate-500">እህትNet</span>
                </div>
                <p className="text-[11px] text-slate-500">Academic & Safeguarding Portal</p>
              </div>
            </Link>
          </div>

          <div className="p-4">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              {role === "STUDENT" ? "Student Protection" : "Directorate Workspace"}
            </p>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                      active
                        ? "bg-[#F4EFF7] text-[#5B2C6F] font-semibold border border-[#DFD1E8]"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-4 pb-14 border-t border-[#E6DFEC] bg-[#F4EFF7]/50">
          <p className="text-xs font-semibold text-[#5B2C6F]">Signed in as</p>
          <p className="text-xs text-slate-600 mt-0.5 truncate">{userName}</p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-[#E6DFEC] px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Demo Role:</span>
            <div className="inline-flex rounded-lg bg-[#F4EFF7] p-1 border border-[#E6DFEC]">
              {(["STUDENT", "ACADEMIC_ADMIN", "SAFEGUARDING_OFFICER"] as DemoRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => handleRoleSwitch(r)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                    role === r
                      ? "bg-[#5B2C6F] text-white shadow-xs"
                      : "text-slate-600 hover:text-[#5B2C6F]"
                  }`}
                >
                  {r === "STUDENT"
                    ? "Student"
                    : r === "ACADEMIC_ADMIN"
                    ? "Academic Admin"
                    : "Safeguarding Officer"}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setQuickExit(true)}
            title="Press ESC anytime to hide screen"
            className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-100 transition"
          >
            Quick Exit (ESC)
          </button>
        </header>

        <main className="flex-1 p-6 md:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
