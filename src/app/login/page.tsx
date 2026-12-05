"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRole, DemoRole } from "@/context/RoleContext";
import EhitNetLogo from "@/components/EhitNetLogo";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const ROLE_META: Record<
  DemoRole,
  {
    label: string;
    amLabel: string;
    badge: string;
    demoEmail: string;
    idLabel: string;
    idPlaceholder: string;
  }
> = {
  STUDENT: {
    label: "Student",
    amLabel: "ተማሪ",
    badge: "Campus Sisterhood & Support",
    demoEmail: "selamawit.t@campus.edu.et",
    idLabel: "Student ID Number",
    idPlaceholder: "e.g., UGR/4821/16",
  },
  PSYCHIATRIST: {
    label: "Psychiatrist",
    amLabel: "የስነ-ልቦና ባለሙያ",
    badge: "Clinical Care & Counseling",
    demoEmail: "hana.psych@campus.edu.et",
    idLabel: "Clinical License / Staff ID",
    idPlaceholder: "e.g., MED-PSY-209",
  },
  ACADEMIC_ADMIN: {
    label: "Academic Admin",
    amLabel: "አስተዳደር",
    badge: "Academic Review SLA",
    demoEmail: "mekdes.admin@campus.edu.et",
    idLabel: "Faculty Staff ID",
    idPlaceholder: "e.g., STF-ACA-104",
  },
  SAFEGUARDING_OFFICER: {
    label: "Safeguarding",
    amLabel: "ጥበቃ ኦፊሰር",
    badge: "Confidential Safeguarding",
    demoEmail: "tigist.safe@campus.edu.et",
    idLabel: "Officer ID",
    idPlaceholder: "e.g., STF-SAF-012",
  },
};

const DEPARTMENTS = [
  "Information Systems",
  "Computer Science",
  "Software Engineering",
  "Electrical & Computer Engineering",
  "Civil Engineering",
  "Medicine & Health Sciences",
  "Law & Governance",
  "Economics & Business",
  "Natural & Computational Sciences",
  "Other Department",
];

const YEARS_OF_STUDY = ["Year 1", "Year 2", "Year 3", "Year 4", "Year 5+", "Postgraduate"];

