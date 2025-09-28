"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import type { User as AppUser } from "@/lib/data";

interface AuthContextType {
  user: User | null;
  appUser: AppUser | null;
  isLoading: boolean;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = React.useState<User | null>(null);
  const [appUser, setAppUser] = React.useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/login");
        setUser(null);
        setAppUser(null);
        setIsLoading(false);
      } else {
        setUser(user);
        try {
          const userDocRef = doc(db, "users", user.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            setAppUser(userDoc.data() as AppUser);
          } else {
             // Handle case where user exists in Auth but not in Firestore
             setAppUser(null);
          }
        } catch (error) {
            console.error("Error fetching user role:", error);
            setAppUser(null);
        } finally {
            setIsLoading(false);
        }
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [router]);

  if (isLoading || (auth.currentUser && !appUser)) { // Also wait for appUser to be loaded
    return (
        <div className="flex min-h-screen w-full flex-col bg-muted/40">
         <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
            <div className="flex flex-col items-center gap-4 px-2 sm:py-5">
                <Skeleton className="h-9 w-9 rounded-full" />
                <Skeleton className="h-8 w-8 rounded-lg" />
                <Skeleton className="h-8 w-8 rounded-lg" />
                <Skeleton className="h-8 w-8 rounded-lg" />
            </div>
         </aside>
          <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
            <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
                <Skeleton className="h-8 w-24" />
                <div className="relative ml-auto flex-1 md:grow-0">
                    <Skeleton className="h-8 w-full rounded-lg" />
                </div>
                 <Skeleton className="h-10 w-10 rounded-full" />
            </header>
            <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
                <Skeleton className="h-64 w-full" />
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    <Skeleton className="h-[430px] lg:col-span-4" />
                    <Skeleton className="h-[430px] lg:col-span-3" />
                </div>
            </main>
          </div>
        </div>
    );
  }

  const value = { user, appUser, isLoading };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
    const context = React.useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
