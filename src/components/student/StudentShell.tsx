"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useStudent } from "@/lib/student/student-context";

const mainLinks = [
  { href: "/student/dashboard", label: "Overview", icon: "O" },
  { href: "/student/profile", label: "My Profile", icon: "P" },
  { href: "/student/communities", label: "Communities", icon: "C" },
  { href: "/student/my-communities", label: "My Communities", icon: "J" },
  { href: "/student/messages", label: "Messages", icon: "M" },
  { href: "/student/notifications", label: "Notifications", icon: "N" },
];

const integrationLinks = [
  { href: "/student/dashboard#academic-support", label: "Academic Support", icon: "A" },
  { href: "/student/dashboard#confidential-reporting", label: "Confidential Reporting", icon: "R" },
  { href: "/student/dashboard#sister-link", label: "SisterLink", icon: "S" },
  { href: "/student/dashboard#freshman-hub", label: "Freshman Hub", icon: "F" },
  { href: "/student/dashboard#student-guide", label: "Student Support Guide", icon: "G" },
  { href: "/student/dashboard#psychological-support", label: "Psychological Support", icon: "Y" },
];

function ShellIcon({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F8DDE5] text-xs font-bold text-[#4B2942]">
      {children}
    </span>
  );
}

export function StudentShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const { student, notifications, logout } = useStudent();
  const unreadCount = notifications.filter((notification) => !notification.readAt).length;

  const renderLink = (link: { href: string; label: string; icon: string }) => {
    const active = pathname === link.href || (link.href !== "/student/dashboard" && pathname.startsWith(link.href));
    return (
      <Link
        key={link.href}
        href={link.href}
        onClick={() => setMenuOpen(false)}
        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
          active
            ? "bg-[#4B2942] text-white"
            : "text-[#817780] hover:bg-[#FFF2F5] hover:text-[#4B2942]"
        }`}
      >
        <ShellIcon>{link.icon}</ShellIcon>
        <span>{link.label}</span>
        {link.label === "Notifications" && unreadCount > 0 ? (
          <span className="ml-auto rounded-full bg-[#F8DDE5] px-2 py-0.5 text-xs font-bold text-[#4B2942]">
            {unreadCount}
          </span>
        ) : null}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-[#FFF9F6]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[270px] border-r border-[#EDE2E6] bg-white px-4 py-5 transition-transform lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-6 flex items-center justify-between px-2">
          <Link href="/student/dashboard" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#4B2942] text-lg font-bold text-white">e</span>
            <div>
              <p className="font-bold text-[#4B2942]">ehetNET</p>
              <p className="text-xs text-[#817780]">Student space</p>
            </div>
          </Link>
          <button type="button" onClick={() => setMenuOpen(false)} className="rounded-lg p-2 text-[#817780] lg:hidden" aria-label="Close navigation">
            ×
          </button>
        </div>
        <nav className="max-h-[calc(100vh-112px)] space-y-1 overflow-y-auto">
          {mainLinks.map(renderLink)}
          <p className="px-3 pb-2 pt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#817780]">Support modules</p>
          {integrationLinks.map(renderLink)}
        </nav>
      </aside>
      {menuOpen ? <button type="button" aria-label="Close navigation" className="fixed inset-0 z-30 bg-[#343039]/20 lg:hidden" onClick={() => setMenuOpen(false)} /> : null}

      <div className="lg:pl-[270px]">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-[#EDE2E6] bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setMenuOpen(true)} className="rounded-xl border border-[#EDE2E6] px-3 py-2 text-[#4B2942] lg:hidden" aria-label="Open navigation">☰</button>
            <div className="hidden sm:block">
              <p className="text-xs text-[#817780]">Welcome back</p>
              <p className="font-semibold text-[#343039]">{student.fullName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/student/notifications" className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#EDE2E6] text-[#4B2942]" aria-label={`${unreadCount} unread notifications`}>
              N
              {unreadCount > 0 ? <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#C94F72]" /> : null}
            </Link>
            <Link href="/student/profile" className="flex items-center gap-2 rounded-full border border-[#EDE2E6] py-1 pl-1 pr-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3C9D7] text-xs font-bold text-[#4B2942]">
                {student.fullName.split(" ").map((name) => name[0]).join("").slice(0, 2)}
              </span>
              <span className="hidden text-sm font-semibold text-[#4B2942] sm:block">Profile</span>
            </Link>
            <button type="button" onClick={async () => { await logout(); router.replace("/login"); }} className="hidden rounded-xl border border-[#EDE2E6] px-3 py-2 text-sm font-semibold text-[#817780] sm:block">Logout</button>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
