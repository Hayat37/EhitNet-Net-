"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRole } from "@/context/RoleContext";

const API = "http://localhost:5000/api/cases";

export default function AcademicReviewPage() {
  const { lang } = useRole();
  const [category, setCategory] = useState("Missing Grade");
  const [course, setCourse] = useState("");
  const [staff, setStaff] = useState("");
  const [description, setDescription] = useState("");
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
          track: "ACADEMIC",
          category,
          course_or_subject: course,
          accused_staff: staff,
          description,
          is_anonymous: false,
          student_id: 1,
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
        <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center font-semibold text-xl">
          ✓
        </div>
        <h2 className="text-xl font-semibold">
          {lang === "AM" ? "የውጤት ማጣሪያ ጥያቄዎ ገብቷል" : "Academic Review Request Submitted"}
        </h2>
        <p className="text-sm text-[#6B535C]">
          {lang === "AM"
            ? "የመከታተያ ኮድዎን ያስቀምጡ። የትምህርት ጉዳዮች ቢሮ በ7 ቀናት ውስጥ ምላሽ ይሰጣል።"
            : "Save your tracking code below. The Academic Affairs Office has 7 days to respond before automatic escalation."}
        </p>
        <div className="p-4 bg-[#F7EBF0] border border-[#E3C9D2] rounded-xl font-mono text-xl font-semibold text-[#A85772]">
          {createdCode}
        </div>
        <div className="pt-2 flex justify-center gap-3">
          <Link
            href={`/student/track?code=${createdCode}`}
            className="px-4 py-2 bg-[#A85772] !text-white rounded-xl text-sm font-medium"
          >
            {lang === "AM" ? "ጉዳዩን ይከታተሉ" : "Track Case Now"}
          </Link>
          <button
            onClick={() => {
              setCreatedCode(null);
              setCourse("");
              setStaff("");
              setDescription("");
            }}
            className="px-4 py-2 border border-slate-300 rounded-xl text-sm"
          >
            {lang === "AM" ? "ሌላ ጥያቄ አስገባ" : "Submit Another"}
          </button>
        </div>
      </div>
    );
  }

  const issueOptions = [
    { value: "Missing Grade", am: "የጠፋ ውጤት (Missing Grade)" },
    { value: "Calculation Error", am: "የውጤት ስሌት ስህተት" },
    { value: "Independent Re-grade", am: "ዳግም እርማት ጥያቄ" },
  ];

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          {lang === "AM" ? "የትምህርት ውጤት ማጣሪያ ጥያቄ" : "Submit Academic Review Request"}
        </h1>
        <p className="text-sm text-[#6B535C] mt-1">
          {lang === "AM"
            ? "የጠፉ ውጤቶችን፣ የስሌት ስህተቶችን እና የዳግም እርማት ጥያቄዎችን በይፋ ያቅርቡ።"
            : "Formal grade disputes, missing assessment marks, and independent re-grade requests."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-[#EDE2E5] rounded-2xl p-6 space-y-5">
        {error && <div className="p-3 bg-rose-50 text-rose-700 text-sm rounded-xl border border-rose-200">{error}</div>}

        <div>
          <label className="block text-sm font-semibold mb-2">
            {lang === "AM" ? "የጥያቄው ዓይነት" : "Issue Type"}
          </label>
          <div className="grid sm:grid-cols-3 gap-2.5">
            {issueOptions.map((item) => (
              <button
                type="button"
                key={item.value}
                onClick={() => setCategory(item.value)}
                className={`p-3 rounded-xl border text-left text-xs font-semibold transition ${
                  category === item.value
                    ? "bg-[#F7EBF0] border-[#A85772] text-[#A85772]"
                    : "border-slate-200 text-[#6B535C] hover:bg-slate-50"
                }`}
              >
                {lang === "AM" ? item.am : item.value}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1">
              {lang === "AM" ? "የኮርስ ኮድ እና ስም *" : "Course Code & Title *"}
            </label>
            <input
              required
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              placeholder="e.g., INSY-402: Enterprise Systems"
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">
              {lang === "AM" ? "የመምህሩ ስም *" : "Instructor / Lecturer Name *"}
            </label>
            <input
              required
              value={staff}
              onChange={(e) => setStaff(e.target.value)}
              placeholder="e.g., Ato Dawit Kebede"
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">
            {lang === "AM" ? "ዝርዝር ማብራሪያ እና ማስረጃ *" : "Details & Supporting Evidence *"}
          </label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              lang === "AM"
                ? "የፈተናውን ቀን እና የውጤት ልዩነቱን በዝርዝር ይግለጹ..."
                : "Describe the missing assessment, exam date, or mark discrepancy..."
            }
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>

        <div className="p-3 bg-[#F7EBF0] rounded-xl text-xs text-[#7D3B52]">
          <strong>{lang === "AM" ? "የጊዜ ገደብ ዋስትና፡" : "SLA Guarantee:"}</strong>{" "}
          {lang === "AM"
            ? "ጉዳዩ በ7 ቀናት ውስጥ ምላሽ ካላገኘ በራስ-ሰር ወደ ዲን ቢሮ ይተላለፋል።"
            : "Assigned to Academic Affairs with a 7-day resolution deadline."}
        </div>

        <button
          disabled={loading}
          type="submit"
          className="w-full bg-[#A85772] !text-white font-medium py-2.5 rounded-xl text-sm hover:bg-[#914660] disabled:opacity-50 transition"
        >
          {loading
            ? lang === "AM"
              ? "በመላክ ላይ..."
              : "Submitting Request..."
            : lang === "AM"
            ? "የውጤት ማጣሪያ ጥያቄ ላክ"
            : "Submit Academic Review Request"}
        </button>
      </form>
    </div>
  );
}
