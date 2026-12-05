"use client";

import React, { createContext, useContext, useState } from "react";

export type DemoRole = "STUDENT" | "ACADEMIC_ADMIN" | "SAFEGUARDING_OFFICER";

interface RoleContextType {
  role: DemoRole;
  setRole: (role: DemoRole) => void;
  userName: string;
}

const RoleContext = createContext<RoleContextType>({
  role: "STUDENT",
  setRole: () => {},
  userName: "Selamawit Tadesse",
});

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<DemoRole>("STUDENT");

  const userName =
    role === "STUDENT"
      ? "Selamawit Tadesse (Year 1 • IS)"
      : role === "ACADEMIC_ADMIN"
      ? "Dr. Mekdes Alemu (Academic Affairs)"
      : "W/ro Tigist Girma (Safeguarding Officer)";

  return (
    <RoleContext.Provider value={{ role, setRole, userName }}>
      {children}
    </RoleContext.Provider>
  );
}

export const useRole = () => useContext(RoleContext);
