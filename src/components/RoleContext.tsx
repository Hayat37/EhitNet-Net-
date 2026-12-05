"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type AppRole =
  | "STUDENT"
  | "ACADEMIC_ADMIN"
  | "SAFEGUARDING_OFFICER"
  | "PSYCHOLOGICAL_SUPPORT";

type RoleContextType = {
  role: AppRole;
  setRole: (role: AppRole) => void;
};

const RoleContext = createContext<RoleContextType | undefined>(undefined);

const validRoles: AppRole[] = [
  "STUDENT",
  "ACADEMIC_ADMIN",
  "SAFEGUARDING_OFFICER",
  "PSYCHOLOGICAL_SUPPORT",
];

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<AppRole>("STUDENT");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const savedRole = localStorage.getItem("ehitnet-demo-role");

    if (savedRole && validRoles.includes(savedRole as AppRole)) {
      setRole(savedRole as AppRole);
    }

    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      localStorage.setItem("ehitnet-demo-role", role);
    }
  }, [role, ready]);

  return (
    <RoleContext.Provider value={{ role, setRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);

  if (!context) {
    throw new Error("useRole must be used inside RoleProvider");
  }

  return context;
}
