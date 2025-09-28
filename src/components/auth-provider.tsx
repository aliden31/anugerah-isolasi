
"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import type { AppUser } from "@/lib/data";

// Mock user for static version
const mockAppUser: AppUser = {
  uid: "static-user-id",
  name: "Admin Statis",
  email: "admin@example.com",
  role: "Admin",
};

interface AuthContextType {
  user: object | null;
  appUser: AppUser | null;
  isLoading: boolean;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isLoading, setIsLoading] = React.useState(true);

  // In static mode, we simulate a logged-in user after a brief delay.
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500); // Simulate loading time
    return () => clearTimeout(timer);
  }, []);

  // Show a full-page loader while "verifying auth"
  if (isLoading) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-muted/40">
         <aside className="fixed inset-y-0 left-0 z-10 hidden w-60 flex-col border-r bg-background sm:flex p-2">
            <div className="flex flex-col items-start gap-2 px-2 sm:py-3 w-full">
                <Skeleton className="h-9 w-full rounded-full" />
                 <div className="flex flex-col gap-1 w-full mt-4">
                    {Array.from({length: 8}).map((_, i) => (
                        <Skeleton key={i} className="h-9 w-full rounded-lg" />
                    ))}
                 </div>
            </div>
         </aside>
          <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-60">
            <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
                <Skeleton className="h-5 w-32" />
                <div className="relative ml-auto flex-1 md:grow-0">
                    <Skeleton className="h-8 w-[336px] rounded-lg" />
                </div>
                 <Skeleton className="h-10 w-10 rounded-full" />
            </header>
            <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
                <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-2">
                    <Skeleton className="h-28" />
                    <Skeleton className="h-28" />
                </div>
                <div className="grid gap-4 md:gap-8 lg:grid-cols-2">
                    <Skeleton className="h-[430px]" />
                    <Skeleton className="h-[430px]" />
                </div>
                 <Skeleton className="h-64 w-full" />
            </main>
          </div>
        </div>
    );
  }

  // Public pages are rendered without auth context
  if (pathname === '/login' || pathname === '/register') {
      return <>{children}</>;
  }

  const value = { user: mockAppUser, appUser: mockAppUser, isLoading: false };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
    const context = React.useContext(AuthContext);
    if (context === undefined) {
        // This can happen on public pages, return a mock context
        return { user: null, appUser: null, isLoading: true };
    }
    return context;
}
