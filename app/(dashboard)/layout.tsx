import React from "react";
import { Navbar } from "@/components/shared/Navbar";
import { Sidebar } from "@/components/shared/Sidebar";
import { Footer } from "@/components/shared/Footer";
import { AuthGuard } from "@/components/shared/AuthGuard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F2F7FF] overflow-x-hidden">
      <Navbar />
      <AuthGuard>
        <div className="flex-1 flex max-w-[1440px] w-full mx-auto min-w-0">
          <Sidebar />
          <main className="flex-1 min-w-0 p-4 md:p-6 overflow-x-hidden">
            {children}
          </main>
        </div>
      </AuthGuard>
      <Footer />
    </div>
  );
}