export default function LoginPage() {
  const router = useRouter();
  const { loginUser, lang, setLang } = useRole();

  const [mode, setMode] = useState<"LOGIN" | "REGISTER">("LOGIN");
  const [selectedRole, setSelectedRole] = useState<DemoRole>("STUDENT");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [studentOrStaffId, setStudentOrStaffId] = useState("");
  const [department, setDepartment] = useState("Information Systems");
  const [yearOfStudy, setYearOfStudy] = useState("Year 1");
  const [specialtyOrTitle, setSpecialtyOrTitle] = useState("");
  const [idCardFileName, setIdCardFileName] = useState("");
  const [idCardPreview, setIdCardPreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(() => {
    if (typeof window !== "undefined" && window.location.search.includes("unauthorized=1")) {
      return "Restricted workspace: sign in with an authorized staff or officer account to access that page.";
    }
    return "";
  });

  const meta = ROLE_META[selectedRole];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("ID file must be under 5 MB.");
      return;
    }
    setError("");
    setIdCardFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setIdCardPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const fillDemoAccount = () => {
    setMode("LOGIN");
    setEmail(meta.demoEmail);
    setPassword("demo123");
    setError("");
  };

  const routeAfterAuth = (userRole: DemoRole) => {
    if (userRole === "STUDENT") router.push("/");
    else if (userRole === "PSYCHIATRIST") router.push("/professional/dashboard");
    else if (userRole === "ACADEMIC_ADMIN") router.push("/admin");
    else router.push("/admin/safeguarding");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (mode === "REGISTER" && selectedRole === "STUDENT" && !idCardPreview) {
      setError("Please upload your University Student ID card to verify your account.");
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === "LOGIN" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "LOGIN"
          ? { email, password, role: selectedRole }
          : {
              fullName,
              email,
              password,
              role: selectedRole,
              department:
                selectedRole === "PSYCHIATRIST"
                  ? "Student Counseling & Psychiatry Center"
                  : department,
              studentOrStaffId,
              yearOfStudy: selectedRole === "STUDENT" ? yearOfStudy : null,
              specialtyOrTitle:
                selectedRole !== "STUDENT" ? specialtyOrTitle || meta.badge : null,
              idCardDataUrl: idCardPreview,
            };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        setLoading(false);
        return;
      }

      loginUser(data.user);
      routeAfterAuth(data.user.role);
    } catch {
      setError("Cannot reach backend server on port 5000.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F7] text-[#35262C] flex flex-col justify-between">
      {/* Top Bar */}
      <header className="px-6 py-4 flex items-center justify-between max-w-4xl w-full mx-auto">
        <Link href="/" className="text-xs font-medium text-[#7D3B52] hover:underline">
          ← Back to Support Hub
        </Link>
        <div className="inline-flex rounded-full bg-[#F5ECEF] p-0.5 border border-[#EADCE0]">
          <button
            type="button"
            onClick={() => setLang("EN")}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${
              lang === "EN" ? "bg-white text-[#7D3B52] shadow-2xs" : "text-[#8C707A]"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang("AM")}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${
              lang === "AM" ? "bg-white text-[#7D3B52] shadow-2xs" : "text-[#8C707A]"
            }`}
          >
            አማ
          </button>
        </div>
      </header>

      {/* Minimalist Centered Card */}
      <main className="px-4 py-6 flex-1 flex items-center justify-center">
        <div className="max-w-lg w-full bg-white border border-[#EADCE0] rounded-3xl shadow-xs overflow-hidden">
          {/* Compact Blush Silk Header */}
          <div className="bg-[#F7EBF0] border-b border-[#EADCE0] px-6 py-6 text-center flex flex-col items-center">
            <EhitNetLogo className="w-11 h-11" showWordmark />

            {/* Mode Pill Toggle */}
            <div className="mt-4 inline-flex rounded-full bg-white/85 p-1 border border-[#E4C9D3]">
              <button
                type="button"
                onClick={() => {
                  setMode("LOGIN");
                  setError("");
                }}
                className={`px-4 py-1 rounded-full text-xs font-semibold transition ${
                  mode === "LOGIN" ? "bg-[#A85772] !text-white" : "text-[#6B535C]"
                }`}
              >
                {lang === "AM" ? "ይግቡ" : "Sign In"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("REGISTER");
                  setError("");
                }}
                className={`px-4 py-1 rounded-full text-xs font-semibold transition ${
                  mode === "REGISTER" ? "bg-[#A85772] !text-white" : "text-[#6B535C]"
                }`}
              >
                {lang === "AM" ? "መመዝገቢያ እና መታወቂያ" : "Register & Verify ID"}
              </button>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {/* Compact Segmented Role Toggle */}
            <div className="grid grid-cols-4 rounded-full bg-[#F5ECEF] p-1 border border-[#EADCE0]">
              {(Object.keys(ROLE_META) as DemoRole[]).map((r) => {
                const active = selectedRole === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setSelectedRole(r);
                      setError("");
                    }}
                    className={`py-1.5 px-2 rounded-full text-xs font-medium text-center truncate transition ${
                      active
                        ? "bg-white text-[#7D3B52] font-semibold shadow-2xs"
                        : "text-[#6B535C] hover:text-[#35262C]"
                    }`}
                  >
                    {lang === "AM" ? ROLE_META[r].amLabel : ROLE_META[r].label}
                  </button>
                );
              })}
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "REGISTER" && (
                <div>
                  <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={
                      selectedRole === "PSYCHIATRIST"
                        ? "Dr. Hana Bekele"
                        : "Selamawit Tadesse"
                    }
                    className="w-full rounded-xl border border-[#E4D3D8] bg-[#FDFBFC] px-3.5 py-2 text-sm focus:outline-none focus:border-[#A85772]"
                  />
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                    Campus Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={meta.demoEmail}
                    className="w-full rounded-xl border border-[#E4D3D8] bg-[#FDFBFC] px-3.5 py-2 text-sm focus:outline-none focus:border-[#A85772]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#E4D3D8] bg-[#FDFBFC] px-3.5 py-2 text-sm focus:outline-none focus:border-[#A85772]"
                  />
                </div>
              </div>

              {mode === "REGISTER" && (
                <>
                  {selectedRole === "STUDENT" && (
                    <div className="grid sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                          Student ID *
                        </label>
                        <input
                          type="text"
                          required
                          value={studentOrStaffId}
                          onChange={(e) => setStudentOrStaffId(e.target.value)}
                          placeholder="UGR/4821/16"
                          className="w-full rounded-xl border border-[#E4D3D8] bg-[#FDFBFC] px-3 py-2 text-sm focus:outline-none focus:border-[#A85772]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                          Department *
                        </label>
                        <select
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          className="w-full rounded-xl border border-[#E4D3D8] bg-[#FDFBFC] px-2.5 py-2 text-sm focus:outline-none focus:border-[#A85772]"
                        >
                          {DEPARTMENTS.map((dept) => (
                            <option key={dept} value={dept}>
                              {dept}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                          Year *
                        </label>
                        <select
                          value={yearOfStudy}
                          onChange={(e) => setYearOfStudy(e.target.value)}
                          className="w-full rounded-xl border border-[#E4D3D8] bg-[#FDFBFC] px-2.5 py-2 text-sm focus:outline-none focus:border-[#A85772]"
                        >
                          {YEARS_OF_STUDY.map((yr) => (
                            <option key={yr} value={yr}>
                              {yr}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {selectedRole === "PSYCHIATRIST" && (
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                          License / Staff ID *
                        </label>
                        <input
                          type="text"
                          required
                          value={studentOrStaffId}
                          onChange={(e) => setStudentOrStaffId(e.target.value)}
                          placeholder="MED-PSY-209"
                          className="w-full rounded-xl border border-[#E4D3D8] bg-[#FDFBFC] px-3.5 py-2 text-sm focus:outline-none focus:border-[#A85772]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                          Specialty *
                        </label>
                        <input
                          type="text"
                          required
                          value={specialtyOrTitle}
                          onChange={(e) => setSpecialtyOrTitle(e.target.value)}
                          placeholder="Trauma & Student Wellness"
                          className="w-full rounded-xl border border-[#E4D3D8] bg-[#FDFBFC] px-3.5 py-2 text-sm focus:outline-none focus:border-[#A85772]"
                        />
                      </div>
                    </div>
                  )}

                  {(selectedRole === "ACADEMIC_ADMIN" ||
                    selectedRole === "SAFEGUARDING_OFFICER") && (
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                          {meta.idLabel} *
                        </label>
                        <input
                          type="text"
                          required
                          value={studentOrStaffId}
                          onChange={(e) => setStudentOrStaffId(e.target.value)}
                          placeholder={meta.idPlaceholder}
                          className="w-full rounded-xl border border-[#E4D3D8] bg-[#FDFBFC] px-3.5 py-2 text-sm focus:outline-none focus:border-[#A85772]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                          Department / Office
                        </label>
                        <input
                          type="text"
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          placeholder="Faculty of Informatics"
                          className="w-full rounded-xl border border-[#E4D3D8] bg-[#FDFBFC] px-3.5 py-2 text-sm focus:outline-none focus:border-[#A85772]"
                        />
                      </div>
                    </div>
                  )}

                  {/* Compact School / Staff ID Card Upload */}
                  <label className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-[#DFC4CE] bg-[#FAF6F7] hover:bg-[#F7EBF0]/60 px-4 py-3 cursor-pointer transition">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#7D3B52] truncate">
                        {idCardFileName ||
                          (selectedRole === "STUDENT"
                            ? "Upload University Student ID Card *"
                            : "Upload Institutional Staff / License ID")}
                      </p>
                      <p className="text-[11px] text-[#8C707A]">
                        PNG, JPG, or PDF (max 5 MB)
                      </p>
                    </div>
                    {idCardPreview && idCardPreview.startsWith("data:image/") ? (
                      <img
                        src={idCardPreview}
                        alt="ID preview"
                        className="h-10 w-14 rounded-lg object-cover border border-[#EADCE0] shrink-0"
                      />
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-white border border-[#E4C9D3] text-[11px] font-medium text-[#7D3B52] shrink-0">
                        Choose File
                      </span>
                    )}
                  </label>
                </>
              )}

              <div className="pt-1 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={fillDemoAccount}
                  className="text-xs font-medium text-[#8F4760] hover:underline"
                >
                  Use {meta.label} demo →
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className={`px-5 py-2 rounded-full text-xs font-semibold transition ${
                    selectedRole === "SAFEGUARDING_OFFICER" || selectedRole === "PSYCHIATRIST"
                      ? "bg-[#6D4C57] hover:bg-[#593C46] !text-white"
                      : "bg-[#A85772] hover:bg-[#914660] !text-white"
                  } disabled:opacity-60`}
                >
                  {loading
                    ? "Verifying..."
                    : mode === "REGISTER"
                    ? "Verify & Continue"
                    : `Sign In as ${meta.label}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      <footer className="py-4 text-center text-[11px] text-[#8C707A]">
        EhitNet (እህትNet) • Campus ID verification protects student safety and privacy.
      </footer>
    </div>
  );
}
