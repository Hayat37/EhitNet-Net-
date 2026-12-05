"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStudent } from "@/lib/student/student-context";

const labels: Record<string, string> = {
  message: "Messages",
  community: "Community activity",
  admin: "Platform announcements",
  academic: "Academic case updates",
  mentorship: "Mentorship requests",
  psychological: "Platform announcements",
};

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useStudent();
  const [filter, setFilter] = useState("All");
  const categories = ["All", ...Array.from(new Set(notifications.map((notification) => labels[notification.type] ?? notification.type)))];
  const unreadCount = notifications.filter((notification) => !notification.readAt).length;
  const filtered = useMemo(() => notifications.filter((notification) =>
    filter === "All" || labels[notification.type] === filter,
  ), [notifications, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-[#817780]">Updates and reminders</p>
          <h1 className="mt-1 text-2xl font-bold text-[#343039] sm:text-3xl">Notifications</h1>
        </div>
        <button type="button" disabled={unreadCount === 0} onClick={markAllNotificationsRead} className="rounded-xl border border-[#EDE2E6] bg-white px-4 py-2.5 text-sm font-semibold text-[#4B2942] disabled:cursor-not-allowed disabled:text-[#817780]">
          Mark all as read
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <button key={category} type="button" onClick={() => setFilter(category)} className={`rounded-full px-4 py-2 text-sm font-semibold ${filter === category ? "bg-[#4B2942] text-white" : "border border-[#EDE2E6] bg-white text-[#817780]"}`}>
            {category}
          </button>
        ))}
        <span className="ml-auto self-center text-sm text-[#817780]">{unreadCount} unread</span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#EDE2E6] bg-white px-6 py-16 text-center">
          <p className="font-bold text-[#343039]">No notifications</p>
          <p className="mt-2 text-sm text-[#817780]">There are no updates in this category.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((notification) => (
            <article key={notification.id} className={`flex gap-3 rounded-2xl border p-4 sm:p-5 ${notification.readAt ? "border-[#EDE2E6] bg-white" : "border-[#E9B8C8] bg-[#FFFDFB]"}`}>
              <span className={`mt-1 h-3 w-3 shrink-0 rounded-full ${notification.readAt ? "bg-[#EDE2E6]" : "bg-[#C94F72]"}`} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#817780]">{labels[notification.type] ?? notification.type}</p>
                    <h2 className="mt-1 font-bold text-[#343039]">{notification.title}</h2>
                  </div>
                  <time className="text-xs text-[#817780]">{new Date(notification.createdAt).toLocaleString()}</time>
                </div>
                <p className="mt-2 text-sm text-[#817780]">{notification.message}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {notification.targetUrl ? <Link href={notification.targetUrl} onClick={() => markNotificationRead(notification.id)} className="text-sm font-semibold text-[#4B2942]">View update →</Link> : null}
                  {!notification.readAt ? <button type="button" onClick={() => markNotificationRead(notification.id)} className="text-sm font-semibold text-[#817780]">Mark as read</button> : <span className="text-xs text-green-700">Read</span>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
