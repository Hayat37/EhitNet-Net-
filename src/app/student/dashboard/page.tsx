"use client";

import Link from "next/link";
import { useStudent } from "@/lib/student/student-context";

export default function DashboardPage() {
  const { student, communities, posts, notifications, conversations } = useStudent();
  const unreadNotifications = notifications.filter((item) => !item.readAt).length;
  const joinedCount = communities.filter((community) => community.joined).length;
  const stats = [
    { label: "Joined communities", value: joinedCount, href: "/student/communities", accent: "bg-[#F8DDE5]" },
    { label: "Unread messages", value: conversations.reduce((total, conversation) => total + conversation.unreadCount, 0), href: "/student/messages", accent: "bg-[#EDE2FF]" },
    { label: "Unread notifications", value: unreadNotifications, href: "/student/notifications", accent: "bg-[#FFF1C7]" },
    { label: "Pending requests", value: 1, href: "/student/dashboard#freshman-hub", accent: "bg-[#DDF3E5]" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-[#817780]">Student dashboard</p>
        <h1 className="mt-1 text-2xl font-bold text-[#343039] sm:text-3xl">Good morning, {student.fullName.split(" ")[0]}</h1>
        <p className="mt-2 text-sm text-[#817780]">{student.department} · {student.university}</p>
        <p className="mt-1 text-sm text-[#817780]">You belong in every space you enter. Here is what is happening across your support community.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="rounded-2xl border border-[#EDE2E6] bg-white p-5 shadow-[0_4px_18px_rgba(75,41,66,0.05)] transition hover:-translate-y-0.5">
            <div className={`mb-5 h-10 w-10 rounded-xl ${stat.accent}`} />
            <p className="text-3xl font-bold text-[#343039]">{stat.value}</p>
            <p className="mt-1 text-sm text-[#817780]">{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-2xl border border-[#EDE2E6] bg-white p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#343039]">Recent activity</h2>
              <p className="text-sm text-[#817780]">Updates from your communities</p>
            </div>
            <Link href="/student/communities" className="text-sm font-semibold text-[#4B2942]">View all</Link>
          </div>
          <div className="space-y-3">
            {posts.slice(0, 3).map((post) => (
              <Link key={post.id} href={`/student/communities/${post.communityId}`} className="flex gap-3 rounded-xl border border-[#F1E6EA] p-4 hover:bg-[#FFF9F6]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F8DDE5] text-xs font-bold text-[#4B2942]">{post.authorName.slice(0, 2)}</span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#343039]">{post.authorName}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-[#817780]">{post.content}</p>
                  <p className="mt-2 text-xs text-[#817780]">{new Date(post.createdAt).toLocaleDateString()}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#EDE2E6] bg-white p-5">
          <h2 className="text-lg font-bold text-[#343039]">Quick actions</h2>
          <div className="mt-4 space-y-2">
            {[["Explore communities", "/student/communities"], ["Open messages", "/student/messages"], ["View notifications", "/student/notifications"], ["Edit profile", "/student/profile"]].map(([label, href]) => (
              <Link key={label} href={href} className="flex items-center justify-between rounded-xl border border-[#EDE2E6] px-4 py-3 text-sm font-semibold text-[#4B2942] hover:bg-[#FFF2F5]">
                {label}<span>→</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["academic-support", "Academic Support", "Course guidance and academic support"],
          ["confidential-reporting", "Confidential Reporting", "Protection and safeguarding services"],
          ["sister-link", "SisterLink", "Connect with mentors and peers"],
          ["freshman-hub", "Freshman Hub", "Essential guidance for your first year"],
          ["student-guide", "Student Support Guide", "Find the right campus support"],
          ["psychological-support", "Psychological Support", "Wellbeing and appointment support"],
        ].map(([id, title, description]) => (
          <div id={id} key={id} className="rounded-2xl border border-[#EDE2E6] bg-white p-5">
            <h3 className="font-bold text-[#343039]">{title}</h3>
            <p className="mt-1 text-sm text-[#817780]">{description}</p>
            <span className="mt-3 inline-block rounded-full bg-[#FFF2F5] px-3 py-1 text-xs font-semibold text-[#4B2942]">Integration point</span>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-[#EDE2E6] bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#343039]">Recommended communities</h2>
            <p className="text-sm text-[#817780]">A few spaces selected for you</p>
          </div>
          <Link href="/student/communities" className="text-sm font-semibold text-[#4B2942]">Explore all</Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {communities.filter((community) => !community.joined).slice(0, 3).map((community) => (
            <div key={community.id} className="rounded-xl border border-[#EDE2E6] p-4">
              <span className="text-xs font-bold text-[#817780]">{community.category}</span>
              <h3 className="mt-2 font-bold text-[#343039]">{community.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-[#817780]">{community.description}</p>
              <Link href={`/student/communities/${community.id}`} className="mt-4 inline-block rounded-lg bg-[#F8DDE5] px-3 py-2 text-xs font-bold text-[#4B2942]">View community</Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
