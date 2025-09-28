
"use client";

import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { Header } from "@/components/layout/header";
import { AuthProvider, useAuth } from "@/components/auth-provider";
import type { AppUser } from "@/lib/data";

function AppContent({ children }: { children: React.ReactNode }) {
    const { appUser } = useAuth();

    // Render nothing if appUser is not yet available, AuthProvider will handle loading/redirects
    if (!appUser) {
        return null;
    }

    return (
       <>
        <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
          <TooltipProvider>
            <SidebarNav userRole={appUser?.role} />
          </TooltipProvider>
        </aside>
        <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
          <Header userRole={appUser?.role} />
          <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
              {children}
          </main>
        </div>
       </>
    )
}

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthProvider>
      <div className="flex min-h-screen w-full flex-col bg-muted/40">
        <AppContent>{children}</AppContent>
      </div>
    </AuthProvider>
  );
}
