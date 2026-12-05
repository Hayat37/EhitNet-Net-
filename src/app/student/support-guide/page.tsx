"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRole } from "@/context/RoleContext";

const SCENARIOS = [
  {
    id: "inappropriate-request",
    badge: "Boundary & Coercion Protection",
    title: "A Lecturer or Staff Member Makes an Inappropriate Request",
    whatItLooksLike:
      "Asking you to meet alone off-campus, requesting personal favors, calling late at night, or implying your grade depends on personal compliance.",
    steps: [
      "Do not attend isolated one-on-one meetings in closed offices or off-campus venues.",
      "Preserve screenshots of text messages, call logs, emails, or voice notes with timestamps.",
      "Submit a Confidential Safeguarding Report on EhitNet—your identity can remain anonymous and is routed strictly to trained Safeguarding Officers, never to the accused lecturer.",
    ],
    ctaLabel: "Open Confidential Safeguarding Report",
    ctaHref: "/student/safeguarding",
    ctaTone: "plum",
  },
  {
    id: "academic-pressure",
    badge: "Academic Accountability",
    title: "Unfair Grading, Missing Marks, or Retaliatory Pressure",
    whatItLooksLike:
      "Unexplained low marks, missing lab/exam scores, or refusal to show your graded script after you declined an inappropriate request.",
    steps: [
      "If it is purely a calculation or missing-mark issue, submit an Academic Review Request (7-day SLA).",
      "If the grade issue is tied to harassment or retaliation, use Confidential Safeguarding so the grade review is handled with protective oversight.",
      "Keep copies of your submitted assignments, attendance sheets, and exam seat number.",
    ],
    ctaLabel: "Start Academic Review Request",
    ctaHref: "/student/academic-review",
    ctaTone: "rose",
  },
  {
    id: "personal-safety",
    badge: "Campus & Dorm Safety",
    title: "Personal Safety, Stalking, or Emotional Distress",
    whatItLooksLike:
      "Feeling unsafe walking back from late library study sessions, persistent unwanted following on campus, or acute anxiety and trauma.",
    steps: [
      "Use the 24/7 Campus Security Escort service when leaving libraries or labs after dusk.",
      "Press ESC on your keyboard anytime inside EhitNet to immediately switch to the University Library screen.",
      "Connect with a verified University Psychiatrist/Counselor or SisterLink senior mentor for confidential support.",
    ],
    ctaLabel: "Connect with SisterLink Support",
    ctaHref: "/student/sisterlink",
    ctaTone: "rose",
  },
];

export default function StudentSupportGuidePage() {
  const { lang } = useRole();
  const [selectedId, setSelectedId] = useState(SCENARIOS[0].id);

  const active = SCENARIOS.find((s) => s.id === selectedId) || SCENARIOS[0];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-[#EADCE0] p-6 md:p-8">
        <span className="inline-block px-3 py-1 rounded-full bg-[#F7EBF0] text-[#8F4760] text-xs font-medium mb-2">
          {lang === "AM" ? "የተማሪዎች ደህንነት እና ድጋፍ መመሪያ" : "Student Support Guide • Know Your Options"}
        </span>
        <h1 className="text-2xl font-bold text-[#35262C]">
          Practical Guidance for Difficult Situations
        </h1>
        <p className="text-sm text-[#6B535C] mt-1 max-w-2xl">
          You never have to navigate academic pressure, harassment, or campus safety concerns alone. Choose a situation below to see clear steps and confidential support channels.
        </p>
      </div>

      {/* Scenario Selector */}
      <div className="grid md:grid-cols-3 gap-3">
        {SCENARIOS.map((s) => {
          const isCurrent = s.id === active.id;
          return (
            <button
              key={s.id}
              onClick={() => setSelectedId(s.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                isCurrent
                  ? "bg-[#F7EBF0] border-[#A85772]"
                  : "bg-white border-[#EADCE0] hover:bg-[#FAF6F7]"
              }`}
            >
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8F4760]">
                {s.badge}
              </span>
              <p className="text-sm font-semibold text-[#35262C] mt-1">{s.title}</p>
            </button>
          );
        })}
      </div>

      {/* Active Guidance Card */}
      <div className="rounded-3xl bg-white border border-[#EADCE0] p-6 md:p-8 space-y-5">
        <div>
          <span className="px-3 py-1 rounded-full bg-[#FAF2F5] text-[#7D3B52] text-xs font-medium">
            {active.badge}
          </span>
          <h2 className="text-xl font-bold text-[#35262C] mt-2">{active.title}</h2>
          <p className="text-xs text-[#6B535C] mt-2 bg-[#FAF6F7] border border-[#EDE2E5] rounded-2xl p-4">
            <strong className="text-[#4A2C37]">What this looks like: </strong>
            {active.whatItLooksLike}
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C707A] mb-3">
            Recommended Immediate Steps
          </h3>
          <ol className="space-y-2.5">
            {active.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-[#35262C]">
                <span className="w-6 h-6 rounded-full bg-[#F5E6EB] text-[#7D3B52] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="pt-2">
          <Link
            href={active.ctaHref}
            className={`inline-block px-6 py-2.5 rounded-full text-xs font-semibold transition ${
              active.ctaTone === "plum"
                ? "bg-[#6D4C57] hover:bg-[#593C46] !text-white"
                : "bg-[#A85772] hover:bg-[#914660] !text-white"
            }`}
          >
            {active.ctaLabel} →
          </Link>
        </div>
      </div>

      {/* 24/7 Emergency & Support Contacts */}
      <div className="rounded-3xl bg-[#FAF2F5] border border-[#E6CFD7] p-6">
        <h3 className="text-sm font-bold text-[#35262C] mb-3">
          24/7 Emergency & Campus Support Contacts
        </h3>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="rounded-2xl bg-white border border-[#EADCE0] p-3.5">
            <p className="font-semibold text-[#6D4C57]">Safeguarding Desk</p>
            <p className="font-mono text-sm font-bold text-[#35262C] mt-1">+251-11-123-4501</p>
            <p className="text-[11px] text-[#8C707A] mt-0.5">Confidential Response Team</p>
          </div>
          <div className="rounded-2xl bg-white border border-[#EADCE0] p-3.5">
            <p className="font-semibold text-[#6D4C57]">Counseling & Psychiatry</p>
            <p className="font-mono text-sm font-bold text-[#35262C] mt-1">+251-11-123-4522</p>
            <p className="text-[11px] text-[#8C707A] mt-0.5">Student Wellness Center</p>
          </div>
          <div className="rounded-2xl bg-white border border-[#EADCE0] p-3.5">
            <p className="font-semibold text-[#6D4C57]">24/7 Campus Security</p>
            <p className="font-mono text-sm font-bold text-[#35262C] mt-1">+251-11-123-4599</p>
            <p className="text-[11px] text-[#8C707A] mt-0.5">Night Study Escort & Gate</p>
          </div>
          <div className="rounded-2xl bg-white border border-[#EADCE0] p-3.5">
            <p className="font-semibold text-[#A85772]">National Helpline</p>
            <p className="font-mono text-sm font-bold text-[#35262C] mt-1">7711 (Toll-Free)</p>
            <p className="text-[11px] text-[#8C707A] mt-0.5">Women & Child Protection</p>
          </div>
        </div>
      </div>
    </div>
  );
}
