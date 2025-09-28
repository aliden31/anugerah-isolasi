
"use client";

import { AuthProvider, useAuth } from "@/components/auth-provider";
import { Header } from "@/components/layout/header";
import { SidebarNav } from "@/components/layout/sidebar-nav";

function AppContent({ children }: { children: React.ReactNode }) {
    const { appUser } = useAuth();

    if (!appUser) {
        return null;
    }
    
    // This component now only wraps the main content area
    return (
        <main className="flex-1 gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          {children}
        </main>
    );
}

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthProvider>
      <div className="flex min-h-screen w-full flex-col bg-muted/40">
        <SidebarNavWrapper />
        <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-60">
          <HeaderWrapper />
          <AppContent>{children}</AppContent>
        </div>
      </div>
    </AuthProvider>
  );
}


// Wrapper components to safely use the useAuth hook

function SidebarNavWrapper() {
    const { appUser } = useAuth();
    if (!appUser) return null;
    return (
        <aside className="fixed inset-y-0 left-0 z-10 hidden w-60 flex-col border-r bg-background sm:flex">
            <SidebarNav userRole={appUser.role} />
        </aside>
    );
}

function HeaderWrapper() {
    const { appUser } = useAuth();
    if (!appUser) return null;
    return <Header userRole={appUser.role} />;
}
