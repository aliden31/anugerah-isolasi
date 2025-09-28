import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CreditCard } from "lucide-react";

export default function ExpensesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Manajemen Pengeluaran</CardTitle>
        <CardDescription>
          Catat dan visualisasikan semua pengeluaran toko Anda.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-4 p-10 text-center">
        <CreditCard className="h-16 w-16 text-muted-foreground" />
        <h3 className="text-xl font-semibold">Segera Hadir</h3>
        <p className="text-muted-foreground">
          Fitur untuk melacak pengeluaran dan membuat diagram sedang disiapkan.
        </p>
        <Button disabled>Tambah Pengeluaran</Button>
      </CardContent>
    </Card>
  );
}
