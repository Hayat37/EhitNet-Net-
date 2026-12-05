"use client";

import React, { createContext, useContext, useState } from "react";

export type DemoRole = "STUDENT" | "ACADEMIC_ADMIN" | "SAFEGUARDING_OFFICER";
export type Lang = "EN" | "AM";

interface RoleContextType {
  role: DemoRole;
  setRole: (role: DemoRole) => void;
  lang: Lang;
  setLang: (lang: Lang) => void;
  userName: string;
}

const RoleContext = createContext<RoleContextType>({
  role: "STUDENT",
  setRole: () => {},
  lang: "EN",
  setLang: () => {},
  userName: "Selamawit Tadesse",
});

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<DemoRole>("STUDENT");
  const [lang, setLang] = useState<Lang>("EN");

  const userName =
    role === "STUDENT"
      ? "Selamawit Tadesse (Year 1 • IS)"
      : role === "ACADEMIC_ADMIN"
      ? "Dr. Mekdes Alemu (Academic Affairs)"
      : "W/ro Tigist Girma (Safeguarding Officer)";

  return (
    <RoleContext.Provider value={{ role, setRole, lang, setLang, userName }}>
      {children}
    </RoleContext.Provider>
  );
}

export const useRole = () => useContext(RoleContext);
