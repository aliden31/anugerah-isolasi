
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
  query,
  orderBy,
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
import { id } from "date-fns/locale";

type FlashSaleFormData = Omit<FlashSale, "id" | "createdAt" | "productName" | "originalPrice" | "startDate" | "endDate"> & {
    startDate: string;
    endDate: string;
};

export default function FlashSalesPage() {
  const [flashSales, setFlashSales] = React.useState<FlashSale[]>([]);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [editingFlashSale, setEditingFlashSale] = React.useState<FlashSale | null>(null);
  const [formData, setFormData] = React.useState<FlashSaleFormData>({
    productId: "",
    discountPrice: 0,
    startDate: "",
    endDate: "",
  });

  const { toast } = useToast();

  const fetchFlashSalesAndProducts = React.useCallback(async () => {
    setIsLoading(true);
    try {
        const flashSalesQuery = query(collection(db, "flashSales"), orderBy("startDate", "desc"));
        const flashSalesSnapshot = await getDocs(flashSalesQuery);
        const flashSalesData = flashSalesSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        } as FlashSale));
        setFlashSales(flashSalesData);

        const productsSnapshot = await getDocs(collection(db, "products"));
        const productsData = productsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        setProducts(productsData);

    } catch (error) {
         toast({
            title: "Error",
            description: "Gagal memuat data flash sale atau produk.",
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    fetchFlashSalesAndProducts();
  }, [fetchFlashSalesAndProducts]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: type === 'number' ? Number(value) : value,
    }));
  };
  
  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, productId: value }));
  };
  
  const openAddDialog = () => {
    setEditingFlashSale(null);
    setFormData({
        productId: "",
        discountPrice: 0,
        startDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
        endDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (flashSale: FlashSale) => {
    setEditingFlashSale(flashSale);
    setFormData({
      productId: flashSale.productId,
      discountPrice: flashSale.discountPrice,
      startDate: format(new Date(flashSale.startDate), "yyyy-MM-dd'T'HH:mm"),
      endDate: format(new Date(flashSale.endDate), "yyyy-MM-dd'T'HH:mm"),
    });
    setIsDialogOpen(true);
  };
  
  const handleFormSubmit = async () => {
      if (!formData.productId || !formData.startDate || !formData.endDate) {
          toast({ title: "Error", description: "Produk, tanggal mulai, dan tanggal selesai harus diisi.", variant: "destructive" });
          return;
      }
      
      const product = products.find(p => p.id === formData.productId);
      if (!product) {
          toast({ title: "Error", description: "Produk tidak ditemukan.", variant: "destructive" });
          return;
      }

      const dataToSave = {
          ...formData,
          productName: product.name,
          originalPrice: product.sellingPrice,
          startDate: new Date(formData.startDate),
          endDate: new Date(formData.endDate),
      };

      try {
        if (editingFlashSale) {
            const saleRef = doc(db, "flashSales", editingFlashSale.id);
            await updateDoc(saleRef, dataToSave);
            toast({ title: "Sukses", description: "Flash sale berhasil diperbarui." });
        } else {
            await addDoc(collection(db, "flashSales"), {
                ...dataToSave,
                createdAt: serverTimestamp(),
            });
            toast({ title: "Sukses", description: "Flash sale baru berhasil dibuat." });
        }
        await fetchFlashSalesAndProducts();
        setIsDialogOpen(false);
        setEditingFlashSale(null);

      } catch (error) {
        console.error("Error saving flash sale:", error);
        toast({ title: "Error", description: "Gagal menyimpan flash sale.", variant: "destructive" });
      }
  }

  const handleDeleteFlashSale = async (saleId: string) => {
    try {
        await deleteDoc(doc(db, "flashSales", saleId));
        toast({ title: "Sukses", description: "Flash sale berhasil dihapus." });
        await fetchFlashSalesAndProducts();
    } catch (error) {
        console.error("Error deleting flash sale:", error);
        toast({ title: "Error", description: "Gagal menghapus flash sale.", variant: "destructive" });
    }
  };

  const formatDate = (date: Date | { seconds: number, nanoseconds: number }) => {
    if (!date) return 'Tanggal tidak valid';
    const jsDate = date instanceof Date ? date : new Date(date.seconds * 1000);
    return format(jsDate, "d MMM yyyy, HH:mm", { locale: id });
  };
  
  const formatCurrency = (amount: number) => `Rp ${amount.toLocaleString("id-ID")}`;

  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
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
                  <DialogTitle>{editingFlashSale ? "Edit Flash Sale" : "Buat Flash Sale Baru"}</DialogTitle>
                  <DialogDescription>
                    Pilih produk dan atur harga diskon serta periode promosi.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="productId" className="text-right">Produk</Label>
                    <Select onValueChange={handleSelectChange} value={formData.productId}>
                        <SelectTrigger id="productId" className="col-span-3">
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
                    <Input id="discountPrice" type="number" value={formData.discountPrice} onChange={handleInputChange} className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="startDate" className="text-right">Mulai</Label>
                    <Input id="startDate" type="datetime-local" value={formData.startDate} onChange={handleInputChange} className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="endDate" className="text-right">Selesai</Label>
                    <Input id="endDate" type="datetime-local" value={formData.endDate} onChange={handleInputChange} className="col-span-3" />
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
             <div className="space-y-2">
                {Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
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
                    <TableHead className="hidden sm:table-cell">Harga Asli</TableHead>
                    <TableHead>Harga Diskon</TableHead>
                    <TableHead className="hidden md:table-cell">Mulai</TableHead>
                    <TableHead className="hidden md:table-cell">Selesai</TableHead>
                    <TableHead>
                        <span className="sr-only">Actions</span>
                    </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {flashSales.map(sale => (
                        <TableRow key={sale.id}>
                            <TableCell className="font-medium">{sale.productName}</TableCell>
                            <TableCell className="hidden sm:table-cell line-through text-muted-foreground">{formatCurrency(sale.originalPrice)}</TableCell>
                            <TableCell className="font-semibold text-destructive">{formatCurrency(sale.discountPrice)}</TableCell>
                            <TableCell className="hidden md:table-cell">{formatDate(sale.startDate)}</TableCell>
                            <TableCell className="hidden md:table-cell">{formatDate(sale.endDate)}</TableCell>
                            <TableCell>
                                <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button aria-haspopup="true" size="icon" variant="ghost">
                                    <MoreHorizontal className="h-4 w-4" />
                                    <span className="sr-only">Toggle menu</span>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuItem onClick={() => openEditDialog(sale)}>
                                        <Edit className="mr-2 h-4 w-4" />
                                        Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                                <Trash2 className="mr-2 h-4 w-4 text-destructive" />
                                                <span className="text-destructive">Delete</span>
                                            </DropdownMenuItem>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                            <AlertDialogTitle>Anda yakin?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus data flash sale secara permanen.
                                            </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                            <AlertDialogCancel>Batal</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDeleteFlashSale(sale.id)}>Lanjutkan</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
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

    

    