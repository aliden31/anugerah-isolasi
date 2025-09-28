
"use client";

import * as React from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, setDoc, getDoc } from "firebase/firestore";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import type { AppSettings } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";


export default function SettingsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = React.useState<AppSettings>({ ppnRate: 11, storeName: "Anugerah Isolasi Mandiri" });
  const [isLoading, setIsLoading] = React.useState(true);

  const fetchSettings = React.useCallback(async () => {
    setIsLoading(true);
    try {
        const docRef = doc(db, "settings", "main");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            setSettings(docSnap.data() as AppSettings);
        }
    } catch (error) {
        console.error("Error fetching settings:", error);
        toast({ title: "Error", description: "Gagal memuat pengaturan.", variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);


  const handleSettingsChange = (key: keyof AppSettings, value: any) => {
      setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveSettings = async (keys: (keyof AppSettings)[]) => {
    try {
      const settingsRef = doc(db, "settings", "main");
      const dataToSave: Partial<AppSettings> = {};
      keys.forEach(key => {
        dataToSave[key] = settings[key] as any;
      });
      
      await setDoc(settingsRef, dataToSave, { merge: true });
      
      toast({
        title: "Sukses",
        description: "Pengaturan berhasil disimpan.",
      });
    } catch (error) {
       console.error("Error saving settings:", error);
       toast({ title: "Error", description: "Gagal menyimpan pengaturan.", variant: "destructive" });
    }
  };

  const handleDeleteDatabase = async () => {
    try {
      toast({
        title: "Menghapus data...",
        description: "Harap tunggu sebentar.",
      });

      const collectionsToDelete = ["products", "sales", "customers", "chartOfAccounts"];
      const batch = writeBatch(db);

      for (const collectionName of collectionsToDelete) {
        const querySnapshot = await getDocs(collection(db, collectionName));
        querySnapshot.forEach((doc) => {
          batch.delete(doc.ref);
        });
      }

      await batch.commit();

      toast({
        title: "Sukses",
        description: "Semua data telah berhasil dihapus.",
      });
      
      window.location.reload();

    } catch (error) {
      console.error("Error deleting database:", error);
      toast({
        title: "Error",
        description: "Gagal menghapus data. Silakan coba lagi.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="grid gap-6">
    {isLoading ? (
        Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)
    ) : (
    <>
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
              onChange={(e) => handleSettingsChange('storeName', e.target.value)}
            />
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button onClick={() => handleSaveSettings(['storeName'])}>Simpan</Button>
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
              onValueChange={(value: AppSettings['discountType']) => handleSettingsChange('discountType', value)}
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
          <Button onClick={() => handleSaveSettings(['discountType'])}>Simpan</Button>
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
                  onChange={(e) => handleSettingsChange('ppnRate', Number(e.target.value))}
                />
            </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button onClick={() => handleSaveSettings(['ppnRate'])}>Simpan</Button>
        </CardFooter>
      </Card>

      <Card className="border-destructive">
        <CardHeader>
          <CardTitle>Manajemen Data</CardTitle>
          <CardDescription>
            Tindakan di area ini berisiko tinggi dan tidak dapat dibatalkan.
            Ini akan menghapus semua data inti aplikasi Anda secara permanen.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Hapus Semua Data Aplikasi</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Apakah Anda benar-benar yakin?</AlertDialogTitle>
                <AlertDialogDescription>
                  Tindakan ini tidak dapat dibatalkan. Ini akan menghapus data produk, penjualan, pelanggan, dan bagan akun secara permanen.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteDatabase}>
                  Ya, Saya Mengerti, Hapus Semua Data
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
      </>
    )}
    </div>
  );
}
