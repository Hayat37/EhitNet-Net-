"use client";

import React, { useEffect, useState } from "react";
import { DEMO_CASES } from "@/data/demoData";
import { useRole } from "@/context/RoleContext";

const API = "http://localhost:5000/api/cases";

export default function CaseTrackingPage() {
  const { lang } = useRole();
  const [code, setCode] = useState("EHT-2026-1042");
  const [caseData, setCaseData] = useState<any>(DEMO_CASES[0]);
  const [myCases, setMyCases] = useState<any[]>(
    DEMO_CASES.filter((c) => c.student_id === 1 || c.student_id === 2)
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const lookupCase = async (targetCode: string) => {
    const clean = targetCode.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError("");

    const local = DEMO_CASES.find((c) => c.tracking_code === clean);

    try {
      const res = await fetch(`${API}/track/${encodeURIComponent(clean)}`);
      if (res.ok) {
        const data = await res.json();
        const raw = data.case || data;
        // Merge with local fallback if API hides sensitive description/details
        setCaseData({
          ...(local || {}),
          ...raw,
          tracking_code: raw.tracking_code || clean,
          category: raw.category || local?.category || "Academic / Safeguarding Case",
          track: raw.track || local?.track || "ACADEMIC",
          description:
            raw.description ||
            local?.description ||
            "Case details are encrypted and under review by the assigned university office.",
        });
        setLoading(false);
        return;
      }
    } catch {}

    if (local) {
      setCaseData(local);
    } else {
      setCaseData(null);
      setError(
        lang === "AM"
          ? `በዚህ ኮድ "${clean}" የተመዘገበ ጉዳይ አልተገኘም።`
          : `No case found matching "${clean}". Try EHT-2026-1042 or EHT-2026-9012.`
      );
    }
    setLoading(false);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initial = params.get("code") || "EHT-2026-1042";
    setCode(initial);
    lookupCase(initial);

    fetch(`${API}/my/1`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.cases?.length) setMyCases(d.cases);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#35262C]">
          {lang === "AM" ? "የጉዳይ ክትትል እና ሁኔታ" : "My Cases & Tracking"}
        </h1>
        <p className="text-sm text-[#6B535C] mt-1">
          {lang === "AM"
            ? "የትምህርት ውጤት ወይም ሚስጥራዊ የጥበቃ ሪፖርትዎን በመከታተያ ኮድ ይፈትሹ።"
            : "Track any Academic Review or Confidential Safeguarding code in real time."}
        </p>
      </div>

      {/* Quick Sample Pills + Search */}
      <div className="space-y-2.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookupCase(code);
          }}
          className="flex gap-3 max-w-lg"
        >
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="EHT-2026-XXXX"
            className="flex-1 border border-[#E3D3D8] rounded-xl px-3.5 py-2.5 text-sm font-mono uppercase bg-white"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#A85772] !text-white rounded-xl text-sm font-medium hover:bg-[#914660] transition"
          >
            {loading
              ? lang === "AM"
                ? "በመፈለግ ላይ..."
                : "Checking..."
              : lang === "AM"
              ? "ጉዳዩን ፈልግ"
              : "Track Case"}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#8C707A]">
          <span>{lang === "AM" ? "ፈጣን መፈለጊያ፡" : "Quick lookup:"}</span>
          {["EHT-2026-1042", "EHT-2026-1104", "EHT-2026-1118", "EHT-2026-9012"].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setCode(sample);
                lookupCase(sample);
              }}
              className="px-2.5 py-1 rounded-full bg-white border border-[#EDE2E5] font-mono text-[#7D3B52] hover:bg-[#F7EBF0] transition"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-sm">
          {error}
        </div>
      )}

      {caseData && (
        <div className="bg-white border border-[#EDE2E5] rounded-2xl p-6 space-y-4 shadow-[0_2px_12px_rgba(168,87,114,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDE2E5] pb-4">
            <div>
              <span className="font-mono text-sm font-semibold text-[#A85772]">
                {caseData.tracking_code}
              </span>
              <h2 className="text-lg font-semibold mt-0.5">{caseData.category}</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#F7EBF0] text-[#7D3B52]">
                {caseData.track}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  caseData.status === "RESOLVED"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : caseData.status === "ESCALATED"
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                {caseData.status}
              </span>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#8C707A]">
                {lang === "AM" ? "ኮርስ / ሁኔታ" : "Course / Context"}
              </p>
              <p className="font-medium mt-0.5">{caseData.course_or_subject || "—"}</p>
            </div>
            <div>
              <p className="text-xs text-[#8C707A]">
                {lang === "AM" ? "የተመደበ ኃላፊ" : "Assigned Office / Officer"}
              </p>
              <p className="font-medium mt-0.5">
                {caseData.assigned_officer_name ||
                  (lang === "AM" ? "ኃላፊ እየተመደበ ነው" : "Queued for Officer Assignment")}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8C707A]">
                {lang === "AM" ? "የምላሽ ጊዜ ገደብ" : "SLA Target Date"}
              </p>
              <p className="font-medium mt-0.5">
                {caseData.sla_deadline
                  ? new Date(caseData.sla_deadline).toLocaleDateString()
                  : "7 Days from Submission"}
              </p>
            </div>
          </div>

          <div className="p-4 bg-[#FAF6F7] rounded-xl border border-[#EDE2E5] text-sm text-[#35262C] leading-relaxed">
            {caseData.description}
          </div>
        </div>
      )}

      {/* Linked Student History */}
      <div className="bg-white border border-[#EDE2E5] rounded-2xl p-6">
        <h3 className="font-semibold text-sm text-[#4A2C37] mb-3">
          {lang === "AM"
            ? `የቅርብ ጊዜ ጉዳዮች (${myCases.length})`
            : `Recent Campus Submissions (${myCases.length})`}
        </h3>
        <div className="divide-y divide-[#EDE2E5]">
          {myCases.map((c) => (
            <div key={c.tracking_code} className="py-3 flex items-center justify-between text-sm">
              <div>
                <span className="font-mono font-semibold text-[#A85772] mr-2.5">
                  {c.tracking_code}
                </span>
                <span className="font-medium">{c.category}</span>
                <span className="text-xs text-[#8C707A] ml-2">• {c.course_or_subject}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#F8F0F3] text-[#6B535C]">
                  {c.status}
                </span>
                <button
                  onClick={() => {
                    setCode(c.tracking_code);
                    lookupCase(c.tracking_code);
                  }}
                  className="text-xs text-[#8F4760] font-semibold hover:underline"
                >
                  {lang === "AM" ? "ዝርዝር እይ →" : "Inspect →"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
