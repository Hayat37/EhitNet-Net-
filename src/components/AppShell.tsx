"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRole, DemoRole } from "@/context/RoleContext";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { role, setRole, lang, setLang, userName } = useRole();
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
    if (newRole === "STUDENT") router.push("/");
    if (newRole === "ACADEMIC_ADMIN") router.push("/admin");
    if (newRole === "SAFEGUARDING_OFFICER") router.push("/admin/safeguarding");
  };

  if (quickExit) {
    return (
      <div className="min-h-screen bg-stone-50 text-stone-800 p-8 font-sans">
        <div className="max-w-4xl mx-auto bg-white border border-stone-200 rounded-xl p-6">
          <div className="flex justify-between items-center border-b border-stone-200 pb-4 mb-6">
            <div>
              <h1 className="text-xl font-semibold text-stone-900">University Digital Library & OPAC</h1>
              <p className="text-sm text-stone-500">Academic Journals, Course Reserves & Research Database</p>
            </div>
            <button
              onClick={() => setQuickExit(false)}
              className="text-xs text-stone-500 hover:text-stone-700 border border-stone-200 px-3 py-1.5 rounded-lg"
            >
              Return to Portal
            </button>
          </div>
          <input
            type="text"
            placeholder="Search textbooks, IEEE papers, past exam archives..."
            className="w-full border border-stone-300 rounded-lg px-4 py-2.5 text-sm mb-6"
          />
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 border border-stone-200 rounded-lg bg-stone-50">
              <p className="font-medium">Introduction to Database Systems (4th Ed.)</p>
              <p className="text-stone-500 text-xs mt-1">Available • Main Library Reserve Shelf B4</p>
            </div>
            <div className="p-4 border border-stone-200 rounded-lg bg-stone-50">
              <p className="font-medium">Discrete Mathematics and Its Applications</p>
              <p className="text-stone-500 text-xs mt-1">Available • Science Library Digital Copy</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const studentNav = [
    { href: "/", label: lang === "AM" ? "መነሻ እና መመሪያ" : "Support Hub & Triage" },
    { href: "/student/academic-review", label: lang === "AM" ? "የውጤት ማጣሪያ ጥያቄ" : "Academic Review Request" },
    { href: "/student/safeguarding", label: lang === "AM" ? "ሚስጥራዊ ጥበቃ ሪፖርት" : "Confidential Safeguarding" },
    { href: "/student/track", label: lang === "AM" ? "የጉዳይ ክትትል" : "My Cases & Tracking" },
  ];

  const adminNav = [
    { href: "/admin", label: lang === "AM" ? "አጠቃላይ እይታ እና ኦዲት" : "Admin Overview & Audit" },
    { href: "/admin/academic", label: lang === "AM" ? "የትምህርት ጉዳዮች" : "Academic Cases" },
    { href: "/admin/safeguarding", label: lang === "AM" ? "ሚስጥራዊ የጥበቃ ጉዳዮች" : "Safeguarding Cases" },
  ];

  const navItems = role === "STUDENT" ? studentNav : adminNav;

  return (
    <div className="min-h-screen flex bg-[#FAF6F7] text-[#35262C]">
      {/* Soft Dusty-Rose Sidebar */}
      <aside className="w-64 bg-[#FDFBFC] border-r border-[#EDE2E5] flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-[#EDE2E5]">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#F3DFE5] text-[#8F4760] border border-[#E5C6D0] flex items-center justify-center font-semibold text-base">
                እ
              </div>
              <div>
                <div className="font-semibold text-base tracking-tight text-[#4A2C37]">
                  EhitNet <span className="text-xs font-normal text-[#9D6377]">እህትNet</span>
                </div>
                <p className="text-[11px] text-[#8C707A]">
                  {lang === "AM" ? "የሴት ተማሪዎች ጥበቃ መድረክ" : "Sisterhood & Student Support"}
                </p>
              </div>
            </Link>
          </div>

          <div className="p-4">
            <p className="px-3 text-[11px] font-medium uppercase tracking-wider text-[#A48993] mb-2">
              {role === "STUDENT"
                ? lang === "AM"
                  ? "የተማሪ አገልግሎቶች"
                  : "Student Sanctuary"
                : lang === "AM"
                ? "የአስተዳደር ክፍል"
                : "Directorate Workspace"}
            </p>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block px-3.5 py-2.5 rounded-xl text-sm transition ${
                      active
                        ? "bg-[#F5E6EB] text-[#7D3B52] font-medium"
                        : "text-[#6B535C] hover:bg-[#F8EFF2]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-4">
          <div className="rounded-2xl bg-[#FAF4F6] border border-[#EADCE0] p-3.5 flex items-center gap-3">
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-full bg-[#EED8E0] text-[#7D3B52] flex items-center justify-center text-xs font-semibold">
                {userName
                  .replace("Dr. ", "")
                  .replace("W/ro ", "")
                  .split(" ")
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join("")}
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#FAF4F6]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#35262C] truncate">
                {userName.split(" (")[0]}
              </p>
              <p className="text-[11px] text-[#8C707A] truncate">
                {userName.includes("(") ? userName.split("(")[1].replace(")", "") : role}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-[#FDFBFC]/90 backdrop-blur-xs border-b border-[#EDE2E5] px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="text-xs text-[#8C707A]">View as:</span>
            <div className="inline-flex rounded-full bg-[#F5ECEF] p-1 border border-[#EADCE0]">
              {(["STUDENT", "ACADEMIC_ADMIN", "SAFEGUARDING_OFFICER"] as DemoRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => handleRoleSwitch(r)}
                  className={`px-3.5 py-1 rounded-full text-xs font-medium transition ${
                    role === r
                      ? "bg-[#A85772] !text-white"
                      : "text-[#6B535C] hover:text-[#4A2C37]"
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

          <div className="flex items-center gap-2.5">
            <div className="inline-flex rounded-full bg-[#F5ECEF] p-0.5 border border-[#EADCE0]">
              <button
                onClick={() => setLang("EN")}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${
                  lang === "EN" ? "bg-white text-[#7D3B52] shadow-2xs" : "text-[#8C707A]"
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang("AM")}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${
                  lang === "AM" ? "bg-white text-[#7D3B52] shadow-2xs" : "text-[#8C707A]"
                }`}
              >
                አማ
              </button>
            </div>

            <button
              onClick={() => setQuickExit(true)}
              title="Press ESC anytime to hide screen"
              className="px-3.5 py-1.5 rounded-full bg-[#F9EAEF] text-[#9E4763] border border-[#EBCAD5] text-xs font-medium hover:bg-[#F3DCE4] transition"
            >
              {lang === "AM" ? "በፍጥነት ውጣ (ESC)" : "Quick Exit (ESC)"}
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-10 max-w-5xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
