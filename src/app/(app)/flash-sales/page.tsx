import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Zap } from "lucide-react";

export default function FlashSalesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Manajemen Flash Sale</CardTitle>
        <CardDescription>
          Atur dan kelola acara flash sale untuk meningkatkan penjualan.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-4 p-10 text-center">
        <Zap className="h-16 w-16 text-muted-foreground" />
        <h3 className="text-xl font-semibold">Segera Hadir</h3>
        <p className="text-muted-foreground">
          Fitur untuk membuat dan mengelola flash sale akan segera tersedia.
        </p>
        <Button disabled>Buat Flash Sale</Button>
      </CardContent>
    </Card>
  );
}
