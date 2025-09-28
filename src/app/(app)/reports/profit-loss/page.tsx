
"use client";

import * as React from "react";
import { DateRange } from "react-day-picker";
import { addDays, format, subDays } from "date-fns";
import { id } from "date-fns/locale";
import { Calendar as CalendarIcon, Download, FileText } from "lucide-react";

import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  query,
  where,
  Timestamp,
  doc,
  getDoc,
} from "firebase/firestore";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { Sale, CashTransaction } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

// Data types for the report
type ReportData = {
  revenue: number;
  cogs: number;
  grossProfit: number;
  expenses: { name: string; amount: number }[];
  totalExpenses: number;
  netProfit: number;
};

export default function ProfitLossPage() {
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: subDays(new Date(), 29),
    to: new Date(),
  });
  const [isLoading, setIsLoading] = React.useState(false);
  const [reportData, setReportData] = React.useState<ReportData | null>(null);
  const { toast } = useToast();
  const [isExportDialogOpen, setIsExportDialogOpen] = React.useState(false);

  const handleGenerateReport = async () => {
    if (!date?.from || !date?.to) {
      toast({
        title: "Error",
        description: "Silakan pilih rentang tanggal.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setReportData(null);
    
    // Set time to beginning and end of day
    const fromDate = new Date(date.from);
    fromDate.setHours(0, 0, 0, 0);
    const toDate = new Date(date.to);
    toDate.setHours(23, 59, 59, 999);


    try {
      const from = Timestamp.fromDate(fromDate);
      const to = Timestamp.fromDate(toDate);

      // Fetch Sales
      const salesQuery = query(collection(db, "sales"), where("date", ">=", from), where("date", "<=", to));
      const salesSnapshot = await getDocs(salesQuery);
      const salesData = salesSnapshot.docs.map(doc => doc.data() as Sale);

      // Fetch Expenses from cashTransactions
      const expensesQuery = query(
          collection(db, "cashTransactions"), 
          where("type", "==", "expense"),
          where("date", ">=", from), 
          where("date", "<=", to)
      );
      const expensesSnapshot = await getDocs(expensesQuery);
      const expensesData = expensesSnapshot.docs.map(doc => doc.data() as CashTransaction);

      // Calculate Metrics
      const revenue = salesData.reduce((acc, sale) => acc + sale.total, 0);
      
      let cogs = 0;
      const productPurchasePrices: { [key: string]: number } = {};

      for (const sale of salesData) {
          for (const item of sale.items) {
            if(!productPurchasePrices[item.productId]) {
                try {
                    const productDoc = await getDoc(doc(db, "products", item.productId));
                    if(productDoc.exists()) {
                        productPurchasePrices[item.productId] = productDoc.data().purchasePrice || 0;
                    }
                } catch (e) {
                    console.warn(`Could not fetch product ${item.productId} for COGS calculation.`)
                    productPurchasePrices[item.productId] = 0;
                }
            }
            cogs += (productPurchasePrices[item.productId] || 0) * item.quantity;
          }
      }

      const grossProfit = revenue - cogs;

      const groupedExpenses: { [key:string]: number } = {};
      expensesData.forEach(expense => {
          const name = expense.linkedAccountName || 'Beban Lain-lain';
          if(groupedExpenses[name]) {
              groupedExpenses[name] += expense.amount;
          } else {
              groupedExpenses[name] = expense.amount;
          }
      });
      const expenseList = Object.entries(groupedExpenses).map(([name, amount]) => ({name, amount}));

      const totalExpenses = expensesData.reduce((acc, expense) => acc + expense.amount, 0);
      const netProfit = grossProfit - totalExpenses;

      setReportData({
        revenue,
        cogs,
        grossProfit,
        expenses: expenseList,
        totalExpenses,
        netProfit,
      });

    } catch (error) {
      console.error("Error generating report: ", error);
      toast({
        title: "Error",
        description: "Gagal membuat laporan.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => `Rp ${amount.toLocaleString("id-ID")}`;
  
  const generatePlainTextReport = () => {
    if (!reportData || !date?.from || !date?.to) return "";

    let text = `Laporan Laba Rugi\n`;
    text += `Periode: ${format(date.from, "d MMM yyyy", { locale: id })} - ${format(date.to, "d MMM yyyy", { locale: id })}\n\n`;

    text += `Pendapatan\n`;
    text += `  Total Penjualan: ${formatCurrency(reportData.revenue)}\n\n`;

    text += `Harga Pokok Penjualan (HPP)\n`;
    text += `  Total HPP: (${formatCurrency(reportData.cogs)})\n\n`;

    text += `LABA KOTOR: ${formatCurrency(reportData.grossProfit)}\n\n`;

    text += `Beban Operasional\n`;
    if(reportData.expenses.length > 0) {
        reportData.expenses.forEach(expense => {
            text += `  ${expense.name}: (${formatCurrency(expense.amount)})\n`;
        });
    } else {
        text += `  Tidak ada beban operasional: (Rp 0)\n`;
    }
    text += `  Total Beban: (${formatCurrency(reportData.totalExpenses)})\n\n`;
    
    text += `LABA BERSIH: ${formatCurrency(reportData.netProfit)}`;

    return text;
  };


  return (
    <div className="grid gap-6">
      <Dialog open={isExportDialogOpen} onOpenChange={setIsExportDialogOpen}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Export Laporan Laba Rugi</DialogTitle>
                  <DialogDescription>Salin teks di bawah ini dan tempel ke spreadsheet atau editor teks Anda.</DialogDescription>
              </DialogHeader>
              <pre className="mt-2 w-full whitespace-pre-wrap rounded-md bg-muted p-4 text-sm font-mono">
                  {generatePlainTextReport()}
              </pre>
          </DialogContent>
      </Dialog>
      <Card>
        <CardHeader>
          <CardTitle>Laporan Laba Rugi</CardTitle>
          <CardDescription>
            Pilih rentang tanggal untuk melihat kinerja keuangan bisnis Anda.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row flex-wrap items-center gap-4">
            <div className={cn("grid gap-2")}>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="date"
                    variant={"outline"}
                    className={cn(
                      "w-full sm:w-[300px] justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date?.from ? (
                      date.to ? (
                        <>
                          {format(date.from, "d MMM yyyy", { locale: id })} -{" "}
                          {format(date.to, "d MMM yyyy", { locale: id })}
                        </>
                      ) : (
                        format(date.from, "d MMM yyyy", { locale: id })
                      )
                    ) : (
                      <span>Pilih tanggal</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={date?.from}
                    selected={date}
                    onSelect={setDate}
                    numberOfMonths={2}
                    locale={id}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <Button onClick={handleGenerateReport} disabled={isLoading}>
              {isLoading ? "Membuat..." : "Buat Laporan"}
            </Button>
            <Button variant="outline" disabled={!reportData} onClick={() => setIsExportDialogOpen(true)}>
                <Download className="mr-2 h-4 w-4" />
                Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoading && (
        <Card>
          <CardContent className="p-6">
            <Skeleton className="h-96 w-full" />
          </CardContent>
        </Card>
      )}
      
      {reportData && (
          <Card>
            <CardHeader>
                <CardTitle>Laporan Laba Rugi</CardTitle>
                <CardDescription>
                    Periode: {date?.from && format(date.from, "d MMM yyyy", { locale: id })} - {date?.to && format(date.to, "d MMM yyyy", { locale: id })}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableBody>
                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead colSpan={2} className="font-bold">Pendapatan</TableHead>
                        </TableRow>
                        <TableRow>
                            <TableCell className="pl-8">Total Penjualan</TableCell>
                            <TableCell className="text-right">{formatCurrency(reportData.revenue)}</TableCell>
                        </TableRow>

                         <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead colSpan={2} className="font-bold">Harga Pokok Penjualan (HPP)</TableHead>
                        </TableRow>
                         <TableRow>
                            <TableCell className="pl-8">Total HPP</TableCell>
                            <TableCell className="text-right">({formatCurrency(reportData.cogs)})</TableCell>
                        </TableRow>
                        
                         <TableRow className="border-t-2 border-primary">
                            <TableCell className="font-bold">LABA KOTOR</TableCell>
                            <TableCell className="text-right font-bold">{formatCurrency(reportData.grossProfit)}</TableCell>
                        </TableRow>

                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead colSpan={2} className="font-bold">Beban Operasional</TableHead>
                        </TableRow>
                        {reportData.expenses.length > 0 ? reportData.expenses.map((expense, index) => (
                             <TableRow key={index}>
                                <TableCell className="pl-8">{expense.name}</TableCell>
                                <TableCell className="text-right">({formatCurrency(expense.amount)})</TableCell>
                            </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell className="pl-8 text-muted-foreground">Tidak ada beban operasional</TableCell>
                                <TableCell className="text-right">({formatCurrency(0)})</TableCell>
                            </TableRow>
                        )}
                         <TableRow>
                            <TableCell className="pl-8 font-semibold">Total Beban</TableCell>
                            <TableCell className="text-right font-semibold">({formatCurrency(reportData.totalExpenses)})</TableCell>
                        </TableRow>

                        <TableRow className={`border-t-2 ${reportData.netProfit >= 0 ? 'border-primary' : 'border-destructive'}`}>
                            <TableCell className="font-bold text-lg">LABA BERSIH</TableCell>
                            <TableCell className={`text-right font-bold text-lg ${reportData.netProfit < 0 && 'text-destructive'}`}>{formatCurrency(reportData.netProfit)}</TableCell>
                        </TableRow>

                    </TableBody>
                </Table>
            </CardContent>
          </Card>
      )}

      {!isLoading && !reportData && (
         <Card className="flex flex-col items-center justify-center gap-4 p-10 text-center">
            <FileText className="h-16 w-16 text-muted-foreground" />
            <h3 className="text-xl font-semibold">Pilih Periode Laporan</h3>
            <p className="text-muted-foreground">
             Pilih rentang tanggal dan klik "Buat Laporan" untuk melihat data laba rugi.
            </p>
        </Card>
      )}

    </div>
  );
}

    