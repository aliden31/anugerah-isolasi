
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AppSettings } from "@/lib/data";

const settings: AppSettings = { ppnRate: 11, storeName: "Anugerah Isolasi Mandiri", discountType: 'percentage' };

export default function SettingsPage() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Nama Toko</CardTitle>
          <CardDescription>
            Digunakan untuk mengidentifikasi toko Anda di aplikasi.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <Label htmlFor="storeName">Nama Toko</Label>
            <Input
              name="storeName"
              id="storeName"
              value={settings.storeName || ""}
              readOnly
            />
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button disabled>Simpan</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tampilan</CardTitle>
          <CardDescription>Sesuaikan tampilan aplikasi.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label>Tema</Label>
              <p className="text-sm text-muted-foreground">
                Pilih tema terang atau gelap.
              </p>
            </div>
            <ThemeToggle />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Diskon</CardTitle>
          <CardDescription>
            Atur pengaturan diskon default untuk penjualan.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <Label htmlFor="discountType">Tipe Diskon</Label>
            <Select 
              value={settings.discountType || 'percentage'} 
              disabled
            >
              <SelectTrigger id="discountType">
                <SelectValue placeholder="Pilih tipe diskon" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="percentage">Persentase (%)</SelectItem>
                <SelectItem value="fixed">Jumlah Tetap (Rp)</SelectItem>
              </SelectContent>
            </Select>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button disabled>Simpan</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pajak Pertambahan Nilai (PPN)</CardTitle>
          <CardDescription>
            Atur tarif PPN default untuk transaksi.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid gap-2">
                <Label htmlFor="ppn">Tarif PPN (%)</Label>
                <Input 
                  id="ppn" 
                  type="number" 
                  value={settings.ppnRate || 11}
                  readOnly
                />
            </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button disabled>Simpan</Button>
        </CardFooter>
      </Card>

      <Card className="border-destructive">
        <CardHeader>
          <CardTitle>Manajemen Data</CardTitle>
          <CardDescription>
            Tindakan di area ini dinonaktifkan dalam mode statis.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" disabled>Hapus Semua Data Aplikasi</Button>
        </CardContent>
      </Card>
    </div>
  );
}
