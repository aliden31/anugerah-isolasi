
"use client";

import { AuthProvider, useAuth } from "@/components/auth-provider";
import { Header } from "@/components/layout/header";
import { SidebarNav } from "@/components/layout/sidebar-nav";

function AppContent({ children }: { children: React.ReactNode }) {
    const { appUser } = useAuth();

    if (!appUser) {
        return null;
    }

    return (
      <div className="flex min-h-screen w-full flex-col bg-muted/40">
        <aside className="fixed inset-y-0 left-0 z-10 hidden w-60 flex-col border-r bg-background sm:flex">
            <SidebarNav userRole={appUser.role} className="p-4" />
        </aside>
        <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-64">
            <Header userRole={appUser.role} />
            <main className="flex-1 gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
              {children}
            </main>
        </div>
       </div>
    )
}

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthProvider>
        <AppContent>{children}</AppContent>
    </AuthProvider>
  );
}
