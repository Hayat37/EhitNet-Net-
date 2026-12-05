"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRole } from "@/context/RoleContext";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface ResourceItem {
  id: number;
  category: string;
  title: string;
  summary: string;
  details: string;
  badge: string;
}

const CATEGORIES = [
  { id: "ALL", label: "All Guides" },
  { id: "REGISTRATION", label: "Registration" },
  { id: "GRADING", label: "Grading & CGPA" },
  { id: "CALENDAR", label: "Academic Calendar" },
  { id: "DEPARTMENTS", label: "Departments" },
  { id: "FACILITIES", label: "Campus Facilities" },
  { id: "RIGHTS", label: "Student Rights" },
  { id: "CONTACTS", label: "Support Contacts" },
];

export default function FreshmanHubPage() {
  const { lang } = useRole();
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [expandedId, setExpandedId] = useState<number | null>(1);

  // Quick interactive CGPA estimator for freshmen
  const [grade1, setGrade1] = useState(4.0);
  const [grade2, setGrade2] = useState(3.5);
  const [grade3, setGrade3] = useState(3.75);

  useEffect(() => {
    const url =
      activeCategory === "ALL"
        ? `${API_BASE}/api/sisterlink/resources`
        : `${API_BASE}/api/sisterlink/resources?category=${activeCategory}`;
    fetch(url)
      .then((r) => r.json())
      .then((d) => setResources(d.resources || []))
      .catch(() => setResources([]));
  }, [activeCategory]);

  const estimatedGpa = ((grade1 * 4 + grade2 * 3 + grade3 * 3) / 10).toFixed(2);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-[#EADCE0] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-[#F7EBF0] text-[#8F4760] text-xs font-medium mb-2">
            {lang === "AM" ? "የአዲስ ገቢ ተማሪዎች መመሪያ" : "Freshman Hub • University Orientation & Policies"}
          </span>
          <h1 className="text-2xl font-bold text-[#35262C]">
            Everything You Need for Your First Year
          </h1>
          <p className="text-sm text-[#6B535C] mt-1 max-w-2xl">
            Official university registration rules, ECTS grading guides, department directories, safe campus spaces, and your protected student rights.
          </p>
        </div>

        <Link
          href="/student/sisterlink"
          className="px-4 py-2.5 rounded-full bg-[#A85772] hover:bg-[#914660] !text-white text-xs font-semibold shrink-0 self-start transition"
        >
          Ask a Senior Mentor →
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCategory(c.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
              activeCategory === c.id
                ? "bg-[#A85772] !text-white"
                : "bg-white border border-[#EADCE0] text-[#6B535C] hover:bg-[#F7EBF0]"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Resource Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {resources.map((item) => {
          const isOpen = expandedId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-3xl bg-white border border-[#EADCE0] p-6 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FAF2F5] border border-[#E6CFD7] text-[11px] font-medium text-[#7D3B52]">
                    {item.badge}
                  </span>
                  <span className="text-[10px] font-mono text-[#8C707A]">{item.category}</span>
                </div>
                <h3 className="font-semibold text-base text-[#35262C]">{item.title}</h3>
                <p className="text-xs text-[#6B535C] mt-1">{item.summary}</p>

                {isOpen && (
                  <pre className="mt-3 whitespace-pre-wrap font-sans text-xs text-[#4A2C37] bg-[#FAF6F7] border border-[#EDE2E5] rounded-2xl p-3.5 leading-relaxed">
                    {item.details}
                  </pre>
                )}
              </div>

              <button
                onClick={() => setExpandedId(isOpen ? null : item.id)}
                className="self-start text-xs font-semibold text-[#8F4760] hover:underline pt-1"
              >
                {isOpen ? "Hide Details ↑" : "Read Full Guide ↓"}
              </button>
            </div>
          );
        })}
      </div>

      {/* Interactive Freshman CGPA Estimator */}
      <div className="rounded-3xl bg-[#FAF2F5] border border-[#E6CFD7] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[#35262C]">Quick Semester GPA Check (10 Credit Sample)</h3>
          <p className="text-xs text-[#6B535C] mt-0.5">
            Preview how ECTS letter grades impact your semester standing (2.00 minimum required).
          </p>
          <div className="flex flex-wrap gap-3 mt-3">
            {[
              { label: "Major Course (4 Cr)", val: grade1, set: setGrade1 },
              { label: "Core Lab (3 Cr)", val: grade2, set: setGrade2 },
              { label: "Common Course (3 Cr)", val: grade3, set: setGrade3 },
            ].map((c) => (
              <label key={c.label} className="text-xs text-[#4A2C37] flex items-center gap-1.5">
                <span>{c.label}:</span>
                <select
                  value={c.val}
                  onChange={(e) => c.set(Number(e.target.value))}
                  className="rounded-xl border border-[#DFC4CE] bg-white px-2.5 py-1 text-xs font-semibold"
                >
                  <option value={4.0}>A (4.0)</option>
                  <option value={3.75}>A- (3.75)</option>
                  <option value={3.5}>B+ (3.5)</option>
                  <option value={3.0}>B (3.0)</option>
                  <option value={2.5}>C+ (2.5)</option>
                  <option value={2.0}>C (2.0)</option>
                </select>
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#EADCE0] px-5 py-3 text-center shrink-0">
          <p className="text-[11px] text-[#8C707A]">Estimated GPA</p>
          <p className="text-2xl font-bold text-[#A85772]">{estimatedGpa}</p>
        </div>
      </div>
    </div>
  );
}
