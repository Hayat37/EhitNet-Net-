"use client";

import React, { useEffect, useState } from "react";

const API = "http://localhost:5000/api/cases";

export default function CaseTrackingPage() {
  const [code, setCode] = useState("EHT-2026-1042");
  const [caseData, setCaseData] = useState<any>(null);
  const [myCases, setMyCases] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const lookupCase = async (targetCode: string) => {
    if (!targetCode.trim()) return;
    setLoading(true);
    setError("");
    setCaseData(null);
    try {
      const res = await fetch(`${API}/track/${encodeURIComponent(targetCode.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || "Case not found");
      setCaseData(data.case || data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initial = params.get("code") || "EHT-2026-1042";
    setCode(initial);
    lookupCase(initial);

    fetch(`${API}/my/1`)
      .then((r) => r.json())
      .then((d) => setMyCases(d.cases || []))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Case Tracking & Status</h1>
        <p className="text-sm text-slate-600 mt-1">
          Enter any Academic Review or Confidential Safeguarding code (try <code className="bg-slate-100 px-1.5 py-0.5 rounded">EHT-2026-1042</code> or <code className="bg-slate-100 px-1.5 py-0.5 rounded">EHT-2026-9012</code>).
        </p>
      </div>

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
          className="flex-1 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm font-mono uppercase bg-white"
        />
        <button
          type="submit"
          className="px-5 py-2.5 bg-[#5B2C6F] text-white rounded-lg text-sm font-medium hover:bg-[#4A225B]"
        >
          {loading ? "Checking..." : "Track Case"}
        </button>
      </form>

      {error && <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm">{error}</div>}

      {caseData && (
        <div className="bg-white border border-[#E6DFEC] rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DFEC] pb-4">
            <div>
              <span className="font-mono text-sm font-bold text-[#5B2C6F]">{caseData.tracking_code}</span>
              <h2 className="text-lg font-bold mt-0.5">{caseData.category}</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F4EFF7] text-[#5B2C6F]">
                {caseData.track}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  caseData.status === "RESOLVED"
                    ? "bg-emerald-100 text-emerald-800"
                    : caseData.status === "ESCALATED"
                    ? "bg-rose-100 text-rose-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {caseData.status}
              </span>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Course / Subject</p>
              <p className="font-medium">{caseData.course_or_subject || "—"}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Assigned Office / Officer</p>
              <p className="font-medium">{caseData.assigned_officer_name || "Awaiting Assignment"}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">SLA Deadline</p>
              <p className="font-medium">
                {caseData.sla_deadline ? new Date(caseData.sla_deadline).toLocaleDateString() : "7 Days"}
              </p>
            </div>
          </div>

          <div className="p-4 bg-[#FAF9FB] rounded-lg border border-slate-200 text-sm text-slate-700">
            {caseData.description}
          </div>
        </div>
      )}

      {myCases.length > 0 && (
        <div className="bg-white border border-[#E6DFEC] rounded-xl p-6">
          <h3 className="font-bold text-sm mb-3">My Linked Cases</h3>
          <div className="divide-y">
            {myCases.map((c) => (
              <div key={c.id} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <span className="font-mono font-semibold text-[#5B2C6F] mr-2">{c.tracking_code}</span>
                  <span>{c.category}</span>
                </div>
                <button
                  onClick={() => {
                    setCode(c.tracking_code);
                    lookupCase(c.tracking_code);
                  }}
                  className="text-xs text-[#5B2C6F] font-semibold hover:underline"
                >
                  Inspect →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
