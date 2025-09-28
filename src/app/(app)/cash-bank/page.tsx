
"use client";

import * as React from "react";
import { PlusCircle, MoreHorizontal, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  where,
  orderBy,
} from "firebase/firestore";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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

import { useToast } from "@/hooks/use-toast";
import type { ChartOfAccount } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";


export default function CashBankPage() {
  const [accounts, setAccounts] = React.useState<ChartOfAccount[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const { toast } = useToast();

  const fetchAccounts = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const q = query(collection(db, "chartOfAccounts"), where("type", "==", "Kas & Bank"), orderBy("code"));
      const querySnapshot = await getDocs(q);
      const accountsData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as ChartOfAccount[];
      setAccounts(accountsData);
    } catch (error) {
      console.error("Error fetching accounts:", error);
      toast({
        title: "Error",
        description: "Gagal memuat data akun kas & bank.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);
  
  const formatCurrency = (amount?: number) => {
    return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
  };

  return (
    <div className="grid gap-6">
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                <div>
                    <CardTitle>Kas & Bank</CardTitle>
                    <CardDescription>
                    Kelola semua transaksi penerimaan dan pengeluaran dari akun kas dan bank Anda.
                    </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                     <Button size="sm" className="h-8 gap-1">
                        <ArrowDownLeft className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                            Catat Penerimaan
                        </span>
                    </Button>
                     <Button size="sm" className="h-8 gap-1">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                            Catat Pengeluaran
                        </span>
                    </Button>
                </div>
                </div>
            </CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Kode Akun</TableHead>
                        <TableHead>Nama Akun</TableHead>
                        <TableHead className="text-right">Saldo Saat Ini</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <TableRow key={i}>
                            <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-32 ml-auto" /></TableCell>
                            </TableRow>
                        ))
                        ) : accounts.length > 0 ? (
                        accounts.map((account) => (
                            <TableRow key={account.id}>
                            <TableCell className="font-mono">{account.code}</TableCell>
                            <TableCell className="font-medium">{account.name}</TableCell>
                            <TableCell className="text-right font-medium">{formatCurrency(account.openingBalance)}</TableCell>
                            </TableRow>
                        ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={3} className="h-24 text-center">
                                    Tidak ada akun dengan tipe "Kas & Bank". Silakan buat di menu Bagan Akun.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    </div>
  );
}
