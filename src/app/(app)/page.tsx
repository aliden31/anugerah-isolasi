
"use client";

import * as React from "react";
import { DollarSign, Package, AlertCircle, ArrowUp } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { type Sale, type Product } from "@/lib/data";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, where, Timestamp } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getSalesByDateRange, getSalesByItem } from "@/lib/data-analysis";

const LOW_STOCK_THRESHOLD = 10;

export default function DashboardPage() {
    const [sales, setSales] = React.useState<Sale[]>([]);
    const [products, setProducts] = React.useState<Product[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        const today = new Date();
        const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        firstDayOfMonth.setHours(0, 0, 0, 0);
        const startOfMonth = Timestamp.fromDate(firstDayOfMonth);

        const salesQuery = query(collection(db, "sales"), where("date", ">=", startOfMonth));
        
        const salesUnsubscribe = onSnapshot(salesQuery, (snapshot) => {
            const salesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale));
            setSales(salesData);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching sales data: ", error);
            setIsLoading(false);
        });

        const productsUnsubscribe = onSnapshot(collection(db, "products"), (snapshot) => {
            const productsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
            setProducts(productsData);
        }, (error) => {
            console.error("Error fetching products data: ", error);
        });

        return () => {
            salesUnsubscribe();
            productsUnsubscribe();
        };

    }, []);

    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const salesToday = sales.filter(sale => {
        const saleDate = new Date(sale.date.seconds * 1000);
        return saleDate >= startOfToday;
    });
    
    const totalRevenueToday = salesToday.reduce((acc, sale) => acc + sale.total, 0);
    const lowStockProducts = products.filter(p => p.stock < LOW_STOCK_THRESHOLD).sort((a,b) => a.stock - b.stock);
    
    const weeklySalesData = getSalesByDateRange(sales, 7);
    const topProductsData = getSalesByItem(sales).sort((a,b) => b.total - a.total).slice(0, 7);


  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-2">
        {isLoading ? (
            <>
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
            </>
        ) : (
            <>
                <StatCard
                    title="Total Penjualan Hari Ini"
                    value={`Rp ${totalRevenueToday.toLocaleString("id-ID")}`}
                    icon={DollarSign}
                    description="Total pendapatan dari penjualan hari ini"
                />
                <StatCard
                    title="Stok Menipis"
                    value={lowStockProducts.length.toString()}
                    icon={AlertCircle}
                    description="Produk yang perlu di-restock"
                    className="text-destructive"
                />
            </>
        )}
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2">
         {isLoading ? (
            <>
                <Skeleton className="h-[430px]" />
                <Skeleton className="h-[430px]" />
            </>
         ) : (
            <>
                <SalesChart data={weeklySalesData} title="Grafik Penjualan Mingguan" />
                <SalesChart data={topProductsData} title="Produk Terlaris Bulan Ini (by Kuantitas)" />
            </>
         )}
      </div>
       <Card>
          <CardHeader>
              <CardTitle>Stok Segera Habis</CardTitle>
              <CardDescription>Produk-produk ini perlu segera diisi ulang.</CardDescription>
          </CardHeader>
          <CardContent>
              {isLoading ? <Skeleton className="h-[300px]" /> : (
                  <Table>
                      <TableHeader>
                          <TableRow>
                              <TableHead>Produk</TableHead>
                              <TableHead className="text-right">Sisa Stok</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {lowStockProducts.length > 0 ? lowStockProducts.slice(0, 5).map(product => (
                              <TableRow key={product.id}>
                                  <TableCell className="font-medium">{product.name}</TableCell>
                                  <TableCell className="text-right text-destructive font-bold">{product.stock}</TableCell>
                              </TableRow>
                          )) : (
                              <TableRow>
                                  <TableCell colSpan={2} className="text-center h-24">Semua stok aman.</TableCell>
                              </TableRow>
                          )}
                      </TableBody>
                  </Table>
              )}
          </CardContent>
      </Card>
    </div>
  );
}
