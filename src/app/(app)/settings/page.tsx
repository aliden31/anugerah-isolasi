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
  } from "@/components/ui/select"
  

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
                <form>
                    <Label htmlFor="storeName">Nama Toko</Label>
                    <Input name="storeName" id="storeName" defaultValue="Anugerah Isolasi Mandiri" />
                </form>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
                <Button>Simpan</Button>
            </CardFooter>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Tampilan</CardTitle>
                <CardDescription>
                    Sesuaikan tampilan aplikasi.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-between">
                    <div>
                        <Label>Tema</Label>
                        <p className="text-sm text-muted-foreground">Pilih tema terang atau gelap.</p>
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
                <form className="flex flex-col gap-4">
                <Label htmlFor="discountType">Tipe Diskon</Label>
                <Select defaultValue="percentage">
                    <SelectTrigger id="discountType">
                    <SelectValue placeholder="Pilih tipe diskon" />
                    </SelectTrigger>
                    <SelectContent>
                    <SelectItem value="percentage">Persentase (%)</SelectItem>
                    <SelectItem value="fixed">Jumlah Tetap (Rp)</SelectItem>
                    </SelectContent>
                </Select>
                </form>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
                <Button>Simpan</Button>
            </CardFooter>
        </Card>
    </div>
  );
}
