
"use client";

import * as React from "react";
import Link from "next/link";
import {
  PanelLeft,
  Settings,
  LogOut,
} from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { signOut } from "@/lib/firebase";
import type { AppUser } from "@/lib/data";
import { SidebarNav } from "./sidebar-nav";


const avatar = PlaceHolderImages.find((img) => img.id === "user-avatar");

export function Header({ userRole }: { userRole?: AppUser['role'] }) {

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="shrink-0 md:hidden"
          >
            <PanelLeft className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="flex flex-col p-0">
           <SheetHeader className="p-4">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          </SheetHeader>
          <SidebarNav userRole={userRole} />
        </SheetContent>
      </Sheet>

      <div className="w-full flex-1">
        {/* Breadcrumb can go here if needed, or other header items */}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="secondary"
            size="icon"
            className="rounded-full"
          >
            {avatar && (
              <Image
                src={avatar.imageUrl}
                width={40}
                height={40}
                alt={avatar.description}
                data-ai-hint={avatar.imageHint}
                className="overflow-hidden rounded-full"
              />
            )}
            <span className="sr-only">Toggle user menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {userRole === 'Admin' && (
            <DropdownMenuItem asChild>
                <Link href="/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem>Support</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => signOut()}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
