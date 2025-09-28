
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CreditCard, PlusCircle } from "lucide-react";

export default function ExpensesPage() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
            <div>
                <CardTitle>Manajemen Pengeluaran</CardTitle>
                <CardDescription>
                Catat dan visualisasikan semua pengeluaran toko Anda.
                </CardDescription>
            </div>
            <Button size="sm" className="h-8 gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                 Tambah Pengeluaran
                </span>
            </Button>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-4 p-10 text-center">
        <CreditCard className="h-16 w-16 text-muted-foreground" />
        <h3 className="text-xl font-semibold">Tidak Ada Data Pengeluaran</h3>
        <p className="text-muted-foreground">
          Mulai catat pengeluaran rutin maupun non-rutin usaha Anda.
        </p>
      </CardContent>
    </Card>
  );
}
