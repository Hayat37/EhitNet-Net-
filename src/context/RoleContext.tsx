"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type DemoRole = "STUDENT" | "PSYCHIATRIST" | "ACADEMIC_ADMIN" | "SAFEGUARDING_OFFICER";
export type Lang = "EN" | "AM";

export interface AuthUser {
  id?: number;
  full_name: string;
  email: string;
  role: DemoRole;
  department?: string | null;
  student_or_staff_id?: string | null;
  year_of_study?: string | null;
  specialty_or_title?: string | null;
  id_card_url?: string | null;
  is_verified?: boolean;
  verification_status?: string;
}

interface RoleContextType {
  role: DemoRole;
  setRole: (role: DemoRole) => void;
  lang: Lang;
  setLang: (lang: Lang) => void;
  userName: string;
  currentUser: AuthUser | null;
  loginUser: (user: AuthUser) => void;
  logoutUser: () => void;
}

const DEFAULT_USERS: Record<DemoRole, AuthUser> = {
  STUDENT: {
    full_name: "Selamawit Tadesse",
    email: "selamawit.t@campus.edu.et",
    role: "STUDENT",
    department: "Information Systems",
    student_or_staff_id: "UGR/4821/16",
    year_of_study: "Year 1",
    is_verified: true,
    verification_status: "VERIFIED",
  },
  PSYCHIATRIST: {
    full_name: "Dr. Hana Bekele",
    email: "hana.psych@campus.edu.et",
    role: "PSYCHIATRIST",
    department: "Student Counseling & Psychiatry",
    student_or_staff_id: "MED-PSY-209",
    specialty_or_title: "Clinical Psychiatrist",
    is_verified: true,
    verification_status: "VERIFIED",
  },
  ACADEMIC_ADMIN: {
    full_name: "Dr. Mekdes Alemu",
    email: "mekdes.admin@campus.edu.et",
    role: "ACADEMIC_ADMIN",
    department: "Academic Affairs",
    student_or_staff_id: "STF-ACA-104",
    is_verified: true,
    verification_status: "VERIFIED",
  },
  SAFEGUARDING_OFFICER: {
    full_name: "W/ro Tigist Girma",
    email: "tigist.safe@campus.edu.et",
    role: "SAFEGUARDING_OFFICER",
    department: "Safeguarding Directorate",
    student_or_staff_id: "STF-SAF-012",
    is_verified: true,
    verification_status: "VERIFIED",
  },
};

const RoleContext = createContext<RoleContextType>({
  role: "STUDENT",
  setRole: () => {},
  lang: "EN",
  setLang: () => {},
  userName: "Selamawit Tadesse (Year 1 • IS)",
  currentUser: DEFAULT_USERS.STUDENT,
  loginUser: () => {},
  logoutUser: () => {},
});

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<DemoRole>("STUDENT");
  const [lang, setLang] = useState<Lang>("EN");
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(DEFAULT_USERS.STUDENT);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ehitnet_user");
      if (saved) {
        const parsed: AuthUser = JSON.parse(saved);
        setCurrentUser(parsed);
        setRoleState(parsed.role);
      }
    } catch {}
  }, []);

  const setRole = (newRole: DemoRole) => {
    setRoleState(newRole);
    setCurrentUser((prev) =>
      prev && prev.role === newRole ? prev : DEFAULT_USERS[newRole]
    );
  };

  const loginUser = (user: AuthUser) => {
    setCurrentUser(user);
    setRoleState(user.role);
    try {
      localStorage.setItem("ehitnet_user", JSON.stringify(user));
    } catch {}
  };

  const logoutUser = () => {
    try {
      localStorage.removeItem("ehitnet_user");
    } catch {}
    setCurrentUser(DEFAULT_USERS.STUDENT);
    setRoleState("STUDENT");
  };

  const active = currentUser || DEFAULT_USERS[role];
  const subtitle =
    active.role === "STUDENT"
      ? [active.year_of_study, active.department].filter(Boolean).join(" • ") || "Student"
      : active.role === "PSYCHIATRIST"
      ? active.specialty_or_title || "Campus Psychiatrist"
      : active.department || active.role;

  const userName = `${active.full_name} (${subtitle})`;

  return (
    <RoleContext.Provider
      value={{ role, setRole, lang, setLang, userName, currentUser: active, loginUser, logoutUser }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export const useRole = () => useContext(RoleContext);
