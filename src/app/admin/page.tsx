"use client";

import React, { useEffect, useState } from "react";
import { useRole } from "@/context/RoleContext";

const API = "http://localhost:5000/api/cases";

export default function AdminOverviewPage() {
  const { role } = useRole();
  const [overview, setOverview] = useState<any>(null);

  const loadOverview = async () => {
    const res = await fetch(`${API}/admin/overview`, {
      headers: { "x-demo-role": role },
    });
    if (res.ok) setOverview(await res.json());
  };

  useEffect(() => {
    loadOverview();
  }, [role]);

  const toggleVerify = async (userId: number) => {
    await fetch(`${API}/admin/users/${userId}/verify`, {
      method: "PATCH",
      headers: { "x-demo-role": role },
    });
    loadOverview();
  };

  const stats = overview?.stats || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">University Protection & Accountability Overview</h1>
        <p className="text-sm text-slate-600 mt-1">
          Live case metrics, SLA deadline alerts, mentor verification, and immutable audit trail.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E6DFEC] rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Open Academic Cases</p>
          <p className="text-2xl font-bold text-[#5B2C6F] mt-1">{stats.academic_open ?? "—"}</p>
        </div>
        <div className="bg-white border border-[#E6DFEC] rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Confidential Safeguarding</p>
          <p className="text-2xl font-bold text-[#1E1B24] mt-1">{stats.safeguarding_total ?? "—"}</p>
        </div>
        <div className="bg-white border border-[#E6DFEC] rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Escalated / SLA Overdue</p>
          <p className="text-2xl font-bold text-rose-600 mt-1">{stats.overdue_count ?? "—"}</p>
        </div>
        <div className="bg-white border border-[#E6DFEC] rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Resolved Cases</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.resolved_count ?? "—"}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Immutable Audit Log */}
        <div className="bg-white border border-[#E6DFEC] rounded-xl p-6">
          <h2 className="font-bold text-base mb-3">Immutable Audit Logs</h2>
          <div className="space-y-3">
            {(overview?.audit_logs || []).map((log: any) => (
              <div key={log.id} className="p-3 rounded-lg bg-[#FAF9FB] border border-slate-200 text-xs">
                <div className="flex justify-between font-semibold">
                  <span className="text-[#5B2C6F]">{log.actor_name}</span>
                  <span className="font-mono text-slate-500">{log.case_code || "SYSTEM"}</span>
                </div>
                <p className="text-slate-700 mt-1">{log.action}</p>
              </div>
            ))}
          </div>
        </div>

        {/* User & Mentor Verification */}
        <div className="bg-white border border-[#E6DFEC] rounded-xl p-6">
          <h2 className="font-bold text-base mb-3">User & SisterLink Mentor Verification</h2>
          <div className="divide-y">
            {(overview?.users || []).map((u: any) => (
              <div key={u.id} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold">{u.full_name}</p>
                  <p className="text-xs text-slate-500">
                    {u.role} • {u.department}
                  </p>
                </div>
                <button
                  onClick={() => toggleVerify(u.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                    u.is_verified
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-800 border-amber-200"
                  }`}
                >
                  {u.is_verified ? "Verified ✓" : "Approve User"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
