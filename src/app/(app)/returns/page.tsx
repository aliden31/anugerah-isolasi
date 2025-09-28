
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PlusCircle, Undo2 } from "lucide-react";

export default function ReturnsPage() {
  return (
    <Card>
      <CardHeader>
         <div className="flex items-center justify-between">
            <div>
                <CardTitle>Manajemen Retur</CardTitle>
                <CardDescription>
                Proses dan lacak pengembalian produk dari pelanggan.
                </CardDescription>
            </div>
            <Button size="sm" className="h-8 gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                 Tambah Catatan Retur
                </span>
            </Button>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-4 p-10 text-center">
        <Undo2 className="h-16 w-16 text-muted-foreground" />
        <h3 className="text-xl font-semibold">Tidak Ada Data Retur</h3>
        <p className="text-muted-foreground">
          Belum ada transaksi pengembalian barang yang tercatat.
        </p>
      </CardContent>
    </Card>
  );
}
