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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"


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

export function SidebarNav({ userRole, className }: { userRole?: AppUser['role'], className?: string }) {
  const pathname = usePathname();
  const navItems = allNavItems.filter(item => userRole && item.roles.includes(userRole));
  
  const parentPath = `/${pathname.split('/')[1]}`;

  return (
    <nav className={cn("grid items-start gap-2 text-sm font-medium", className)}>
       <Link
        href="#"
        className="group flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-4 text-lg font-semibold text-primary-foreground md:h-8 md:text-base mb-4"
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
      
      <Accordion type="single" collapsible defaultValue={parentPath} className="w-full">
         {navItems.map((item) => (
          item.subItems ? (
              <AccordionItem value={item.href} key={item.href} className="border-none">
                <AccordionTrigger className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:no-underline",
                  pathname.startsWith(item.href) && "text-primary"
                )}>
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </AccordionTrigger>
                <AccordionContent className="pl-8">
                  {item.subItems.map(subItem => (
                    <Link
                      key={subItem.href}
                      href={subItem.href}
                      className={cn(
                        "mt-1 flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                        pathname === subItem.href && "text-primary bg-muted"
                      )}
                    >
                      {subItem.label}
                    </Link>
                  ))}
                </AccordionContent>
              </AccordionItem>
          ) : (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                pathname === item.href && "text-primary bg-muted"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        ))}
      </Accordion>

      {userRole === 'Admin' && (
        <div className="mt-auto">
             <Link
              href="/settings"
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                 pathname === "/settings" && "text-primary bg-muted"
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
