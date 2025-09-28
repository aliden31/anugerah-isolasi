
"use client";

import * as React from "react";
import { PlusCircle, MoreHorizontal, Trash2, Edit, Zap } from "lucide-react";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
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
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { FlashSale, Product } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";


export default function FlashSalesPage() {
  const [flashSales, setFlashSales] = React.useState<FlashSale[]>([]);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);

  const { toast } = useToast();

  const fetchFlashSalesAndProducts = React.useCallback(async () => {
    setIsLoading(true);
    // In a real app, you'd fetch from Firestore. For now, we use dummy data.
    setFlashSales([]);
    try {
        const productsSnapshot = await getDocs(collection(db, "products"));
        const productsData = productsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        setProducts(productsData);
    } catch (error) {
         toast({
            title: "Error",
            description: "Gagal memuat data produk.",
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    fetchFlashSalesAndProducts();
  }, [fetchFlashSalesAndProducts]);
  
  const openAddDialog = () => {
    setIsDialogOpen(true);
  };
  
  const handleFormSubmit = async () => {
      toast({
          title: "Segera Hadir",
          description: "Fungsionalitas untuk menyimpan flash sale akan segera diimplementasikan.",
      });
      setIsDialogOpen(false);
  }

  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Manajemen Flash Sale</CardTitle>
            <CardDescription>
              Atur dan kelola acara flash sale untuk meningkatkan penjualan.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="h-8 gap-1" onClick={openAddDialog}>
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Buat Flash Sale
                  </span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Buat Flash Sale Baru</DialogTitle>
                  <DialogDescription>
                    Pilih produk dan atur harga diskon serta periode promosi.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="product" className="text-right">Produk</Label>
                    <Select>
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Pilih produk" />
                        </SelectTrigger>
                        <SelectContent>
                            {products.map(p => (
                                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="discountPrice" className="text-right">Harga Diskon</Label>
                    <Input id="discountPrice" type="number" className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="startDate" className="text-right">Mulai</Label>
                    <Input id="startDate" type="datetime-local" className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="endDate" className="text-right">Selesai</Label>
                    <Input id="endDate" type="datetime-local" className="col-span-3" />
                  </div>
                </div>
                <DialogFooter>
                    <Button type="submit" onClick={handleFormSubmit}>Simpan</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
         {isLoading ? (
             <div className="flex flex-col items-center justify-center gap-4 p-10 text-center">
                <Skeleton className="h-16 w-16" />
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-64" />
             </div>
         ) : flashSales.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 p-10 text-center">
                <Zap className="h-16 w-16 text-muted-foreground" />
                <h3 className="text-xl font-semibold">Belum Ada Flash Sale</h3>
                <p className="text-muted-foreground">
                Buat flash sale pertama Anda untuk meningkatkan penjualan produk tertentu.
                </p>
                <Button onClick={openAddDialog}>Buat Flash Sale</Button>
            </div>
         ) : (
            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Produk</TableHead>
                    <TableHead>Harga Asli</TableHead>
                    <TableHead>Harga Diskon</TableHead>
                    <TableHead>Mulai</TableHead>
                    <TableHead>Selesai</TableHead>
                    <TableHead>
                        <span className="sr-only">Actions</span>
                    </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                </TableBody>
            </Table>
         )}
      </CardContent>
      <CardFooter>
        <div className="text-xs text-muted-foreground">
          Menampilkan <strong>{flashSales.length}</strong> dari <strong>{flashSales.length}</strong> flash sale
        </div>
      </CardFooter>
    </Card>
    </>
  );
}
