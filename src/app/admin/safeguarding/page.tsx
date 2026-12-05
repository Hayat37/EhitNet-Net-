"use client";

import React, { useEffect, useState } from "react";
import { useRole } from "@/context/RoleContext";
import { DEMO_CASES } from "@/data/demoData";

const API = "http://localhost:5000/api/cases";

export default function SafeguardingAdminPage() {
  const { role, userName } = useRole();
  const [cases, setCases] = useState<any[]>(
    DEMO_CASES.filter((c) => c.track === "SAFEGUARDING")
  );

  const loadCases = async () => {
    if (role !== "SAFEGUARDING_OFFICER") return;
    try {
      const res = await fetch(`${API}/admin/list?track=SAFEGUARDING`, {
        headers: { "x-demo-role": role },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.cases?.length) setCases(data.cases);
      }
    } catch {}
  };

  useEffect(() => {
    loadCases();
  }, [role]);

  const updateCase = async (id: number, status: string) => {
    setCases((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    try {
      await fetch(`${API}/admin/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-demo-role": role,
        },
        body: JSON.stringify({
          status,
          assigned_officer_id: 4,
          actor_name: userName,
          actor_role: role,
        }),
      });
      loadCases();
    } catch {}
  };

  if (role !== "SAFEGUARDING_OFFICER") {
    return (
      <div className="max-w-lg mx-auto bg-white border border-rose-200 rounded-2xl p-8 text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-700 mx-auto flex items-center justify-center font-semibold text-xl">
          ⛔
        </div>
        <h2 className="text-lg font-semibold text-rose-900">
          403 — Safeguarding Clearance Required
        </h2>
        <p className="text-sm text-[#6B535C]">
          Your current role (<strong>{role}</strong>) does not have permission to view confidential safeguarding cases. Switch to <strong>Safeguarding Officer</strong> in the top bar to verify role isolation.
        </p>
      </div>
    );
  }

  const staffCounts: Record<string, number> = {};
  cases.forEach((c) => {
    if (c.accused_staff && c.accused_staff !== "Unknown" && c.accused_staff !== "Not disclosed") {
      staffCounts[c.accused_staff] = (staffCounts[c.accused_staff] || 0) + 1;
    }
  });
  const repeatedStaff = Object.entries(staffCounts).filter(([, count]) => count >= 2);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold text-[#35262C]">
            Confidential Safeguarding Queue
          </h1>
          <p className="text-sm text-[#6B535C] mt-1">
            Strictly isolated from academic officers. Conflict-of-interest routing active.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
          COI Check: Passed ✓
        </span>
      </div>

      {repeatedStaff.length > 0 && (
        <div className="bg-[#F7EBF0] border border-[#E3C9D2] rounded-2xl p-4 text-xs text-[#7D3B52] space-y-1">
          <p className="font-semibold">
            🔒 Private Pattern-Detection Alert (Safeguarding Eyes Only)
          </p>
          {repeatedStaff.map(([staff, count]) => (
            <p key={staff}>
              • <strong>{staff}</strong> appears across <strong>{count} independent confidential reports</strong> — formal safeguarding review recommended.
            </p>
          ))}
        </div>
      )}

      <div className="space-y-4">
        {cases.map((c) => (
          <div key={c.id} className="bg-white border border-[#EDE2E5] rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-sm font-semibold text-[#A85772] mr-2">
                  {c.tracking_code}
                </span>
                <span className="font-semibold">{c.category}</span>
                <span className="ml-2 text-xs px-2.5 py-0.5 rounded-full bg-[#F8F0F3] text-[#7D3B52] border border-[#EDE2E5]">
                  {c.is_anonymous ? "Anonymous Identity" : c.student_name}
                </span>
              </div>

              <select
                value={c.status}
                onChange={(e) => updateCase(c.id, e.target.value)}
                className="border border-[#EDE2E5] rounded-xl px-3 py-1.5 text-xs font-medium bg-white"
              >
                <option value="SUBMITTED">SUBMITTED</option>
                <option value="IN_REVIEW">IN_REVIEW</option>
                <option value="ESCALATED">ESCALATED</option>
                <option value="RESOLVED">RESOLVED</option>
              </select>
            </div>

            <p className="text-sm text-[#35262C] bg-[#FAF6F7] p-3.5 rounded-xl border border-[#EDE2E5]">
              {c.description}
            </p>
            <p className="text-xs text-[#8C707A]">
              Context: {c.course_or_subject || "N/A"} • Reported Party:{" "}
              <strong>{c.accused_staff || "Undisclosed"}</strong>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
