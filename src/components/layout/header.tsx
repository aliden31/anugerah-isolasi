
"use client";

import * as React from "react";
import Link from "next/link";
import {
  PanelLeft,
  Search,
  Package,
  ShoppingCart,
  LayoutDashboard,
  Settings,
  CreditCard,
  Undo2,
  Zap,
  Users,
  ShoppingBasket,
  History,
  LogOut,
  Book,
  Truck,
  Wallet,
  FileText
} from "lucide-react";
import Image from "next/image";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { usePathname } from "next/navigation";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { signOut } from "@/lib/firebase";
import type { AppUser } from "@/lib/data";
import { SidebarNav } from "./sidebar-nav";


const allNavItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard, roles: ["Admin", "Akuntan", "Kasir"] },
    { href: "/sales", label: "Penjualan", icon: ShoppingCart, roles: ["Admin", "Kasir"] },
    { href: "/sales-history", label: "Riwayat Penjualan", icon: History, roles: ["Admin", "Akuntan"] },
    { href: "/products", label: "Produk", icon: Package, roles: ["Admin", "Akuntan"] },
    { href: "/customers", label: "Pelanggan", icon: Users, roles: ["Admin", "Kasir"] },
    { href: "/suppliers", label: "Supplier", icon: Truck, roles: ["Admin", "Akuntan"] },
    { href: "/purchases", label: "Pembelian", icon: ShoppingBasket, roles: ["Admin", "Akuntan"] },
    { href: "/cash-bank", label: "Kas & Bank", icon: Wallet, roles: ["Admin", "Akuntan"] },
    { href: "/chart-of-accounts", label: "Bagan Akun", icon: Book, roles: ["Admin", "Akuntan"] },
    { 
        href: "/reports", 
        label: "Laporan", 
        icon: FileText, 
        roles: ["Admin", "Akuntan"],
        subItems: [
            { href: "/reports/profit-loss", label: "Laba Rugi", roles: ["Admin", "Akuntan"] },
            { href: "/reports/stock", label: "Stok", roles: ["Admin", "Akuntan"] },
        ]
    },
    { href: "/returns", label: "Retur", icon: Undo2, roles: ["Admin", "Kasir"] },
    { href: "/flash-sales", label: "Flash Sale", icon: Zap, roles: ["Admin"] },
];

const avatar = PlaceHolderImages.find((img) => img.id === "user-avatar");

export function Header({ userRole }: { userRole?: AppUser['role'] }) {
  const pathname = usePathname();

  const findCurrentNav = (items: typeof allNavItems, path: string): {label: string, path: string} | null => {
    for (const item of items) {
        if (path === item.href) {
            return { label: item.label, path: item.href };
        }
        if (item.subItems) {
            const subItemMatch = findCurrentNav(item.subItems as any, path);
            if (subItemMatch) {
                return { label: subItemMatch.label, path: item.href };
            }
        }
    }
    // Fallback for nested routes
    for (const item of items) {
       if (path.startsWith(item.href) && item.href !== '/') {
           return { label: item.label, path: item.href };
       }
    }
    return null;
  }
  

  const getBreadcrumbs = () => {
    const pathParts = pathname.split('/').filter(p => p);
    let cumulativePath = '';
    const crumbs = pathParts.map((part, index) => {
        cumulativePath += `/${part}`;
        const navItem = findCurrentNav(allNavItems, cumulativePath);
        
        let label = navItem?.label;
        if (!label) {
            // Capitalize if no specific label found
            label = part.charAt(0).toUpperCase() + part.slice(1);
        }

        const isLast = index === pathParts.length - 1;
        return { href: cumulativePath, label, isLast };
    });
    
    // Add Home breadcrumb
    if (pathname !== '/') {
        crumbs.unshift({ href: '/', label: 'Home', isLast: false });
    } else {
        return [<BreadcrumbItem key="home"><BreadcrumbPage>Home</BreadcrumbPage></BreadcrumbItem>];
    }
    
    return crumbs.map((crumb, index) => (
        <React.Fragment key={crumb.href}>
            <BreadcrumbItem>
                {crumb.isLast ? (
                    <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                ) : (
                    <BreadcrumbLink asChild>
                        <Link href={crumb.href}>{crumb.label}</Link>
                    </BreadcrumbLink>
                )}
            </BreadcrumbItem>
            {!crumb.isLast && <BreadcrumbSeparator />}
        </React.Fragment>
    ));
  }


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
