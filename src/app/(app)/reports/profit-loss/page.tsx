
import { CalendarIcon, Download, FileText } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { Button } from "@/components/ui/button";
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
  TableRow,
} from "@/components/ui/table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

// Data statis
const reportData = {
    "revenue": 15850000,
    "cogs": 10250000,
    "grossProfit": 5600000,
    "expenses": [
      { "name": "Beban Gaji", "amount": 2500000 },
      { "name": "Beban Sewa", "amount": 1000000 },
      { "name": "Beban Listrik", "amount": 350000 }
    ],
    "totalExpenses": 3850000,
    "netProfit": 1750000
};

const date = {
    from: new Date("2024-07-01"),
    to: new Date("2024-07-31"),
};

export default function ProfitLossPage() {
  const formatCurrency = (amount: number) => `Rp ${amount.toLocaleString("id-ID")}`;

  return (
    <div className="grid gap-6">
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
                    disabled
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
                    numberOfMonths={2}
                    locale={id}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <Button disabled>
              Buat Laporan
            </Button>
            <Button variant="outline" disabled>
                <Download className="mr-2 h-4 w-4" />
                Export
            </Button>
          </div>
        </CardContent>
      </Card>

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

      {!reportData && (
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
