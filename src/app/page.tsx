"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRole } from "@/context/RoleContext";

export default function HomePage() {
  const { lang } = useRole();
  const [triageAnswer, setTriageAnswer] = useState<"NONE" | "GRADE_ONLY" | "PRESSURE">("NONE");

  return (
    <div className="space-y-6">
      {/* Calm Editorial Welcome Header */}
      <div className="bg-white border border-[#EDE2E5] rounded-2xl p-7 shadow-[0_2px_12px_rgba(168,87,114,0.04)]">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-[#F7EBF0] text-[#8F4760] mb-3">
          {lang === "AM"
            ? "እህትNet • የዩኒቨርሲቲ ተማሪዎች ጥበቃ እና ድጋፍ"
            : "EhitNet (እህትNet) • Safe Campus Support"}
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-[#35262C]">
          {lang === "AM" ? "ዛሬ እንዴት ልንረዳዎት እንችላለን?" : "How can we support you today?"}
        </h1>
        <p className="text-sm text-[#6B535C] mt-1.5 leading-relaxed max-w-2xl">
          {lang === "AM"
            ? "ትክክለኛውን ክፍል ይምረጡ። የትምህርት ውጤት ቅሬታዎች እና ሚስጥራዊ የጥበቃ ሪፖርቶች በተለያዩ ኃላፊዎች ይታያሉ።"
            : "Choose the support path that fits your situation. Academic grade reviews and confidential safeguarding reports are handled separately by dedicated university officers."}
        </p>
      </div>

      {/* Gentle Guided Check */}
      <div className="bg-[#F8F0F3] border border-[#EADCE0] rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#6E364A]">
              {lang === "AM" ? "የትኛውን መምረጥ እንዳለብዎት እርግጠኛ አይደሉም?" : "Not sure which path to choose?"}
            </h2>
            <p className="text-xs text-[#6B535C] mt-0.5">
              {lang === "AM"
                ? "መምህሩ ወይም ሰራተኛው ውጤትዎን ከግል ጥቅም፣ ከብቻ ስብሰባ ወይም ከተገቢ ያልሆነ ጥያቄ ጋር አያይዘውታል?"
                : "Did a lecturer or staff member link your grade to a personal favor, private meeting, or inappropriate request?"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setTriageAnswer("GRADE_ONLY")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                triageAnswer === "GRADE_ONLY"
                  ? "bg-[#A85772] !text-white border-[#A85772]"
                  : "bg-white text-[#5E4750] border-[#E3D3D8] hover:bg-[#FDFBFC]"
              }`}
            >
              {lang === "AM" ? "አይ — የውጤት/የፈተና ጉዳይ ብቻ ነው" : "No — Purely a grade issue"}
            </button>
            <button
              onClick={() => setTriageAnswer("PRESSURE")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                triageAnswer === "PRESSURE"
                  ? "bg-[#6D4C57] !text-white border-[#6D4C57]"
                  : "bg-white text-[#5E4750] border-[#E3D3D8] hover:bg-[#FDFBFC]"
              }`}
            >
              {lang === "AM" ? "አዎ — ጫና ወይም ትንኮሳ አለበት" : "Yes — Pressure or harassment"}
            </button>
          </div>
        </div>

        {triageAnswer === "GRADE_ONLY" && (
          <div className="p-3.5 bg-white rounded-xl border border-[#EADCE0] flex items-center justify-between text-xs">
            <span className="text-[#35262C]">
              {lang === "AM" ? (
                <>የሚመከር፡ <strong>የትምህርት ውጤት ማጣሪያ</strong> — በ7 ቀናት ውስጥ ምላሽ ያገኛል።</>
              ) : (
                <>Recommended: <strong>Academic Review Track</strong> — reviewed by Academic Affairs within 7 days.</>
              )}
            </span>
            <Link href="/student/academic-review" className="font-semibold text-[#8F4760] hover:underline">
              {lang === "AM" ? "ቀጥል →" : "Continue →"}
            </Link>
          </div>
        )}

        {triageAnswer === "PRESSURE" && (
          <div className="p-3.5 bg-white rounded-xl border border-[#EADCE0] flex items-center justify-between text-xs">
            <span className="text-[#35262C]">
              {lang === "AM" ? (
                <>የሚመከር፡ <strong>ሚስጥራዊ የጥበቃ ሪፖርት</strong> — መምህሩን እና ትምህርት ክፍሉን ሳያልፍ በቀጥታ ለጥበቃ ቢሮ ይደርሳል።</>
              ) : (
                <>Recommended: <strong>Confidential Safeguarding Track</strong> — bypasses the lecturer & department completely.</>
              )}
            </span>
            <Link href="/student/safeguarding" className="font-semibold text-[#8F4760] hover:underline">
              {lang === "AM" ? "ሚስጥራዊ ቅጹን ክፈት →" : "Open Safeguarding Form →"}
            </Link>
          </div>
        )}
      </div>

      {/* Two Soft Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#EDE2E5] rounded-2xl p-6 flex flex-col justify-between shadow-[0_2px_12px_rgba(168,87,114,0.03)]">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#F7EBF0] text-[#8F4760]">
                {lang === "AM" ? "የትምህርት ውጤት ክፍል" : "Academic Review Track"}
              </span>
              <span className="text-xs text-[#8C707A]">
                {lang === "AM" ? "የ7 ቀን ገደብ" : "7-Day SLA"}
              </span>
            </div>
            <h2 className="text-lg font-semibold text-[#35262C]">
              {lang === "AM" ? "የውጤት ቅሬታ እና ዳግም እርማት" : "Grade Disputes & Re-Grade Requests"}
            </h2>
            <p className="text-sm text-[#6B535C] mt-2 leading-relaxed">
              {lang === "AM"
                ? "የጠፉ የፈተና ወይም የላብራቶሪ ውጤቶችን፣ የስሌት ስህተቶችን ወይም ገለልተኛ ዳግም እርማት ጥያቄዎችን በተወሰነ የጊዜ ገደብ ያቅርቡ።"
                : "Report missing exam or lab grades, calculation errors, or request an independent second-marker review with clear response deadlines."}
            </p>
          </div>
          <Link
            href="/student/academic-review"
            className="mt-6 inline-block text-center bg-[#A85772] !text-white text-sm font-medium py-2.5 px-4 rounded-xl hover:bg-[#914660] transition"
          >
            {lang === "AM" ? "የውጤት ማጣሪያ ጥያቄ ጀምር" : "Start Academic Review Request"}
          </Link>
        </div>

        <div className="bg-white border border-[#EDE2E5] rounded-2xl p-6 flex flex-col justify-between shadow-[0_2px_12px_rgba(168,87,114,0.03)]">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#F6ECE6] text-[#855A44]">
                {lang === "AM" ? "ሚስጥራዊ የጥበቃ ክፍል" : "Confidential Safeguarding Track"}
              </span>
              <span className="text-xs text-[#8C707A]">
                {lang === "AM" ? "ጥብቅ ሚስጥር" : "Restricted Access"}
              </span>
            </div>
            <h2 className="text-lg font-semibold text-[#35262C]">
              {lang === "AM" ? "ትንኮሳ እና ተገቢ ያልሆነ ጫና" : "Harassment & Inappropriate Pressure"}
            </h2>
            <p className="text-sm text-[#6B535C] mt-2 leading-relaxed">
              {lang === "AM"
                ? "ተገቢ ያልሆነ የውጤት ጫና፣ ማስገደድ ወይም የግቢ ትንኮሳን በሚስጥር ሪፖርት ያድርጉ። ለሰለጠኑ የጥበቃ ባለሙያዎች ብቻ ይደርሳል።"
                : "Privately report inappropriate academic pressure, coercion, or campus harassment. Routed exclusively to trained Safeguarding Officers."}
            </p>
          </div>
          <Link
            href="/student/safeguarding"
            className="mt-6 inline-block text-center bg-[#6D4C57] !text-white text-sm font-medium py-2.5 px-4 rounded-xl hover:bg-[#593C46] transition"
          >
            {lang === "AM" ? "ሚስጥራዊ የጥበቃ ቅጽ ክፈት" : "Open Confidential Safeguarding Form"}
          </Link>
        </div>
      </div>

      {/* Bottom Case Tracker Bar */}
      <div className="bg-white border border-[#EDE2E5] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-[#4A2C37] text-sm">
            {lang === "AM" ? "የጉዳይ መከታተያ ኮድ አለዎት?" : "Already have a Case Tracking Code?"}
          </h3>
          <p className="text-xs text-[#6B535C] mt-0.5">
            {lang === "AM" ? (
              <>የጉዳይዎን ሂደት በቀጥታ ይመልከቱ (ለምሳሌ <code className="bg-[#F8F0F3] text-[#8F4760] px-1.5 py-0.5 rounded">EHT-2026-1042</code> ወይም <code className="bg-[#F8F0F3] text-[#8F4760] px-1.5 py-0.5 rounded">EHT-2026-9012</code>)።</>
            ) : (
              <>Check live review progress and SLA countdown (try <code className="bg-[#F8F0F3] text-[#8F4760] px-1.5 py-0.5 rounded">EHT-2026-1042</code> or <code className="bg-[#F8F0F3] text-[#8F4760] px-1.5 py-0.5 rounded">EHT-2026-9012</code>).</>
            )}
          </p>
        </div>
        <Link
          href="/student/track"
          className="px-4 py-2 bg-[#F7EBF0] text-[#7D3B52] rounded-xl text-sm font-medium hover:bg-[#EED9E2] transition"
        >
          {lang === "AM" ? "ጉዳይ ይከታተሉ" : "Track a Case"}
        </Link>
      </div>
    </div>
  );
}
