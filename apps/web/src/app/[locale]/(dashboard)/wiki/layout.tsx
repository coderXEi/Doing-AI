"use client";
import { useEffect } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { Aside } from "@/components/layout/aside";


export default function WikiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!localStorage.getItem("token")) {
      window.location.href = `/login?redirect=${window.location.pathname}`;
    }
  }, []);
  return (
      <SidebarProvider className="bg-white">
        <Aside />
        {children}
      </SidebarProvider>
  );
}
