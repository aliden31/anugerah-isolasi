
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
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
  Book,
  Truck,
  Wallet,
  FileText
} from "lucide-react";

import { cn } from "@/lib/utils";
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

export function SidebarNav({ userRole }: { userRole?: AppUser['role'] }) {
  const pathname = usePathname();
  const navItems = allNavItems.filter(item => userRole && item.roles.includes(userRole));

  return (
    <nav className="flex flex-col items-start gap-2 px-2 sm:py-5 w-full">
      <Link
        href="#"
        className="group flex h-9 shrink-0 items-center justify-start gap-2 rounded-full px-2 bg-primary text-lg font-semibold text-primary-foreground md:h-8 md:text-base w-full"
      >
        <div className="h-9 w-9 md:h-8 md:w-8 flex items-center justify-center">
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
        </div>
        <span className="font-semibold text-sm">Anugerah Isolasi</span>
      </Link>
      <div className="flex flex-col gap-1 w-full">
      {navItems.map((item) => (
         item.subItems ? (
             <div key={item.href} className="w-full">
                 <div
                    className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all",
                        (pathname.startsWith(item.href)) && "text-primary"
                    )}
                    >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                </div>
                <div className="flex flex-col gap-1 w-full pl-7">
                    {item.subItems.map(subItem => (
                         <Link
                            key={subItem.href}
                            href={subItem.href}
                             className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary text-sm",
                                (pathname === subItem.href) && "bg-muted text-primary"
                            )}
                         >
                         {subItem.label}
                        </Link>
                    ))}
                </div>
             </div>
         ) : (
            <Link
                key={item.href}
                href={item.href}
                className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                    (pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href) && !allNavItems.some(nav => nav.href !== item.href && pathname.startsWith(nav.href) && nav.href.length > item.href.length ))) && "bg-muted text-primary"
                )}
                >
                <item.icon className="h-4 w-4" />
                {item.label}
            </Link>
         )
      ))}
      </div>
      {userRole === 'Admin' && (
        <div className="mt-auto flex flex-col gap-1 w-full">
             <Link
              href="/settings"
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                 pathname === "/settings" && "bg-muted text-primary"
              )}
            >
              <Settings className="h-4 w-4" />
              Pengaturan
            </Link>
        </div>
      )}
    </nav>
  );
}
