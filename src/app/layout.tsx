import type { Metadata } from "next";
import "./globals.css";
import { RoleProvider } from "@/context/RoleContext";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  icons: { icon: "/images/branding/ehitnet-favicon.png", apple: "/images/branding/ehitnet-app-logo.png" },
  title: "EhitNet (እህትNet) — Academic Protection & Safeguarding",
  description: "University student protection, academic review, and confidential safeguarding platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <RoleProvider>
          <AppShell>{children}</AppShell>
        </RoleProvider>
      </body>
    </html>
  );
}
