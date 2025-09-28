
import { Copy, Zap } from "lucide-react";
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import sales from "@/lib/data/static/sales.json";
import type { Sale } from "@/lib/data";

export default function SalesHistoryPage() {
  const formatDate = (date: Sale['date']) => {
    if (!date || !date.seconds) return 'Tanggal tidak valid';
    const jsDate = new Date(date.seconds * 1000);
    return format(jsDate, "eeee, d MMMM yyyy, HH:mm", { locale: id });
  };

  const formatShortDate = (date: Sale['date']) => {
    if (!date || !date.seconds) return 'N/A';
    const jsDate = new Date(date.seconds * 1000);
    return format(jsDate, "d/M/yy", { locale: id });
  };
  
  const formatCurrency = (amount: number) => {
    return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
  };
  
  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
        case 'cash': return 'Tunai';
        case 'transfer': return 'Transfer Bank';
        case 'ewallet': return 'E-Wallet';
        default: return method;
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Riwayat Penjualan</CardTitle>
        <CardDescription>
          Lihat semua transaksi penjualan yang telah terjadi.
        </CardDescription>
      </CardHeader>
      <CardContent>
      <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="hidden md:table-cell">ID Penjualan</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Pelanggan</TableHead>
              <TableHead>Total</TableHead>
              <TableHead className="hidden sm:table-cell">Metode</TableHead>
              <TableHead className="hidden sm:table-cell">Item</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sales.length > 0 ? (
              (sales as Sale[]).map((sale) => (
                <TableRow key={sale.id}>
                    <TableCell className="font-mono hidden md:table-cell">{sale.id}</TableCell>
                    <TableCell className="font-medium">{formatShortDate(sale.date)}</TableCell>
                    <TableCell>{sale.customerName || "Umum"}</TableCell>
                    <TableCell>{formatCurrency(sale.total)}</TableCell>
                    <TableCell className="hidden sm:table-cell"><Badge variant="secondary">{getPaymentMethodLabel(sale.paymentMethod)}</Badge></TableCell>
                    <TableCell className="hidden sm:table-cell">{sale.items.length}</TableCell>
                </TableRow>
              ))
            ) : (
                <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                        Belum ada riwayat penjualan.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
