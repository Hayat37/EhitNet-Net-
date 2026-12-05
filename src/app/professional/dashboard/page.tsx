"use client";

import React from "react";
import { useRole } from "@/context/RoleContext";
import BackendStatus from "./backend-status";

const stats = [
  { label: "New Requests", value: "08", note: "Awaiting your response" },
  { label: "Today's Sessions", value: "04", note: "Scheduled for today" },
  { label: "Upcoming Appointments", value: "12", note: "Across the next 7 days" },
  { label: "Pending Follow-ups", value: "05", note: "Students to check in with" },
];

const appointments = [
  {
    initials: "ሀተ",
    student: "ሀና ተስፋዬ (Hana Tesfaye)",
    type: "Individual counseling",
    time: "09:00 AM",
    status: "Confirmed",
  },
  {
    initials: "ሚደ",
    student: "ሚካኤል ደሳለኝ (Mikael Desalegn)",
    type: "Follow-up session",
    time: "11:30 AM",
    status: "Confirmed",
  },
  {
    initials: "ሳአ",
    student: "ሳራ አበበ (Sara Abebe)",
    type: "Initial consultation",
    time: "02:00 PM",
    status: "Pending",
  },
];

const requests = [
  { initials: "ዳመ", student: "ዳዊት መኮንን (Dawit Mekonnen)", type: "Academic stress", date: "Today" },
  { initials: "ሰገ", student: "ሰላም ገብረ (Selam Gebre)", type: "Personal wellbeing", date: "Yesterday" },
  { initials: "ሀተ", student: "ሀና ተስፋዬ (Hana Tesfaye)", type: "Emotional support", date: "Yesterday" },
];

export default function ProfessionalDashboardPage() {
  const { currentUser } = useRole();
  const doctorName = currentUser?.full_name || "Dr. Hana Bekele";

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-white border border-[#EADCE0] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full bg-[#F7EBF0] text-[#8F4760] text-xs font-medium">
              Clinical Workspace • Confidential Counseling
            </span>
            <BackendStatus />
          </div>
          <h1 className="text-2xl font-bold text-[#35262C]">
            Good morning, {doctorName}
          </h1>
          <p className="text-sm text-[#6B535C] mt-1">
            A little care can make a big difference. Academic disputes and safeguarding reports remain strictly isolated from clinical notes.
          </p>
        </div>

        <div className="rounded-2xl bg-[#FAF4F6] border border-[#EADCE0] px-4 py-3 shrink-0">
          <p className="text-xs font-semibold text-[#35262C]">Today&apos;s Overview</p>
          <p className="text-[11px] text-[#8C707A] mt-0.5">Stay organized, one session at a time</p>
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-3xl bg-white border border-[#EADCE0] p-5 space-y-1.5"
          >
            <p className="text-xs font-medium text-[#6B535C]">{s.label}</p>
            <p className="text-3xl font-bold text-[#35262C]">{s.value}</p>
            <p className="text-[11px] text-[#8C707A]">{s.note}</p>
          </div>
        ))}
      </div>

      {/* Appointments & Recent Requests Grid */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Today's Appointments */}
        <div
          id="appointments"
          className="rounded-3xl bg-white border border-[#EADCE0] p-6 flex flex-col justify-between gap-4"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8C707A]">
                  Your Schedule
                </p>
                <h2 className="text-base font-bold text-[#35262C]">Today&apos;s appointments</h2>
              </div>
              <span className="text-xs font-medium text-[#8F4760]">4 scheduled</span>
            </div>

            <div className="divide-y divide-[#F1E7EA]">
              {appointments.map((apt) => (
                <div key={apt.student} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-[#F5E6EB] text-[#7D3B52] text-xs font-bold flex items-center justify-center shrink-0">
                      {apt.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#35262C] truncate">{apt.student}</p>
                      <p className="text-xs text-[#8C707A]">{apt.type}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold text-[#35262C]">{apt.time}</p>
                    <span
                      className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        apt.status === "Confirmed"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {apt.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-[#8C707A] pt-2 border-t border-[#F1E7EA]">
            Protected clinical schedule • End-to-end confidential
          </p>
        </div>

        {/* Recent Requests */}
        <div
          id="requests"
          className="rounded-3xl bg-white border border-[#EADCE0] p-6 flex flex-col justify-between gap-4"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8C707A]">
                  Student Support Queue
                </p>
                <h2 className="text-base font-bold text-[#35262C]">Recent requests</h2>
              </div>
              <span className="text-xs font-medium text-[#8F4760]">3 new</span>
            </div>

            <div className="divide-y divide-[#F1E7EA]">
              {requests.map((req) => (
                <div key={req.student + req.type} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-[#FAF2F5] border border-[#EADCE0] text-[#6D4C57] text-xs font-bold flex items-center justify-center shrink-0">
                      {req.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#35262C] truncate">{req.student}</p>
                      <p className="text-xs text-[#8C707A]">{req.type}</p>
                    </div>
                  </div>
                  <span className="text-xs text-[#8C707A] shrink-0">{req.date}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="w-full py-2.5 rounded-full bg-[#A85772] hover:bg-[#914660] !text-white text-xs font-semibold transition"
          >
            Manage counseling requests →
          </button>
        </div>
      </div>

      {/* Dusty-Rose Care Banner */}
      <div className="rounded-3xl bg-[#FAF2F5] border border-[#E6CFD7] p-5 flex items-center gap-4">
        <div className="w-10 h-10 rounded-2xl bg-[#F5E6EB] text-[#A85772] flex items-center justify-center text-base font-bold shrink-0">
          ♡
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#35262C]">Care starts with listening.</h3>
          <p className="text-xs text-[#6B535C] mt-0.5">
            Thank you for creating a supportive environment where students can feel heard and respected.
          </p>
        </div>
      </div>
    </div>
  );
}
