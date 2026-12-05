"use client";

import React, { useEffect, useState } from "react";
import { useRole } from "@/context/RoleContext";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface MentorApplication {
  id: number;
  full_name: string;
  email: string;
  department: string;
  year_of_study: string;
  gpa_band: string;
  focus_areas: string;
  bio: string;
  languages: string;
  is_verified: boolean;
  verification_status: "PENDING" | "VERIFIED" | "REJECTED";
  rating_avg: string;
  rating_count: number;
  created_at: string;
}

export default function AdminMentorsPage() {
  const { currentUser, lang } = useRole();
  const [mentors, setMentors] = useState<MentorApplication[]>([]);
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "VERIFIED" | "REJECTED">("ALL");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [banner, setBanner] = useState("");

  const fetchAllMentors = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/sisterlink/mentors?includePending=true`);
      const data = await res.json();
      setMentors(data.mentors || []);
    } catch {
      setMentors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllMentors();
  }, []);

  const handleDecision = async (mentor: MentorApplication, approve: boolean) => {
    setBusyId(mentor.id);
    try {
      const res = await fetch(`${API_BASE}/api/sisterlink/mentors/${mentor.id}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          approve,
          actorName: currentUser?.full_name || "Academic Admin",
        }),
      });
      if (res.ok) {
        setBanner(
          approve
            ? `Verified ${mentor.full_name} — now visible to freshman mentees in SisterLink.`
            : `Declined mentor application for ${mentor.full_name}.`
        );
        await fetchAllMentors();
      }
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = mentors.filter((m) => m.verification_status === "PENDING").length;
  const verifiedCount = mentors.filter((m) => m.verification_status === "VERIFIED").length;

  const visibleMentors = mentors.filter((m) =>
    filter === "ALL" ? true : m.verification_status === filter
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-white border border-[#EADCE0] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-[#F7EBF0] text-[#8F4760] text-xs font-medium mb-2">
            {lang === "AM" ? "SisterLink • የአማካሪዎች ማረጋገጫ" : "Directorate Governance • A10 Mentor Verification"}
          </span>
          <h1 className="text-2xl font-bold text-[#35262C]">
            SisterLink Senior Mentor Approval
          </h1>
          <p className="text-sm text-[#6B535C] mt-1 max-w-2xl">
            Verify academic standing and campus clearance for senior female students before they mentor incoming freshmen.
          </p>
        </div>

        <div className="flex gap-3 shrink-0">
          <div className="rounded-2xl bg-[#FAF4F6] border border-[#EADCE0] px-4 py-2.5 text-center">
            <p className="text-[11px] text-[#8C707A]">Pending Review</p>
            <p className="text-xl font-bold text-amber-600">{pendingCount}</p>
          </div>
          <div className="rounded-2xl bg-[#FAF4F6] border border-[#EADCE0] px-4 py-2.5 text-center">
            <p className="text-[11px] text-[#8C707A]">Active Verified</p>
            <p className="text-xl font-bold text-[#A85772]">{verifiedCount}</p>
          </div>
        </div>
      </div>

      {banner && (
        <div className="rounded-2xl bg-[#F7EBF0] border border-[#DFC4CE] px-4 py-3 text-xs font-medium text-[#7D3B52] flex items-center justify-between">
          <span>{banner}</span>
          <button onClick={() => setBanner("")} className="underline ml-4">
            Dismiss
          </button>
        </div>
      )}

      {/* Status Filter Pills */}
      <div className="inline-flex rounded-full bg-[#F5ECEF] p-1 border border-[#EADCE0]">
        {(["ALL", "PENDING", "VERIFIED", "REJECTED"] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
              filter === status ? "bg-[#A85772] !text-white" : "text-[#6B535C] hover:text-[#35262C]"
            }`}
          >
            {status === "ALL"
              ? `All (${mentors.length})`
              : status === "PENDING"
              ? `Pending (${pendingCount})`
              : status === "VERIFIED"
              ? `Verified (${verifiedCount})`
              : "Rejected"}
          </button>
        ))}
      </div>

      {/* Mentor Applications List */}
      {loading ? (
        <p className="text-xs text-[#8C707A]">Loading mentor applications...</p>
      ) : visibleMentors.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#EADCE0] p-8 text-center text-xs text-[#8C707A]">
          No mentor records match this filter.
        </div>
      ) : (
        <div className="space-y-3.5">
          {visibleMentors.map((m) => (
            <div
              key={m.id}
              className="rounded-3xl bg-white border border-[#EADCE0] p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
            >
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-base text-[#35262C]">{m.full_name}</h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      m.verification_status === "VERIFIED"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : m.verification_status === "REJECTED"
                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {m.verification_status}
                  </span>
                  <span className="text-xs text-[#8C707A]">
                    {m.department} • {m.year_of_study} • {m.gpa_band}
                  </span>
                </div>

                <p className="text-xs text-[#5B454D] leading-relaxed">{m.bio}</p>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6D4C57]">
                  <span className="font-mono text-[#8C707A]">{m.email}</span>
                  <span>•</span>
                  <span>Focus: {m.focus_areas}</span>
                  <span>•</span>
                  <span>Languages: {m.languages}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {m.verification_status !== "VERIFIED" && (
                  <button
                    disabled={busyId === m.id}
                    onClick={() => handleDecision(m, true)}
                    className="px-4 py-2 rounded-full bg-[#A85772] hover:bg-[#914660] !text-white text-xs font-semibold transition disabled:opacity-50"
                  >
                    {busyId === m.id ? "Updating..." : "Approve & Verify"}
                  </button>
                )}
                {m.verification_status !== "REJECTED" && (
                  <button
                    disabled={busyId === m.id}
                    onClick={() => handleDecision(m, false)}
                    className="px-4 py-2 rounded-full border border-[#EADCE0] bg-[#FAF6F7] hover:bg-rose-50 text-[#6B535C] hover:text-rose-700 text-xs font-medium transition disabled:opacity-50"
                  >
                    {m.verification_status === "VERIFIED" ? "Revoke" : "Decline"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
