"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRole } from "@/context/RoleContext";

const API = "http://localhost:5000/api/cases";

export default function SafeguardingReportPage() {
  const { lang } = useRole();
  const [category, setCategory] = useState("Inappropriate Academic Pressure");
  const [subject, setSubject] = useState("");
  const [staff, setStaff] = useState("");
  const [description, setDescription] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [loading, setLoading] = useState(false);
  const [createdCode, setCreatedCode] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          track: "SAFEGUARDING",
          category,
          course_or_subject: subject,
          accused_staff: staff || "Not disclosed",
          description,
          is_anonymous: isAnonymous,
          student_id: isAnonymous ? null : 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || "Submission failed");
      setCreatedCode(data.case?.tracking_code || data.tracking_code);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (createdCode) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-[#EDE2E5] rounded-2xl p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#F7EBF0] text-[#A85772] mx-auto flex items-center justify-center font-semibold text-xl">
          🔒
        </div>
        <h2 className="text-xl font-semibold">
          {lang === "AM" ? "ሚስጥራዊ ሪፖርትዎ ተመዝግቧል" : "Confidential Report Logged"}
        </h2>
        <p className="text-sm text-[#6B535C]">
          {lang === "AM"
            ? "ሪፖርትዎ ለተፈቀደላቸው የጥበቃ ባለሙያዎች ብቻ ይታያል። ማንነትዎን ሳይገልጹ በዚህ ኮድ ይከታተሉ፡"
            : "Your report is restricted strictly to authorized Safeguarding Officers. Use this code to check updates without revealing your identity:"}
        </p>
        <div className="p-4 bg-[#F7EBF0] border border-[#E3C9D2] rounded-xl font-mono text-xl font-semibold text-[#A85772]">
          {createdCode}
        </div>
        <Link
          href={`/student/track?code=${createdCode}`}
          className="inline-block px-5 py-2.5 bg-[#A85772] !text-white rounded-xl text-sm font-medium"
        >
          {lang === "AM" ? "የጉዳይ መከታተያ ክፈት" : "Open Case Tracker"}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          {lang === "AM" ? "ሚስጥራዊ የጥበቃ ሪፖርት" : "Confidential Safeguarding Report"}
        </h1>
        <p className="text-sm text-[#6B535C] mt-1">
          {lang === "AM"
            ? "ትንኮሳን፣ ተገቢ ያልሆነ ጫናን ወይም የደህንነት ስጋትን በሚስጥር ሪፖርት ያድርጉ።"
            : "Protected reporting for harassment, coercion, or inappropriate requests."}
        </p>
      </div>

      <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 text-xs text-amber-950 space-y-1">
        <p className="font-semibold">
          {lang === "AM" ? "የሚስጥራዊነት እና የጥቅም ግጭት ጥበቃ" : "Privacy & Conflict-of-Interest Protection"}
        </p>
        <p>
          •{" "}
          {lang === "AM"
            ? "ሪፖርቶች ለተመረጡ የስርዓተ-ፆታ እና ጥበቃ ባለሙያዎች ብቻ ይላካሉ—ለተከሰሰው ሰው ወይም ለትምህርት ክፍሉ በፍጹም አይላኩም።"
            : "Reports are routed only to certified Gender & Safeguarding Officers—never to the accused person or their department head."}
        </p>
        <p>
          •{" "}
          {lang === "AM"
            ? "ስምዎን ሳይገልጹ በመከታተያ ኮድ ብቻ ሪፖርት ማድረግ ይችላሉ።"
            : "You may submit without attaching your name using a tracking code. Note that if immediate physical danger is reported, officers may be required to act under university safety policy."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-[#EDE2E5] rounded-2xl p-6 space-y-5">
        {error && <div className="p-3 bg-rose-50 text-rose-700 text-sm rounded-xl">{error}</div>}

        <div>
          <label className="block text-sm font-semibold mb-1">
            {lang === "AM" ? "የሪፖርቱ ምድብ" : "Report Category"}
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
          >
            <option value="Inappropriate Academic Pressure">
              {lang === "AM" ? "ተገቢ ያልሆነ የትምህርት/ውጤት ጫና" : "Inappropriate Academic Pressure"}
            </option>
            <option value="Sexual Harassment / Coercion">
              {lang === "AM" ? "ፆታዊ ትንኮሳ ወይም ማስገደድ" : "Sexual Harassment / Coercion"}
            </option>
            <option value="Campus / Dormitory Safety Threat">
              {lang === "AM" ? "የግቢ ወይም የዶርም ደህንነት ስጋት" : "Campus / Dormitory Safety Threat"}
            </option>
            <option value="Retaliation After Academic Dispute">
              {lang === "AM" ? "ከውጤት ቅሬታ በኋላ የሚደርስ በቀል" : "Retaliation After Academic Dispute"}
            </option>
          </select>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1">
              {lang === "AM" ? "ቦታ ወይም የኮርስ ሁኔታ" : "Location or Course Context"}
            </label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Lab Block B / Evening Gate"
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">
              {lang === "AM" ? "የተሳተፈው ሰው (አማራጭ)" : "Person Involved (Optional)"}
            </label>
            <input
              value={staff}
              onChange={(e) => setStaff(e.target.value)}
              placeholder="Name, title, or leave blank"
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">
            {lang === "AM" ? "ምን ተፈጠረ? *" : "What Happened? *"}
          </label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              lang === "AM"
                ? "ቀኑን፣ ቦታውን እና ሁኔታውን በራስዎ ፍጥነት ይግለጹ..."
                : "Share dates, messages, or context at your own pace..."
            }
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>

        <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F7EBF0] cursor-pointer">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="accent-[#A85772]"
          />
          <span className="text-xs font-medium text-[#35262C]">
            {lang === "AM"
              ? "ማንነቴን ደብቅ (በሚስጥራዊ ኮድ ብቻ ልከታተል)"
              : "Hide my student identity (track via confidential code only)"}
          </span>
        </label>

        <button
          disabled={loading}
          type="submit"
          className="w-full bg-[#6D4C57] !text-white font-medium py-2.5 rounded-xl text-sm hover:bg-[#593C46] disabled:opacity-50 transition"
        >
          {loading
            ? lang === "AM"
              ? "በመላክ ላይ..."
              : "Encrypting & Submitting..."
            : lang === "AM"
            ? "ሚስጥራዊ ሪፖርት ላክ"
            : "Submit Confidential Safeguarding Report"}
        </button>
      </form>
    </div>
  );
}
