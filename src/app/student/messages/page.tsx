"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStudent } from "@/lib/student/student-context";

export default function MessagesPage() {
  const { conversations, messages } = useStudent();
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => conversations.filter((conversation) =>
    `${conversation.staffName} ${conversation.staffRole}`.toLowerCase().includes(query.toLowerCase()),
  ), [conversations, query]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-[#817780]">Private support</p>
        <h1 className="mt-1 text-2xl font-bold text-[#343039] sm:text-3xl">Messages</h1>
      </div>
      <section className="overflow-hidden rounded-2xl border border-[#EDE2E6] bg-white">
        <div className="border-b border-[#EDE2E6] p-4">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search support conversations" className="w-full rounded-xl border border-[#EDE2E6] px-4 py-3 text-sm focus:border-[#4B2942] focus:outline-none" />
        </div>
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#817780]">No conversations found.</div>
        ) : (
          <div className="divide-y divide-[#F1E6EA]">
            {filtered.map((conversation) => {
              const thread = messages.filter((message) => message.conversationId === conversation.id);
              const lastMessage = thread[thread.length - 1];
              return (
                <Link key={conversation.id} href={`/student/messages/${conversation.id}`} className="flex items-center gap-4 px-4 py-4 hover:bg-[#FFF9F6] sm:px-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F8DDE5] text-sm font-bold text-[#4B2942]">{conversation.staffName.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-[#343039]">{conversation.staffName}</p>
                      {conversation.unreadCount > 0 ? <span className="rounded-full bg-[#C94F72] px-2 py-0.5 text-xs font-bold text-white">{conversation.unreadCount}</span> : null}
                    </div>
                    <p className="mt-0.5 text-xs text-[#817780]">{conversation.staffRole}</p>
                    <p className="mt-2 truncate text-sm text-[#817780]">{lastMessage?.content ?? "No messages yet"}</p>
                  </div>
                  <time className="hidden text-xs text-[#817780] sm:block">{lastMessage ? new Date(lastMessage.createdAt).toLocaleDateString() : ""}</time>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
