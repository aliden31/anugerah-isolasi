
"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import type { AppUser } from "@/lib/data";

interface AuthContextType {
  user: User | null;
  appUser: AppUser | null;
  isLoading: boolean;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = React.useState<User | null>(null);
  const [appUser, setAppUser] = React.useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setIsLoading(true);
      if (user) {
        setUser(user);
        try {
          // TEMPORARY: Hardcode admin role for specific user
          if (user.email === 'aaa@gmail.com') {
            const adminUser: AppUser = {
              uid: user.uid,
              name: user.displayName || 'Admin',
              email: user.email,
              role: 'Admin',
            };
            setAppUser(adminUser);
            setIsLoading(false);
            return;
          }

          const userDocRef = doc(db, "users", user.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            setAppUser(userDoc.data() as AppUser);
          } else {
            // User exists in Auth, but not in Firestore. Create the document.
            console.warn("User document not found in Firestore for UID:", user.uid, "Creating it now.");
            const newUser: AppUser = {
              uid: user.uid,
              name: user.displayName || "Pengguna Baru",
              email: user.email || "",
              role: "Kasir", // Default role
            };
            await setDoc(userDocRef, newUser);
            setAppUser(newUser);
          }
        } catch (error) {
            console.error("Error fetching or creating user data:", error);
            setAppUser(null);
        } finally {
            setIsLoading(false);
        }
      } else {
        setUser(null);
        setAppUser(null);
        if (pathname !== '/login' && pathname !== '/register') {
            router.replace("/login");
        }
        setIsLoading(false);
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [router, pathname]);

  // Show loading skeleton while verifying auth state, but not on public login/register pages
  if (isLoading && pathname !== '/login' && pathname !== '/register') {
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

  // If we are not loading, and there's no user, and we're not on a public route,
  // we render nothing, because the useEffect has already initiated a redirect.
  if (!isLoading && !user && pathname !== '/login' && pathname !== '/register') {
    return null;
  }
  
  // If we are on an authenticated route but don't have the appUser object yet
  // (e.g., Firestore fetch is happening or failed), we can keep showing loading or null.
  if (!isLoading && user && !appUser && pathname !== '/login' && pathname !== '/register') {
      // This state can be brief. Showing a loader is better than a blank screen.
      // Duplicating the loader here handles the flicker between `isLoading` and `appUser` being ready.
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
