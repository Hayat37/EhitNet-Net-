"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { useStudent } from "@/lib/student/student-context";

export default function MessageDetailPage() {
  const params = useParams<{ id: string }>();
  const { conversations, messages, sendMessage, markConversationRead, token } = useStudent();
  const conversation = conversations.find((item) => item.id === params.id);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [thread, setThread] = useState(messages.filter((message) => message.conversationId === params.id));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (conversation) markConversationRead(conversation.id);
  }, [conversation, markConversationRead]);

  useEffect(() => {
    if (!token || !params.id) return;
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const rows = await api.get<Array<Record<string, unknown>>>(`/api/conversations/${params.id}/messages`, token);
        if (!cancelled) setThread(rows.map((row) => ({
          id: String(row.id),
          conversationId: String(row.conversation_id),
          senderId: String(row.sender_id),
          content: String(row.content),
          createdAt: String(row.created_at),
          readAt: row.read_at ? String(row.read_at) : undefined,
        })));
      } catch (caught) {
        if (!cancelled) setError(caught instanceof Error ? caught.message : "Could not load messages");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => { cancelled = true; };
  }, [token, params.id]);

  if (!conversation) {
    return (
      <div className="rounded-2xl border border-[#EDE2E6] bg-white p-10 text-center">
        <p className="font-bold">Conversation not found</p>
        <Link href="/student/messages" className="mt-4 inline-block text-sm font-semibold text-[#4B2942]">Back to messages</Link>
      </div>
    );
  }

  const submit = async () => {
    const content = draft.trim();
    if (!content) {
      setError("Please enter a message.");
      return;
    }
    if (content.length > 2000) {
      setError("Messages are limited to 2000 characters.");
      return;
    }
    await sendMessage(conversation.id, content);
    if (token) {
      const rows = await api.get<Array<Record<string, unknown>>>(`/api/conversations/${conversation.id}/messages`, token);
      setThread(rows.map((row) => ({
        id: String(row.id),
        conversationId: String(row.conversation_id),
        senderId: String(row.sender_id),
        content: String(row.content),
        createdAt: String(row.created_at),
        readAt: row.read_at ? String(row.read_at) : undefined,
      })));
    }
    setDraft("");
    setError("");
  };

  return (
    <div className="space-y-4">
      <Link href="/student/messages" className="text-sm font-semibold text-[#817780]">← All conversations</Link>
      <section className="overflow-hidden rounded-2xl border border-[#EDE2E6] bg-white">
        <div className="flex items-center gap-3 border-b border-[#EDE2E6] p-4 sm:p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F8DDE5] text-sm font-bold text-[#4B2942]">{conversation.staffName.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>
          <div>
            <p className="font-bold text-[#343039]">{conversation.staffName}</p>
            <p className="text-xs text-[#817780]">{conversation.staffRole}</p>
          </div>
        </div>
        <div className="flex min-h-[420px] max-h-[520px] flex-col gap-3 overflow-y-auto bg-[#FFFDFB] p-4 sm:p-5">
          {loading ? <p className="m-auto text-sm text-[#817780]">Loading message history...</p> : null}
          {thread.map((message) => {
            const mine = message.senderId === "student-1";
            return (
              <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[82%] rounded-2xl px-4 py-3 ${mine ? "rounded-br-md bg-[#4B2942] text-white" : "rounded-bl-md border border-[#EDE2E6] bg-white text-[#343039]"}`}>
                  <p className="text-sm leading-6">{message.content}</p>
                  <time className={`mt-1 block text-right text-[10px] ${mine ? "text-white/70" : "text-[#817780]"}`}>{new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
                </div>
              </div>
            );
          })}
        </div>
        <div className="border-t border-[#EDE2E6] p-4">
          {error ? <p className="mb-2 text-sm text-red-600">{error}</p> : null}
          <div className="flex gap-2">
            <input value={draft} maxLength={2000} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") submit(); }} placeholder="Write a message..." className="min-w-0 flex-1 rounded-xl border border-[#EDE2E6] px-4 py-3 text-sm focus:border-[#4B2942] focus:outline-none" />
            <button type="button" onClick={submit} className="rounded-xl bg-[#4B2942] px-4 py-3 text-sm font-semibold text-white sm:px-5">Send</button>
          </div>
          <p className="mt-2 text-xs text-[#817780]">Demo conversation only. Messages are not sent to real staff.</p>
        </div>
      </section>
    </div>
  );
}
