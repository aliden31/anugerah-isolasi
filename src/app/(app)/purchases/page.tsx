import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ShoppingBasket } from "lucide-react";

export default function PurchasesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Manajemen Pembelian</CardTitle>
        <CardDescription>
          Catat dan kelola pembelian stok barang dari supplier.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-4 p-10 text-center">
        <ShoppingBasket className="h-16 w-16 text-muted-foreground" />
        <h3 className="text-xl font-semibold">Segera Hadir</h3>
        <p className="text-muted-foreground">
          Fitur untuk mencatat pembelian stok sedang dalam pengembangan.
        </p>
        <Button disabled>Tambah Pembelian</Button>
      </CardContent>
    </Card>
  );
}
