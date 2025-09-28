
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PlusCircle, ShoppingBasket } from "lucide-react";

export default function PurchasesPage() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
            <div>
                <CardTitle>Manajemen Pembelian</CardTitle>
                <CardDescription>
                Catat dan kelola pembelian stok barang dari supplier.
                </CardDescription>
            </div>
            <Button size="sm" className="h-8 gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Tambah Pembelian
                </span>
            </Button>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-4 p-10 text-center">
        <ShoppingBasket className="h-16 w-16 text-muted-foreground" />
        <h3 className="text-xl font-semibold">Tidak Ada Data Pembelian</h3>
        <p className="text-muted-foreground">
          Mulai catat pembelian barang dari supplier untuk menambah stok.
        </p>
      </CardContent>
    </Card>
  );
}
