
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
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { AppUser } from "@/lib/data";

const allNavItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, roles: ["Admin", "Akuntan", "Kasir"] },
  { href: "/products", label: "Produk", icon: Package, roles: ["Admin", "Akuntan"] },
  { href: "/sales", label: "Penjualan", icon: ShoppingCart, roles: ["Admin", "Kasir"] },
  { href: "/sales-history", label: "Riwayat Penjualan", icon: History, roles: ["Admin", "Akuntan"] },
  { href: "/purchases", label: "Pembelian", icon: ShoppingBasket, roles: ["Admin", "Akuntan"] },
  { href: "/returns", label: "Retur", icon: Undo2, roles: ["Admin", "Kasir"] },
  { href: "/expenses", label: "Pengeluaran", icon: CreditCard, roles: ["Admin", "Akuntan"] },
  { href: "/customers", label: "Pelanggan", icon: Users, roles: ["Admin", "Kasir"] },
  { href: "/flash-sales", label: "Flash Sale", icon: Zap, roles: ["Admin"] },
];

export function SidebarNav({ userRole }: { userRole?: AppUser['role'] }) {
  const pathname = usePathname();
  const navItems = allNavItems.filter(item => userRole && item.roles.includes(userRole));

  return (
    <nav className="flex flex-col items-center gap-4 px-2 sm:py-5">
      <Link
        href="#"
        className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:h-8 md:w-8 md:text-base"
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

        <span className="sr-only">Anugerah Isolasi</span>
      </Link>
      {navItems.map((item) => (
        <Tooltip key={item.href}>
          <TooltipTrigger asChild>
            <Link
              href={item.href}
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8",
                (pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))) && "bg-accent text-accent-foreground"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="sr-only">{item.label}</span>
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">{item.label}</TooltipContent>
        </Tooltip>
      ))}
      {userRole === 'Admin' && (
       <Tooltip>
          <TooltipTrigger asChild>
            <Link
              href="/settings"
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8",
                 pathname === "/settings" && "bg-accent text-accent-foreground"
              )}
            >
              <Settings className="h-5 w-5" />
              <span className="sr-only">Pengaturan</span>
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">Pengaturan</TooltipContent>
        </Tooltip>
      )}
    </nav>
  );
}
