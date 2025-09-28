"use client";

import * as React from "react";
import { DollarSign, Package, CreditCard, ShoppingCart } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { getSalesByItem, type Sale, type Product } from "@/lib/data";
import { db } from "@/lib/firebase";
import { collection, getDocs, onSnapshot } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";


export default function DashboardPage() {
    const [sales, setSales] = React.useState<Sale[]>([]);
    const [products, setProducts] = React.useState<Product[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchInitialData = async () => {
            setIsLoading(true);
            try {
                const [salesSnapshot, productsSnapshot] = await Promise.all([
                    getDocs(collection(db, "sales")),
                    getDocs(collection(db, "products"))
                ]);

                const salesData = salesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale));
                setSales(salesData);

                const productsData = productsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
                setProducts(productsData);

            } catch (error) {
                console.error("Error fetching initial data: ", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchInitialData();
        
        const salesUnsubscribe = onSnapshot(collection(db, "sales"), (snapshot) => {
            const salesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale));
            setSales(salesData);
        });

        const productsUnsubscribe = onSnapshot(collection(db, "products"), (snapshot) => {
            const productsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
            setProducts(productsData);
        });


        return () => {
            salesUnsubscribe();
            productsUnsubscribe();
        };

    }, []);

    const totalRevenue = sales.reduce((acc, sale) => acc + sale.total, 0);
    const totalItemsSold = sales.reduce((acc, sale) => acc + sale.items.reduce((itemAcc, item) => itemAcc + item.quantity, 0), 0);
    const salesData = getSalesByItem(sales);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        {isLoading ? (
            <>
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
            </>
        ) : (
            <>
                <StatCard
                    title="Total Pendapatan"
                    value={`Rp ${totalRevenue.toLocaleString("id-ID")}`}
                    icon={DollarSign}
                    description="Total pendapatan dari semua penjualan"
                />
                <StatCard
                    title="Total Penjualan"
                    value={`+${totalItemsSold.toLocaleString("id-ID")}`}
                    icon={ShoppingCart}
                    description="Jumlah item terjual"
                />
                <StatCard
                    title="Jumlah Produk"
                    value={products.length.toString()}
                    icon={Package}
                    description="Total jenis produk yang tersedia"
                />
                <StatCard
                    title="Sesi Aktif"
                    value="+573"
                    icon={CreditCard}
                    description="+201 sejak jam terakhir"
                />
            </>
        )}
      </div>
      <div>
        {isLoading ? <Skeleton className="h-[430px]" /> : <SalesChart data={salesData} />}
      </div>
    </div>
  );
}
