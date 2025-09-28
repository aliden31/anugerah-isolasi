
"use client";

import { AuthProvider, useAuth } from "@/components/auth-provider";
import { Header } from "@/components/layout/header";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import type { AppUser } from "@/lib/data";

function AppContent({ children }: { children: React.ReactNode }) {
    const { appUser } = useAuth();

    // AuthProvider handles the main loading state. 
    // We can return null here and wait for appUser to be resolved.
    if (!appUser) {
        return null;
    }

    return (
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <aside className="hidden border-r bg-muted/40 md:block">
          <div className="flex h-full max-h-screen flex-col gap-2">
            <div className="flex-1">
              <SidebarNav userRole={appUser.role} className="p-4" />
            </div>
          </div>
        </aside>
        <div className="flex flex-col">
          <Header userRole={appUser.role} />
          <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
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
