"use client";

import React, { useEffect, useState } from "react";
import { useRole } from "@/context/RoleContext";
import { DEMO_CASES } from "@/data/demoData";

const API = "http://localhost:5000/api/cases";

export default function AcademicCasesAdminPage() {
  const { role, userName } = useRole();
  const [cases, setCases] = useState<any[]>(
    DEMO_CASES.filter((c) => c.track === "ACADEMIC")
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const loadCases = async () => {
    try {
      const res = await fetch(`${API}/admin/list?track=ACADEMIC`, {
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

  const updateCase = async (id: number, updates: any) => {
    setCases((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              ...updates,
              assigned_officer_name: updates.assigned_officer_id ? userName : c.assigned_officer_name,
            }
          : c
      )
    );
    try {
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
    } catch {}
  };

  const filtered = cases.filter((c) => {
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    const q = search.toLowerCase();
    const matchesQuery =
      !q ||
      c.tracking_code?.toLowerCase().includes(q) ||
      c.course_or_subject?.toLowerCase().includes(q) ||
      c.accused_staff?.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#35262C]">Academic Case Management</h1>
          <p className="text-sm text-[#6B535C] mt-1">
            Assign review officers, monitor 7-day SLA deadlines, and update grade dispute outcomes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search code, course, lecturer..."
            className="border border-[#EDE2E5] rounded-xl px-3.5 py-2 text-xs bg-white w-56"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-[#EDE2E5] rounded-xl px-3 py-2 text-xs font-medium bg-white"
          >
            <option value="ALL">All Statuses ({cases.length})</option>
            <option value="SUBMITTED">SUBMITTED</option>
            <option value="IN_REVIEW">IN_REVIEW</option>
            <option value="ESCALATED">ESCALATED</option>
            <option value="RESOLVED">RESOLVED</option>
          </select>
        </div>
      </div>

      <div className="bg-white border border-[#EDE2E5] rounded-2xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F7EBF0] text-[#7D3B52] text-xs uppercase">
            <tr>
              <th className="p-4">Code</th>
              <th className="p-4">Category & Course</th>
              <th className="p-4">Instructor</th>
              <th className="p-4">Status</th>
              <th className="p-4">Assignment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE2E5]">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-[#FAF6F7]">
                <td className="p-4 font-mono font-semibold text-[#A85772]">{c.tracking_code}</td>
                <td className="p-4">
                  <div className="font-medium">{c.category}</div>
                  <div className="text-xs text-[#6B535C]">{c.course_or_subject}</div>
                </td>
                <td className="p-4 text-[#35262C]">{c.accused_staff}</td>
                <td className="p-4">
                  <select
                    value={c.status}
                    onChange={(e) => updateCase(c.id, { status: e.target.value })}
                    className={`border rounded-lg px-2.5 py-1 text-xs font-medium ${
                      c.status === "ESCALATED"
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : c.status === "RESOLVED"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-white border-[#EDE2E5]"
                    }`}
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
                    className="px-3 py-1.5 rounded-full bg-[#F7EBF0] text-[#7D3B52] text-xs font-medium hover:bg-[#A85772] hover:!text-white transition"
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
