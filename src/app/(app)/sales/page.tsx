import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UploadCloud } from "lucide-react";

export default function SalesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Manajemen Penjualan</CardTitle>
        <CardDescription>
          Lacak dan kelola semua catatan penjualan Anda di satu tempat.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-6 p-10 text-center">
        <div className="flex flex-col items-center gap-4">
            <h3 className="text-xl font-semibold">Import Penjualan dari Excel</h3>
            <p className="text-muted-foreground">
                Unggah file Excel (.xlsx, .xls) untuk mengimpor data penjualan secara massal.
            </p>
            <div className="w-full max-w-sm">
                <Label htmlFor="excel-upload" className="sr-only">Upload file</Label>
                <Input id="excel-upload" type="file" accept=".xlsx, .xls" className="cursor-pointer file:cursor-pointer file:text-primary file:font-semibold" />
            </div>
            <Button>
                <UploadCloud className="mr-2 h-4 w-4" />
                Unggah dan Proses
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
