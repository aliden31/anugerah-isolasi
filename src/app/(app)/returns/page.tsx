import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Undo2 } from "lucide-react";

export default function ReturnsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Manajemen Retur</CardTitle>
        <CardDescription>
          Proses dan lacak pengembalian produk dari pelanggan.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-4 p-10 text-center">
        <Undo2 className="h-16 w-16 text-muted-foreground" />
        <h3 className="text-xl font-semibold">Segera Hadir</h3>
        <p className="text-muted-foreground">
          Fitur untuk mengelola pengembalian produk sedang dalam pengembangan.
        </p>
        <Button disabled>Tambah Catatan Retur</Button>
      </CardContent>
    </Card>
  );
}
