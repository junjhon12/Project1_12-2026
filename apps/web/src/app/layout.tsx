import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppHeader } from "@/features/auth/AppHeader";
import { AuthProvider } from "@/features/auth/AuthContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "WebNovel Tracker",
  description: "Granular web novel discovery and cross-site reading tracker",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <AuthProvider>
          <AppHeader />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}