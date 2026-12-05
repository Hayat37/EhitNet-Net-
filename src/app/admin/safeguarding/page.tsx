"use client";

import React, { useEffect, useState } from "react";
import { useRole } from "@/context/RoleContext";

const API = "http://localhost:5000/api/cases";

export default function SafeguardingAdminPage() {
  const { role, userName } = useRole();
  const [cases, setCases] = useState<any[]>([]);
  const [forbidden, setForbidden] = useState(false);

  const loadCases = async () => {
    setForbidden(false);
    const res = await fetch(`${API}/admin/list?track=SAFEGUARDING`, {
      headers: { "x-demo-role": role },
    });
    if (res.status === 403) {
      setForbidden(true);
      setCases([]);
      return;
    }
    const data = await res.json();
    setCases(data.cases || []);
  };

  useEffect(() => {
    loadCases();
  }, [role]);

  const updateCase = async (id: number, status: string) => {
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
  };

  if (forbidden) {
    return (
      <div className="max-w-lg mx-auto bg-white border border-rose-200 rounded-xl p-8 text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 mx-auto flex items-center justify-center font-bold text-xl">
          ⛔
        </div>
        <h2 className="text-lg font-bold text-rose-900">403 — Safeguarding Clearance Required</h2>
        <p className="text-sm text-slate-600">
          Your current role (<strong>{role}</strong>) does not have permission to view confidential safeguarding cases. Switch to <strong>Safeguarding Officer</strong> in the top bar to verify role isolation.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Confidential Safeguarding Queue</h1>
          <p className="text-sm text-slate-600 mt-1">
            Strictly isolated from academic officers. Conflict-of-interest routing active.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
          COI Check: Passed ✓
        </span>
      </div>

      <div className="space-y-4">
        {cases.map((c) => (
          <div key={c.id} className="bg-white border border-[#E6DFEC] rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-sm font-bold text-[#5B2C6F] mr-2">{c.tracking_code}</span>
                <span className="font-bold">{c.category}</span>
                <span className="ml-2 text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                  {c.is_anonymous ? "Anonymous Identity" : c.student_name}
                </span>
              </div>

              <select
                value={c.status}
                onChange={(e) => updateCase(c.id, e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold bg-white"
              >
                <option value="SUBMITTED">SUBMITTED</option>
                <option value="IN_REVIEW">IN_REVIEW</option>
                <option value="ESCALATED">ESCALATED</option>
                <option value="RESOLVED">RESOLVED</option>
              </select>
            </div>

            <p className="text-sm text-slate-700 bg-[#FAF9FB] p-3 rounded-lg border border-slate-200">
              {c.description}
            </p>
            <p className="text-xs text-slate-500">
              Context: {c.course_or_subject || "N/A"} • Reported Party: {c.accused_staff || "Undisclosed"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
