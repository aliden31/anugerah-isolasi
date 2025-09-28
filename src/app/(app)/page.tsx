import { DollarSign, Package, CreditCard, ShoppingCart } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { getSalesByItem, mockProducts, mockSales } from "@/lib/data";

export default function DashboardPage() {
    const totalRevenue = mockSales.reduce((acc, sale) => acc + sale.totalPrice, 0);
    const totalSales = mockSales.reduce((acc, sale) => acc + sale.quantity, 0);
    const salesData = getSalesByItem();

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <StatCard
          title="Total Pendapatan"
          value={`Rp ${totalRevenue.toLocaleString("id-ID")}`}
          icon={DollarSign}
          description="Total pendapatan dari semua penjualan"
        />
        <StatCard
          title="Total Penjualan"
          value={`+${totalSales.toLocaleString("id-ID")}`}
          icon={ShoppingCart}
          description="Jumlah item terjual"
        />
        <StatCard
          title="Jumlah Produk"
          value={mockProducts.length.toString()}
          icon={Package}
          description="Total jenis produk yang tersedia"
        />
        <StatCard
          title="Sesi Aktif"
          value="+573"
          icon={CreditCard}
          description="+201 sejak jam terakhir"
        />
      </div>
      <div>
        <SalesChart data={salesData} />
      </div>
    </div>
  );
}
