"use client";

import React, { useEffect, useState } from "react";
import { useRole } from "@/context/RoleContext";
import { DEMO_AUDIT_LOGS, DEMO_CASES, DEMO_USERS } from "@/data/demoData";

const API = "http://localhost:5000/api/cases";

export default function AdminOverviewPage() {
  const { role } = useRole();
  const [users, setUsers] = useState<any[]>(DEMO_USERS);
  const [logs, setLogs] = useState<any[]>(DEMO_AUDIT_LOGS);
  const [stats, setStats] = useState<any>({
    academic_open: DEMO_CASES.filter((c) => c.track === "ACADEMIC" && c.status !== "RESOLVED").length,
    safeguarding_total: DEMO_CASES.filter((c) => c.track === "SAFEGUARDING").length,
    overdue_count: DEMO_CASES.filter((c) => c.status === "ESCALATED").length,
    resolved_count: DEMO_CASES.filter((c) => c.status === "RESOLVED").length,
  });

  const loadOverview = async () => {
    try {
      const res = await fetch(`${API}/admin/overview`, {
        headers: { "x-demo-role": role },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.stats) setStats(data.stats);
        if (data.audit_logs?.length) setLogs(data.audit_logs);
        if (data.users?.length) setUsers(data.users);
      }
    } catch {}
  };

  useEffect(() => {
    loadOverview();
  }, [role]);

  const toggleVerify = async (userId: number) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, is_verified: !u.is_verified } : u))
    );
    try {
      await fetch(`${API}/admin/users/${userId}/verify`, {
        method: "PATCH",
        headers: { "x-demo-role": role },
      });
      loadOverview();
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#35262C]">
          University Protection & Accountability Overview
        </h1>
        <p className="text-sm text-[#6B535C] mt-1">
          Live case metrics, SLA resolution performance, SisterLink mentor verification, and immutable audit trail.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#EDE2E5] rounded-2xl p-5">
          <p className="text-xs text-[#8C707A] font-medium">Open Academic Cases</p>
          <p className="text-2xl font-semibold text-[#A85772] mt-1">{stats.academic_open}</p>
          <p className="text-[11px] text-[#8C707A] mt-1">7-day review SLA</p>
        </div>
        <div className="bg-white border border-[#EDE2E5] rounded-2xl p-5">
          <p className="text-xs text-[#8C707A] font-medium">Confidential Safeguarding</p>
          <p className="text-2xl font-semibold text-[#6D4C57] mt-1">{stats.safeguarding_total}</p>
          <p className="text-[11px] text-[#8C707A] mt-1">Restricted clearance</p>
        </div>
        <div className="bg-white border border-[#EDE2E5] rounded-2xl p-5">
          <p className="text-xs text-[#8C707A] font-medium">Escalated / SLA Overdue</p>
          <p className="text-2xl font-semibold text-rose-700 mt-1">{stats.overdue_count}</p>
          <p className="text-[11px] text-rose-600 mt-1">Auto-routed to Dean</p>
        </div>
        <div className="bg-white border border-[#EDE2E5] rounded-2xl p-5">
          <p className="text-xs text-[#8C707A] font-medium">Resolved Cases</p>
          <p className="text-2xl font-semibold text-emerald-700 mt-1">{stats.resolved_count}</p>
          <p className="text-[11px] text-emerald-600 mt-1">Closed with audit trail</p>
        </div>
      </div>

      {/* Department SLA Analytics Bar */}
      <div className="bg-white border border-[#EDE2E5] rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-base text-[#4A2C37]">
            Anonymized Departmental SLA Compliance
          </h2>
          <span className="text-xs text-[#8C707A]">Spring/Fall Semester 2026</span>
        </div>
        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[#FAF6F7] border border-[#EDE2E5]">
            <div className="flex justify-between font-medium mb-1.5">
              <span>Information Systems</span>
              <span className="text-[#8F4760]">92% On-Time</span>
            </div>
            <div className="h-2 rounded-full bg-[#EDE2E5] overflow-hidden">
              <div className="h-full bg-[#A85772] w-[92%]" />
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF6F7] border border-[#EDE2E5]">
            <div className="flex justify-between font-medium mb-1.5">
              <span>Computer Science</span>
              <span className="text-[#8F4760]">85% On-Time</span>
            </div>
            <div className="h-2 rounded-full bg-[#EDE2E5] overflow-hidden">
              <div className="h-full bg-[#A85772] w-[85%]" />
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF6F7] border border-[#EDE2E5]">
            <div className="flex justify-between font-medium mb-1.5">
              <span>Freshman Mathematics</span>
              <span className="text-rose-700">68% (1 Escalated)</span>
            </div>
            <div className="h-2 rounded-full bg-[#EDE2E5] overflow-hidden">
              <div className="h-full bg-rose-400 w-[68%]" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Immutable Audit Log */}
        <div className="bg-white border border-[#EDE2E5] rounded-2xl p-6">
          <h2 className="font-semibold text-base text-[#4A2C37] mb-3">
            Immutable Audit Logs ({logs.length})
          </h2>
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {logs.map((log: any) => (
              <div key={log.id} className="p-3.5 rounded-xl bg-[#FAF6F7] border border-[#EDE2E5] text-xs">
                <div className="flex justify-between font-semibold">
                  <span className="text-[#8F4760]">{log.actor_name}</span>
                  <span className="font-mono text-[#8C707A]">{log.case_code || "SYSTEM"}</span>
                </div>
                <p className="text-[#35262C] mt-1">{log.action}</p>
              </div>
            ))}
          </div>
        </div>

        {/* User & Mentor Verification */}
        <div className="bg-white border border-[#EDE2E5] rounded-2xl p-6">
          <h2 className="font-semibold text-base text-[#4A2C37] mb-3">
            User & SisterLink Mentor Verification ({users.length})
          </h2>
          <div className="divide-y divide-[#EDE2E5] max-h-96 overflow-y-auto pr-1">
            {users.map((u: any) => (
              <div key={u.id} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-[#35262C]">{u.full_name}</p>
                  <p className="text-xs text-[#8C707A]">
                    {u.role} • {u.department}
                  </p>
                </div>
                <button
                  onClick={() => toggleVerify(u.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                    u.is_verified
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-[#F7EBF0] text-[#7D3B52] border-[#E3C9D2] hover:bg-[#A85772] hover:!text-white"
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
