import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { History } from "lucide-react";

export default function SalesHistoryPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Riwayat Penjualan</CardTitle>
        <CardDescription>
          Lihat dan kelola semua transaksi penjualan yang telah terjadi.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-4 p-10 text-center">
        <History className="h-16 w-16 text-muted-foreground" />
        <h3 className="text-xl font-semibold">Segera Hadir</h3>
        <p className="text-muted-foreground">
          Fitur untuk melihat riwayat penjualan sedang dalam pengembangan.
        </p>
        <Button disabled>Cari Transaksi</Button>
      </CardContent>
    </Card>
  );
}
