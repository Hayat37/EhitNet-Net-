"use client";

import React, { useState } from "react";
import { useRole } from "@/context/RoleContext";
import BackendStatus from "./backend-status";

const stats = [
  {
    label: "New Requests",
    value: "08",
    note: "Awaiting your response",
    icon: "♡",
    iconBg: "bg-[#F9EAEF] text-[#A85772] border-[#EBCAD5]",
  },
  {
    label: "Today's Sessions",
    value: "04",
    note: "Scheduled for today",
    icon: "▦",
    iconBg: "bg-[#F5ECEF] text-[#6D4C57] border-[#E4D3D8]",
  },
  {
    label: "Upcoming Appointments",
    value: "12",
    note: "Across the next 7 days",
    icon: "◷",
    iconBg: "bg-[#F6EEF4] text-[#7D4B6D] border-[#E5D4E0]",
  },
  {
    label: "Pending Follow-ups",
    value: "05",
    note: "Students to check in with",
    icon: "↻",
    iconBg: "bg-[#FAF0EC] text-[#9A5B4A] border-[#EBD6CE]",
  },
];

const initialAppointments = [
  {
    initials: "ሀተ",
    student: "ሀና ተስፋዬ (Hana Tesfaye)",
    type: "Individual counseling",
    time: "09:00 AM",
    status: "Confirmed",
    avatarBg: "bg-[#F9EAEF] text-[#9E4763]",
  },
  {
    initials: "ሚደ",
    student: "ሚካኤል ደሳለኝ (Mikael Desalegn)",
    type: "Follow-up session",
    time: "11:30 AM",
    status: "Confirmed",
    avatarBg: "bg-[#F5E6EB] text-[#7D3B52]",
  },
  {
    initials: "ሳአ",
    student: "ሳራ አበበ (Sara Abebe)",
    type: "Initial consultation",
    time: "02:00 PM",
    status: "Pending",
    avatarBg: "bg-[#F3EAF2] text-[#6D4C57]",
  },
];

const initialRequests = [
  {
    id: 1,
    initials: "ዳመ",
    student: "ዳዊት መኮንን (Dawit Mekonnen)",
    type: "Academic stress",
    date: "Today",
    avatarBg: "bg-[#F5ECEF] text-[#6D4C57]",
    status: "NEW",
  },
  {
    id: 2,
    initials: "ሰገ",
    student: "ሰላም ገብረ (Selam Gebre)",
    type: "Personal wellbeing",
    date: "Yesterday",
    avatarBg: "bg-[#F9EAEF] text-[#9E4763]",
    status: "NEW",
  },
  {
    id: 3,
    initials: "ሀተ",
    student: "ሀና ተስፋዬ (Hana Tesfaye)",
    type: "Emotional support",
    date: "Yesterday",
    avatarBg: "bg-[#F3EAF2] text-[#7D4B6D]",
    status: "NEW",
  },
];

