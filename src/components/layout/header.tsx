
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

const allNavItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard, roles: ["Admin", "Akuntan", "Kasir"] },
    { href: "/sales", label: "Penjualan", icon: ShoppingCart, roles: ["Admin", "Kasir"] },
    { href: "/sales-history", label: "Riwayat Penjualan", icon: History, roles: ["Admin", "Akuntan"] },
    { href: "/products", label: "Produk", icon: Package, roles: ["Admin", "Akuntan"] },
    { href: "/customers", label: "Pelanggan", icon: Users, roles: ["Admin", "Kasir"] },
    { href: "/suppliers", label: "Supplier", icon: Truck, roles: ["Admin", "Akuntan"] },
    { href: "/purchases", label: "Pembelian", icon: ShoppingBasket, roles: ["Admin", "Akuntan"] },
    { href: "/expenses", label: "Pengeluaran", icon: CreditCard, roles: ["Admin", "Akuntan"] },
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
  
  const navItems = allNavItems.filter(item => userRole && item.roles.includes(userRole));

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
  
  const currentNavItem = findCurrentNav(navItems, pathname);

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
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button size="icon" variant="outline" className="sm:hidden">
            <PanelLeft className="h-5 w-5" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="sm:max-w-xs">
          <SheetHeader className="hidden">
            <SheetTitle>Navigation Menu</SheetTitle>
          </SheetHeader>
          <nav className="grid gap-6 text-lg font-medium">
            <Link
              href="#"
              className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
            >
               <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 transition-all group-hover:scale-110"
              >
                <path d="M2.5 4.81v14.38" />
                <path d="M21.5 4.81v14.38" />
                <path d="M12 2.5v19" />
                <path d="M4.81 21.5h14.38" />
                <path d="M4.81 2.5h14.38" />
              </svg>
              <span className="sr-only">Anugerah Isolasi Mandiri</span>
            </Link>
            {navItems.map(item => (
                item.subItems ? (
                    <div key={item.href}>
                         <span className="flex items-center gap-4 px-2.5 text-muted-foreground">
                             <item.icon className="h-5 w-5" />
                            {item.label}
                         </span>
                         <div className="grid gap-2 pl-12 mt-2">
                         {item.subItems.filter(sub => userRole && sub.roles.includes(userRole)).map(subItem => (
                            <Link key={subItem.href} href={subItem.href} className={`text-base ${pathname === subItem.href ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
                                {subItem.label}
                            </Link>
                         ))}
                         </div>
                    </div>
                ) : (
                 <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-4 px-2.5 ${pathname === item.href ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                </Link>
                )
            ))}
             {userRole === 'Admin' && (
                <Link
                    href="/settings"
                    className={`flex items-center gap-4 px-2.5 ${pathname === "/settings" ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                    <Settings className="h-5 w-5" />
                    Pengaturan
                </Link>
             )}
          </nav>
        </SheetContent>
      </Sheet>
      <Breadcrumb className="hidden md:flex">
        <BreadcrumbList>
          {getBreadcrumbs()}
        </BreadcrumbList>
      </Breadcrumb>
      <div className="relative ml-auto flex-1 md:grow-0">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search..."
          className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[336px]"
        />
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="overflow-hidden rounded-full"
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
