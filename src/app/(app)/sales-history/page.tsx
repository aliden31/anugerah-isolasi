
"use client";

import * as React from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  query,
  orderBy,
} from "firebase/firestore";
import { Copy, Zap } from "lucide-react";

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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import type { Sale } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

export default function SalesHistoryPage() {
  const [sales, setSales] = React.useState<Sale[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const { toast } = useToast();

  const fetchSales = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const q = query(collection(db, "sales"), orderBy("date", "desc"));
      const querySnapshot = await getDocs(q);
      const salesData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Sale[];
      setSales(salesData);
    } catch (error) {
      console.error("Error fetching sales history:", error);
      toast({
        title: "Error",
        description: "Gagal memuat riwayat penjualan.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    fetchSales();
  }, [fetchSales]);
  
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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
        title: "Disalin",
        description: "ID Penjualan disalin ke clipboard.",
    });
  }


  return (
    <Card>
      <CardHeader>
        <CardTitle>Riwayat Penjualan</CardTitle>
        <CardDescription>
          Lihat semua transaksi penjualan yang telah terjadi. Klik baris untuk detail.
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
            {isLoading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-16" /></TableCell>
                </TableRow>
              ))
            ) : sales.length > 0 ? (
              sales.map((sale) => (
                <Dialog key={sale.id}>
                    <DialogTrigger asChild>
                        <TableRow className="cursor-pointer">
                             <TableCell className="font-mono hidden md:table-cell">{sale.id}</TableCell>
                            <TableCell className="font-medium">{formatShortDate(sale.date)}</TableCell>
                            <TableCell>{sale.customerName || "Umum"}</TableCell>
                            <TableCell>{formatCurrency(sale.total)}</TableCell>
                            <TableCell className="hidden sm:table-cell"><Badge variant="secondary">{getPaymentMethodLabel(sale.paymentMethod)}</Badge></TableCell>
                            <TableCell className="hidden sm:table-cell">{sale.items.length}</TableCell>
                        </TableRow>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle>Detail Transaksi</DialogTitle>
                            <div className="flex items-center gap-2">
                                <DialogDescription className="truncate">
                                    ID: {sale.id}
                                </DialogDescription>
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(sale.id)}>
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </div>
                            <p className="text-sm text-muted-foreground">{formatDate(sale.date)}</p>
                             <p className="text-sm text-muted-foreground">Pelanggan: <strong>{sale.customerName || "Pelanggan Umum"}</strong></p>
                        </DialogHeader>
                        <div className="flex flex-col gap-2">
                           {sale.items.map((item, index) => (
                                <div key={index} className="flex justify-between items-center text-sm">
                                    <div>
                                        <p className="font-medium">{item.productName}</p>
                                        <p className="text-muted-foreground">{item.quantity} x {formatCurrency(item.sellingPrice)}</p>
                                        {item.originalPrice && (
                                            <div className="flex items-center gap-2">
                                                <Zap className="h-3 w-3 text-destructive" />
                                                <span className="text-xs text-destructive">Flash Sale</span>
                                            </div>
                                        )}
                                    </div>
                                    <p>{formatCurrency(item.quantity * item.sellingPrice)}</p>
                                </div>
                           ))}
                        </div>
                        <Separator />
                         <div className="flex flex-col gap-1">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span>{formatCurrency(sale.subtotal)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Diskon</span>
                                <span>-{formatCurrency(sale.discount)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">PPN</span>
                                <span>{formatCurrency(sale.tax)}</span>
                            </div>
                             <Separator className="my-1" />
                            <div className="flex justify-between font-bold text-base">
                                <span>Total</span>
                                <span>{formatCurrency(sale.total)}</span>
                            </div>
                         </div>

                    </DialogContent>
                </Dialog>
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

    