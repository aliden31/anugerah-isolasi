import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Users } from "lucide-react";

export default function CustomersPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Manajemen Pelanggan</CardTitle>
        <CardDescription>
          Kelola data pelanggan dan lihat riwayat pembelian mereka.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-4 p-10 text-center">
        <Users className="h-16 w-16 text-muted-foreground" />
        <h3 className="text-xl font-semibold">Segera Hadir</h3>
        <p className="text-muted-foreground">
          Fitur untuk mengelola pelanggan Anda sedang dalam pengembangan.
        </p>
        <Button disabled>Tambah Pelanggan</Button>
      </CardContent>
    </Card>
  );
}
