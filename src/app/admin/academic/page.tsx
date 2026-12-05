"use client";

import React, { useEffect, useState } from "react";
import { useRole } from "@/context/RoleContext";

const API = "http://localhost:5000/api/cases";

export default function AcademicCasesAdminPage() {
  const { role, userName } = useRole();
  const [cases, setCases] = useState<any[]>([]);
  const [error, setError] = useState("");

  const loadCases = async () => {
    setError("");
    const res = await fetch(`${API}/admin/list?track=ACADEMIC`, {
      headers: { "x-demo-role": role },
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || data.message || "Access Denied");
      return;
    }
    setCases(data.cases || []);
  };

  useEffect(() => {
    loadCases();
  }, [role]);

  const updateCase = async (id: number, updates: any) => {
    await fetch(`${API}/admin/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-demo-role": role,
      },
      body: JSON.stringify({
        ...updates,
        actor_name: userName,
        actor_role: role,
      }),
    });
    loadCases();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Academic Case Management</h1>
        <p className="text-sm text-slate-600 mt-1">
          Assign review officers, monitor 7-day SLA deadlines, and update grade dispute outcomes.
        </p>
      </div>

      {error && <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm">{error}</div>}

      <div className="bg-white border border-[#E6DFEC] rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F4EFF7] text-[#5B2C6F] text-xs uppercase">
            <tr>
              <th className="p-4">Code</th>
              <th className="p-4">Category & Course</th>
              <th className="p-4">Instructor</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6DFEC]">
            {cases.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="p-4 font-mono font-bold text-[#5B2C6F]">{c.tracking_code}</td>
                <td className="p-4">
                  <div className="font-semibold">{c.category}</div>
                  <div className="text-xs text-slate-500">{c.course_or_subject}</div>
                </td>
                <td className="p-4 text-slate-700">{c.accused_staff}</td>
                <td className="p-4">
                  <select
                    value={c.status}
                    onChange={(e) => updateCase(c.id, { status: e.target.value })}
                    className="border border-slate-300 rounded px-2.5 py-1 text-xs font-semibold bg-white"
                  >
                    <option value="SUBMITTED">SUBMITTED</option>
                    <option value="IN_REVIEW">IN_REVIEW</option>
                    <option value="ESCALATED">ESCALATED</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </td>
                <td className="p-4">
                  <button
                    onClick={() => updateCase(c.id, { assigned_officer_id: 3, status: "IN_REVIEW" })}
                    className="px-3 py-1 rounded bg-[#F4EFF7] text-[#5B2C6F] text-xs font-semibold hover:bg-[#5B2C6F] hover:text-white transition"
                  >
                    {c.assigned_officer_id ? "Assigned ✓" : "Assign to Me"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