export default function ProfessionalDashboardPage() {
  const { currentUser } = useRole();
  const doctorName = currentUser?.full_name || "Dr. Hana Bekele";

  const [appointments, setAppointments] = useState(initialAppointments);
  const [requests, setRequests] = useState(initialRequests);
  const [privateNote, setPrivateNote] = useState("");
  const [savedNotes, setSavedNotes] = useState<string[]>([
    "Session #14 — Student responded well to grounding & exam-anxiety pacing plan.",
  ]);

  const confirmAppointment = (student: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.student === student ? { ...a, status: "Confirmed" } : a))
    );
  };

  const acceptRequest = (id: number) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "ACCEPTED" } : r))
    );
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!privateNote.trim()) return;
    setSavedNotes((prev) => [privateNote.trim(), ...prev]);
    setPrivateNote("");
  };

  return (
    <div className="space-y-6">
      {/* Greeting & Overview Card (Loza's Editorial Layout + EhitNet Tokens) */}
      <div className="rounded-3xl bg-white border border-[#EADCE0] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C707A]">
              Clinical Workspace • Confidential Counseling
            </span>
            <BackendStatus />
          </div>
          <h1 className="text-2xl md:text-[28px] font-bold text-[#35262C] flex items-center gap-2.5">
            <span>Good morning, {doctorName}</span>
            <span className="text-[#D47A96] font-normal text-2xl select-none">♡</span>
          </h1>
          <p className="text-sm text-[#6B535C] mt-1">
            A little care can make a big difference. Academic disputes and safeguarding reports remain strictly isolated from clinical notes.
          </p>
        </div>

        <div className="rounded-2xl bg-[#FAF4F6] border border-[#EADCE0] px-4 py-3 flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-full bg-[#F5E6EB] text-[#A85772] flex items-center justify-center text-sm">
            ◷
          </div>
          <div>
            <p className="text-xs font-semibold text-[#35262C]">Today&apos;s overview</p>
            <p className="text-[11px] text-[#8C707A]">Stay organized, one session at a time</p>
          </div>
        </div>
      </div>

      {/* 4 Tinted Icon Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-3xl bg-white border border-[#EADCE0] p-5 flex flex-col justify-between gap-3 hover:border-[#DFC4CE] transition"
          >
            <div className="flex items-center justify-between">
              <span
                className={`w-9 h-9 rounded-xl border flex items-center justify-center text-sm font-semibold ${s.iconBg}`}
              >
                {s.icon}
              </span>
            </div>
            <div>
              <p className="text-xs font-medium text-[#6B535C]">{s.label}</p>
              <p className="text-3xl font-bold text-[#35262C] mt-1">{s.value}</p>
              <p className="text-[11px] text-[#8C707A] mt-1">{s.note}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Schedule & Recent Requests */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Today's Appointments */}
        <div
          id="appointments"
          className="rounded-3xl bg-white border border-[#EADCE0] p-6 flex flex-col justify-between gap-4"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8C707A]">
                  Your Schedule
                </p>
                <h2 className="text-base font-bold text-[#35262C]">Today&apos;s appointments</h2>
              </div>
              <span className="text-xs font-medium text-[#8F4760]">View schedule →</span>
            </div>

            <div className="divide-y divide-[#F1E7EA]">
              {appointments.map((apt) => (
                <div key={apt.student} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-2xl text-xs font-bold flex items-center justify-center shrink-0 ${apt.avatarBg}`}
                    >
                      {apt.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#35262C] truncate">{apt.student}</p>
                      <p className="text-xs text-[#8C707A]">{apt.type}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold text-[#35262C]">{apt.time}</p>
                    {apt.status === "Confirmed" ? (
                      <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Confirmed
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => confirmAppointment(apt.student)}
                        className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition"
                      >
                        Pending • Confirm
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#8C707A] pt-3 border-t border-[#F1E7EA]">
            <span>Protected clinical schedule</span>
            <span className="text-[#8F4760] font-medium">See all appointments →</span>
          </div>
        </div>

        {/* Recent Counseling Requests */}
        <div
          id="requests"
          className="rounded-3xl bg-white border border-[#EADCE0] p-6 flex flex-col justify-between gap-4"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8C707A]">
                  Student Support Queue
                </p>
                <h2 className="text-base font-bold text-[#35262C]">Recent requests</h2>
              </div>
              <span className="text-xs font-medium text-[#8F4760]">View all →</span>
            </div>

            <div className="divide-y divide-[#F1E7EA]">
              {requests.map((req) => (
                <div key={req.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-2xl text-xs font-bold flex items-center justify-center shrink-0 ${req.avatarBg}`}
                    >
                      {req.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#35262C] truncate">{req.student}</p>
                      <p className="text-xs text-[#8C707A]">{req.type}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-[#8C707A]">{req.date}</span>
                    {req.status === "ACCEPTED" ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                        Accepted
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => acceptRequest(req.id)}
                        className="px-2.5 py-1 rounded-full bg-[#F7EBF0] hover:bg-[#EED8E0] text-[#7D3B52] text-[10px] font-semibold transition"
                      >
                        Accept
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <a
            href="#clinical-notes"
            className="block text-center w-full py-2.5 rounded-full bg-[#F7EBF0] hover:bg-[#EED8E0] border border-[#E5C6D0] text-[#7D3B52] text-xs font-semibold transition"
          >
            Manage counseling requests & notes →
          </a>
        </div>
      </div>

      {/* Private Clinical Notes Scratchpad (Strictly Separated from Admin Records) */}
      <div
        id="clinical-notes"
        className="rounded-3xl bg-white border border-[#EADCE0] p-6 space-y-3"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#35262C]">
              Protected Session Notes (Psychiatrist-Only Scope)
            </h3>
            <p className="text-xs text-[#8C707A]">
              Separated from university administrative and academic records.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#FAF4F6] border border-[#EADCE0] text-[11px] text-[#6D4C57]">
            Private Clinical Vault
          </span>
        </div>

        <form onSubmit={handleSaveNote} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={privateNote}
            onChange={(e) => setPrivateNote(e.target.value)}
            placeholder="Record a confidential follow-up note or wellness check-in reminder..."
            className="flex-1 rounded-2xl border border-[#E4D3D8] bg-[#FDFBFC] px-4 py-2 text-xs focus:outline-none focus:border-[#A85772]"
          />
          <button
            type="submit"
            className="px-5 py-2 rounded-full bg-[#A85772] hover:bg-[#914660] !text-white text-xs font-semibold shrink-0 transition"
          >
            Save Clinical Note
          </button>
        </form>

        <div className="space-y-1.5 pt-1">
          {savedNotes.map((note, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#FAF6F7] border border-[#EDE2E5] px-4 py-2.5 text-xs text-[#4A2C37]"
            >
              {note}
            </div>
          ))}
        </div>
      </div>

      {/* Loza's Sparkle Care Banner (Harmonized in Soft Dusty-Rose) */}
      <div className="rounded-3xl bg-[#F9EAEF] border border-[#EBCAD5] p-5 md:p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-white/80 border border-[#E5C6D0] text-[#A85772] flex items-center justify-center text-lg shrink-0">
            ♡
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#35262C]">Care starts with listening.</h3>
            <p className="text-xs text-[#6B535C] mt-0.5">
              Thank you for creating a supportive environment where students can feel heard and respected.
            </p>
          </div>
        </div>
        <span className="text-2xl text-[#A85772] select-none pr-2">✳</span>
      </div>
    </div>
  );
}
