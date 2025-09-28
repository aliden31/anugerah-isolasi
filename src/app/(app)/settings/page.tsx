
"use client";

import * as React from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, writeBatch } from "firebase/firestore";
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

export default function SettingsPage() {
  const { toast } = useToast();

  const handleDeleteDatabase = async () => {
    try {
      toast({
        title: "Menghapus data...",
        description: "Harap tunggu sebentar.",
      });

      const collectionsToDelete = ["products", "sales"];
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
      
      // Optionally, refresh the page or redirect to reflect changes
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
            <Input
              name="storeName"
              id="storeName"
              defaultValue="Anugerah Isolasi Mandiri"
            />
          </form>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button>Simpan</Button>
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

      <Card>
        <CardHeader>
          <CardTitle>Pajak (Tax)</CardTitle>
          <CardDescription>
            Atur tarif pajak default untuk transaksi.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="ppn">PPN (%)</Label>
                    <Input id="ppn" type="number" defaultValue="11" />
                </div>
            </div>
          </form>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button>Simpan</Button>
        </CardFooter>
      </Card>

      <Card className="border-destructive">
        <CardHeader>
          <CardTitle>Manajemen Database</CardTitle>
          <CardDescription>
            Tindakan ini akan menghapus semua data produk dan penjualan Anda
            secara permanen.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Hapus Semua Data</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Apakah Anda benar-benar yakin?</AlertDialogTitle>
                <AlertDialogDescription>
                  Tindakan ini tidak dapat dibatalkan. Ini akan menghapus semua data produk dan penjualan secara permanen dari server Anda.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteDatabase}>
                  Ya, Hapus Semua
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}
