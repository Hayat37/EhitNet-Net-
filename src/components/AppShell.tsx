"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRole, DemoRole } from "@/context/RoleContext";
import EhitNetLogo from "@/components/EhitNetLogo";

function isRouteAuthorized(pathname: string, role: DemoRole): boolean {
  if (pathname === "/login") return true;

  // Student-only routes
  if (pathname === "/" || pathname.startsWith("/student")) {
    return role === "STUDENT";
  }

  // Psychiatrist / Psychological Support Professional standalone workspace (Member 3)
  if (pathname.startsWith("/professional")) {
    return role === "PSYCHIATRIST";
  }

  // Confidential Safeguarding route (strictly isolated from Academic Admin & Psychiatrist)
  if (pathname.startsWith("/admin/safeguarding")) {
    return role === "SAFEGUARDING_OFFICER";
  }

  // SisterLink Senior Mentor Verification (A10)
  if (pathname.startsWith("/admin/mentors")) {
    return role === "ACADEMIC_ADMIN" || role === "SAFEGUARDING_OFFICER";
  }

  // Academic grade dispute queue
  if (pathname.startsWith("/admin/academic")) {
    return role === "ACADEMIC_ADMIN";
  }

  // Directorate overview (/admin)
  if (pathname === "/admin" || pathname.startsWith("/admin")) {
    return (
      role === "ACADEMIC_ADMIN" ||
      role === "SAFEGUARDING_OFFICER" ||
      role === "PSYCHIATRIST"
    );
  }

  return true;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { role, lang, setLang, userName, currentUser, logoutUser } = useRole();
  const pathname = usePathname();
  const router = useRouter();
  const [quickExit, setQuickExit] = useState(false);

  const authorized = isRouteAuthorized(pathname, role);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setQuickExit(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Redirect unauthorized route access cleanly to /login
  useEffect(() => {
    if (!authorized) {
      router.replace("/login?unauthorized=1");
    }
  }, [authorized, router]);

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

  // Render /login cleanly without the inner workspace sidebar
  if (pathname === "/login") {
    return <div className="min-h-screen bg-[#FAF6F7] text-[#35262C]">{children}</div>;
  }

  // Prevent flashing restricted content before redirect completes
  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#FAF6F7] flex items-center justify-center text-xs text-[#8C707A]">
        Verifying role permissions...
      </div>
    );
  }



  const studentNav = [
    { href: "/", label: lang === "AM" ? "መነሻ እና መመሪያ" : "Support Hub & Triage" },
    { href: "/student/communities", label: lang === "AM" ? "የተማሪ ማህበረሰቦች" : "Communities & Discussions" },
    { href: "/student/messages", label: lang === "AM" ? "ቀጥተኛ የድጋፍ መልእክት" : "Support Inbox" },
    { href: "/student/sisterlink", label: lang === "AM" ? "SisterLink • የልምድ ልውውጥ" : "SisterLink Mentorship" },
    { href: "/student/freshman-hub", label: lang === "AM" ? "የአዲስ ገቢ ተማሪዎች መመሪያ" : "Freshman Hub" },
    { href: "/student/support-guide", label: lang === "AM" ? "የደህንነት እና ድጋፍ መመሪያ" : "Student Support Guide" },
    { href: "/student/academic-review", label: lang === "AM" ? "የውጤት ማጣሪያ ጥያቄ" : "Academic Review Request" },
    { href: "/student/safeguarding", label: lang === "AM" ? "ሚስጥራዊ ጥበቃ ሪፖርት" : "Confidential Safeguarding" },
    { href: "/student/track", label: lang === "AM" ? "የጉዳይ ክትትል" : "My Cases & Tracking" },
  ];

  const psychiatristNav = [
    { href: "/professional/dashboard", label: lang === "AM" ? "የስነ-ልቦና ድጋፍ ማዕከል" : "Counseling Overview" },
    { href: "/professional/dashboard#requests", label: lang === "AM" ? "የምክር ጥያቄዎች" : "Counseling Requests" },
    { href: "/professional/dashboard#appointments", label: lang === "AM" ? "ቀጠሮዎች" : "Appointments & Schedule" },
  ];

  const academicAdminNav = [
    { href: "/admin", label: lang === "AM" ? "አጠቃላይ እይታ እና ኦዲት" : "Admin Overview & Audit" },
    { href: "/admin/academic", label: lang === "AM" ? "የትምህርት ጉዳዮች" : "Academic Cases" },
    { href: "/admin/mentors", label: lang === "AM" ? "የአማካሪዎች ማረጋገጫ" : "SisterLink Mentors" },
  ];

  const safeguardingNav = [
    { href: "/admin/safeguarding", label: lang === "AM" ? "ሚስጥራዊ የጥበቃ ጉዳዮች" : "Safeguarding Cases" },
    { href: "/admin/mentors", label: lang === "AM" ? "የአማካሪዎች ማረጋገጫ" : "SisterLink Mentors" },
    { href: "/admin", label: lang === "AM" ? "አጠቃላይ እይታ እና ኦዲት" : "Directorate Overview & Audit" },
  ];

  const navItems =
    role === "STUDENT"
      ? studentNav
      : role === "PSYCHIATRIST"
      ? psychiatristNav
      : role === "ACADEMIC_ADMIN"
      ? academicAdminNav
      : safeguardingNav;

  const homeHref =
    role === "STUDENT"
      ? "/"
      : role === "ACADEMIC_ADMIN"
      ? "/admin"
      : "/admin/safeguarding";

  return (
    <div className="min-h-screen flex bg-[#FAF6F7] text-[#35262C]">
      {/* Soft Dusty-Rose Sidebar */}
      <aside className="w-64 h-screen sticky top-0 overflow-y-auto bg-[#FDFBFC] border-r border-[#EDE2E5] flex flex-col justify-between shrink-0 z-20">
        <div>
          <div className="p-6 border-b border-[#EDE2E5]">
            <Link href={homeHref} className="block">
              <EhitNetLogo className="w-10 h-10" showWordmark />
            </Link>
          </div>

          <div className="p-4">
            <p className="px-3 text-[11px] font-medium uppercase tracking-wider text-[#A48993] mb-2">
              {role === "STUDENT"
                ? lang === "AM"
                  ? "የተማሪ አገልግሎቶች"
                  : "Student Sanctuary"
                : role === "PSYCHIATRIST"
                ? lang === "AM"
                  ? "የስነ-ልቦና እና ጤና ክፍል"
                  : "Counseling & Psychiatry"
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

        <div className="p-4 space-y-2.5">
          {role === "PSYCHIATRIST" && (
            <div className="rounded-2xl bg-[#F9EAEF] border border-[#EBCAD5] p-3.5">
              <span className="text-sm text-[#A85772] block mb-1">♡</span>
              <p className="text-xs font-semibold text-[#4A2C37]">A safe space matters.</p>
              <p className="text-[11px] text-[#7D5A66] mt-0.5 leading-relaxed">
                Every conversation deserves care, respect, and confidentiality.
              </p>
            </div>
          )}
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
              <span
                className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-[#FAF4F6] ${
                  currentUser?.verification_status === "ID_SUBMITTED" ? "bg-amber-400" : "bg-emerald-500"
                }`}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#35262C] truncate">
                {userName.split(" (")[0]}
              </p>
              <p className="text-[11px] text-[#8C707A] truncate">
                {userName.includes("(") ? userName.split("(")[1].replace(")", "") : role}
              </p>
              {currentUser?.student_or_staff_id && (
                <p className="text-[10px] text-[#9D6377] font-mono mt-0.5 truncate">
                  {currentUser.student_or_staff_id} •{" "}
                  {currentUser.verification_status === "ID_SUBMITTED" ? "ID Under Review" : "Verified"}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between px-1">
            <Link
              href="/login"
              className="text-xs font-medium text-[#8F4760] hover:text-[#6D4C57] transition"
            >
              {lang === "AM" ? "መለያ ቀይር / ይመዝገቡ" : "Switch Role / Login →"}
            </Link>
            <button
              type="button"
              onClick={() => {
                logoutUser();
                router.push("/login");
              }}
              className="text-[11px] text-[#8C707A] hover:text-[#35262C] transition"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 sticky top-0 z-30 bg-[#FDFBFC]/95 backdrop-blur-xs border-b border-[#EDE2E5] px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5ECEF] border border-[#EADCE0] text-xs font-medium text-[#6D4C57]">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  currentUser?.verification_status === "ID_SUBMITTED"
                    ? "bg-amber-400"
                    : "bg-emerald-500"
                }`}
              />
              {role === "STUDENT"
                ? "Student Sanctuary"
                : role === "PSYCHIATRIST"
                ? "Psychiatrist & Wellness"
                : role === "ACADEMIC_ADMIN"
                ? "Academic Admin"
                : "Safeguarding Directorate"}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {role === "STUDENT" && (
              <Link
                href="/student/messages"
                title="3 unread updates"
                className="relative px-3 py-1 rounded-full bg-[#FAF4F6] border border-[#EADCE0] text-xs font-medium text-[#6D4C57] hover:bg-[#F5E6EB] transition"
              >
                🔔 <span className="hidden sm:inline">Alerts</span>
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-[#A85772] !text-white text-[10px] font-bold">
                  3
                </span>
              </Link>
            )}
            <Link
              href="/login"
              className="px-3 py-1 rounded-full bg-[#F7EBF0] text-[#7D3B52] border border-[#E5C6D0] text-xs font-medium hover:bg-[#EED8E0] transition"
            >
              {lang === "AM" ? "መግቢያ" : "Login / ID Portal"}
            </Link>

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
