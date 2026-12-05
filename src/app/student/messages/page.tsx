"use client";

import React, { useEffect, useState } from "react";
import { useRole } from "@/context/RoleContext";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface DirectMessage {
  id: number;
  student_email: string;
  student_name: string;
  sender_name: string;
  sender_role: string;
  topic: string;
  body: string;
  created_at: string;
}

export default function DirectMessagesPage() {
  const { currentUser, lang } = useRole();
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [topic, setTopic] = useState("Academic & Registration Support");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  const studentEmail = currentUser?.email || "selamawit.t@campus.edu.et";
  const studentName = currentUser?.full_name || "Selamawit Tadesse";

  const fetchMessages = async () => {
    try {
      const res = await fetch(
        `${API_BASE}/api/community/messages?studentEmail=${encodeURIComponent(studentEmail)}`
      );
      const data = await res.json();
      setMessages(data.messages || []);
    } catch {}
  };

  useEffect(() => {
    fetchMessages();
  }, [studentEmail]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`${API_BASE}/api/community/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentEmail,
          studentName,
          senderName: studentName,
          senderRole: "STUDENT",
          topic,
          body: body.trim(),
        }),
      });
      if (res.ok) {
        setBody("");
        fetchMessages();
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-[#EADCE0] p-6 md:p-8">
        <span className="inline-block px-3 py-1 rounded-full bg-[#F7EBF0] text-[#8F4760] text-xs font-medium mb-2">
          {lang === "AM" ? "ቀጥተኛ የድጋፍ መልእክት" : "Direct Support Inbox • Authorized University Staff"}
        </span>
        <h1 className="text-2xl font-bold text-[#35262C]">
          Message University Support Staff
        </h1>
        <p className="text-sm text-[#6B535C] mt-1 max-w-2xl">
          Ask quick questions about registration, academic rules, or campus support services directly to verified Student Affairs & Academic Directorate coordinators.
        </p>
      </div>

      <div className="rounded-3xl bg-white border border-[#EADCE0] overflow-hidden flex flex-col h-[500px]">
        <div className="px-6 py-4 bg-[#FAF4F6] border-b border-[#EADCE0] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#35262C]">
              Direct Support Desk • {studentName}
            </h2>
            <p className="text-[11px] text-[#8C707A]">
              Monitored by Female Student Affairs & Academic Directorate
            </p>
          </div>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="rounded-xl border border-[#E4D3D8] bg-white px-3 py-1.5 text-xs text-[#4A2C37]"
          >
            <option>Academic & Registration Support</option>
            <option>Campus Facilities & Dormitory</option>
            <option>Student Rights & Policy Question</option>
          </select>
        </div>

        <div className="flex-1 p-6 overflow-y-auto space-y-3.5">
          {messages.length === 0 ? (
            <p className="text-xs text-[#8C707A] text-center py-10">
              No messages yet. Send a question below to start a private support thread.
            </p>
          ) : (
            messages.map((m) => {
              const isStudent = m.sender_role === "STUDENT";
              return (
                <div
                  key={m.id}
                  className={`flex flex-col max-w-[78%] ${
                    isStudent ? "ml-auto items-end" : "mr-auto items-start"
                  }`}
                >
                  <span className="text-[10px] text-[#8C707A] mb-1">
                    {m.sender_name} • {m.topic}
                  </span>
                  <div
                    className={`rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                      isStudent
                        ? "bg-[#A85772] !text-white"
                        : "bg-[#F5ECEF] text-[#35262C] border border-[#EADCE0]"
                    }`}
                  >
                    {m.body}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form
          onSubmit={handleSend}
          className="p-4 bg-[#FDFBFC] border-t border-[#EADCE0] flex gap-2.5"
        >
          <input
            type="text"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a direct question to university support staff..."
            className="flex-1 rounded-full border border-[#E4D3D8] bg-white px-4 py-2.5 text-xs focus:outline-none focus:border-[#A85772]"
          />
          <button
            type="submit"
            disabled={sending}
            className="px-5 py-2.5 rounded-full bg-[#A85772] hover:bg-[#914660] !text-white text-xs font-semibold transition"
          >
            {sending ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
}
