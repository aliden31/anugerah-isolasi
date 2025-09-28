
import { PlusCircle, Zap } from "lucide-react";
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
import { format } from "date-fns";
import { id } from "date-fns/locale";
import flashSalesData from "@/lib/data/static/flash-sales.json";
import type { FlashSale } from "@/lib/data";

const flashSales = flashSalesData as FlashSale[];

const formatDate = (date: string | { seconds: number; nanoseconds: number; } | Date) => {
    if (!date) return 'Tanggal tidak valid';
    const jsDate = typeof date === 'string' ? new Date(date) : ('seconds' in date ? new Date(date.seconds * 1000) : date);
    return format(jsDate, "d MMM yyyy, HH:mm", { locale: id });
};
  
const formatCurrency = (amount: number) => `Rp ${amount.toLocaleString("id-ID")}`;

export default function FlashSalesPage() {
  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle>Manajemen Flash Sale</CardTitle>
            <CardDescription>
              Atur dan kelola acara flash sale untuk meningkatkan penjualan.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" className="h-8 gap-1" disabled>
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Buat Flash Sale
                </span>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
         {flashSales.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 p-10 text-center">
                <Zap className="h-16 w-16 text-muted-foreground" />
                <h3 className="text-xl font-semibold">Belum Ada Flash Sale</h3>
                <p className="text-muted-foreground">
                Buat flash sale pertama Anda untuk meningkatkan penjualan produk tertentu.
                </p>
                <Button disabled>Buat Flash Sale</Button>
            </div>
         ) : (
            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Produk</TableHead>
                    <TableHead className="hidden sm:table-cell">Harga Asli</TableHead>
                    <TableHead>Harga Diskon</TableHead>
                    <TableHead className="hidden md:table-cell">Mulai</TableHead>
                    <TableHead className="hidden md:table-cell">Selesai</TableHead>
                    <TableHead>
                        <span className="sr-only">Actions</span>
                    </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {flashSales.map(sale => (
                        <TableRow key={sale.id}>
                            <TableCell className="font-medium">{sale.productName}</TableCell>
                            <TableCell className="hidden sm:table-cell line-through text-muted-foreground">{formatCurrency(sale.originalPrice)}</TableCell>
                            <TableCell className="font-semibold text-destructive">{formatCurrency(sale.discountPrice)}</TableCell>
                            <TableCell className="hidden md:table-cell">{formatDate(sale.startDate as string)}</TableCell>
                            <TableCell className="hidden md:table-cell">{formatDate(sale.endDate as string)}</TableCell>
                            <TableCell>
                                {/* Actions are disabled in static mode */}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
         )}
      </CardContent>
      <CardFooter>
        <div className="text-xs text-muted-foreground">
          Menampilkan <strong>{flashSales.length}</strong> dari <strong>{flashSales.length}</strong> flash sale
        </div>
      </CardFooter>
    </Card>
    </>
  );
}
