
"use client";

import * as React from "react";
import { PlusCircle, MoreHorizontal, File, Trash2, Edit, Upload } from "lucide-react";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import * as XLSX from "xlsx";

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
import type { Product } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";

type ProductFormData = Omit<Product, "id" | "createdAt">;

export default function ProductsPage() {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isAddEditDialogOpen, setIsAddEditDialogOpen] = React.useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = React.useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = React.useState(false);
  const [importedProducts, setImportedProducts] = React.useState<ProductFormData[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null);
  const [formData, setFormData] = React.useState<ProductFormData>({
    name: "",
    sku: "",
    barcode: "",
    category: "",
    subcategory: "",
    stock: 0,
    purchasePrice: 0,
    sellingPrice: 0,
  });
  const { toast } = useToast();

  const fetchProducts = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "products"));
      const productsData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
      })) as Product[];
      setProducts(productsData.sort((a,b) => (a.name > b.name) ? 1 : -1));
    } catch (error) {
      console.error("Error fetching products:", error);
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
    fetchProducts();
  }, [fetchProducts]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: ['name', 'sku', 'barcode', 'category', 'subcategory'].includes(id) ? value : Number(value),
    }));
  };

  const handleFormSubmit = async () => {
    if (!formData.name) {
      toast({
        title: "Error",
        description: "Nama produk tidak boleh kosong.",
        variant: "destructive",
      });
      return;
    }

    try {
      const dataToSave = {
        ...formData,
        sku: formData.sku || null,
        barcode: formData.barcode || null,
        category: formData.category || null,
        subcategory: formData.subcategory || null,
      };

      if (editingProduct) {
        const productRef = doc(db, "products", editingProduct.id);
        await updateDoc(productRef, dataToSave);
        toast({
          title: "Sukses",
          description: "Produk berhasil diperbarui.",
        });
      } else {
        await addDoc(collection(db, "products"), {
          ...dataToSave,
          createdAt: serverTimestamp(),
        });
        toast({
          title: "Sukses",
          description: "Produk baru berhasil ditambahkan.",
        });
      }
      await fetchProducts();
      setIsAddEditDialogOpen(false);
      setEditingProduct(null);
    } catch (error) {
      console.error("Error saving product:", error);
      toast({
        title: "Error",
        description: "Gagal menyimpan produk.",
        variant: "destructive",
      });
    }
  };
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet) as any[];

        const parsedProducts = json.map(row => ({
            name: row['Nama Produk'] || '',
            sku: row['SKU Gudang'] || null,
            barcode: row['Barcode'] || null,
            category: row['Kategori'] || null,
            subcategory: row['Sub-Kategori'] || null,
            purchasePrice: Number(row['Harga Modal']) || 0,
            sellingPrice: Number(row['Harga Jual']) || 0,
            stock: Number(row['Stok']) || 0,
        }));

        setImportedProducts(parsedProducts);
        setIsReviewDialogOpen(true);
        setIsImportDialogOpen(false);

      } catch (error) {
        console.error("Error parsing Excel file:", error);
        toast({
          title: "Error Parsing",
          description: "Gagal mem-parsing file Excel. Pastikan format file benar.",
          variant: "destructive",
        });
      } finally {
        if(fileInputRef.current) {
            fileInputRef.current.value = "";
        }
      }
    };
    reader.readAsArrayBuffer(file);
  };
  
  const handleConfirmImport = async () => {
    if (importedProducts.length === 0) return;

    const batch = writeBatch(db);
    importedProducts.forEach(productData => {
        const docRef = doc(collection(db, "products"));
        batch.set(docRef, { ...productData, createdAt: serverTimestamp() });
    });

    try {
        await batch.commit();
        toast({
            title: "Sukses",
            description: `${importedProducts.length} produk berhasil diimpor.`,
        });
        fetchProducts();
    } catch (error) {
        console.error("Error importing products:", error);
        toast({
            title: "Error Impor",
            description: "Gagal menyimpan produk ke database.",
            variant: "destructive",
        });
    } finally {
        setIsReviewDialogOpen(false);
        setImportedProducts([]);
    }
  };

  const handleExport = () => {
    if (products.length === 0) {
      toast({
        title: "Tidak ada data",
        description: "Tidak ada produk untuk diekspor.",
        variant: "destructive",
      });
      return;
    }

    const dataToExport = products.map(p => ({
      'Nama Produk': p.name,
      'SKU Gudang': p.sku,
      'Barcode': p.barcode,
      'Kategori': p.category,
      'Sub-Kategori': p.subcategory,
      'Harga Modal': p.purchasePrice,
      'Harga Jual': p.sellingPrice,
      'Stok': p.stock,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Produk");
    XLSX.writeFile(workbook, "Daftar_Produk.xlsx");
     toast({
        title: "Ekspor Berhasil",
        description: "Daftar produk telah diekspor ke file Excel.",
    });
  };


  const openAddDialog = () => {
    setEditingProduct(null);
    setFormData({ name: "", sku: "", barcode: "", category: "", subcategory: "", stock: 0, purchasePrice: 0, sellingPrice: 0 });
    setIsAddEditDialogOpen(true);
  };

  const openEditDialog = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku || "",
      barcode: product.barcode || "",
      category: product.category || "",
      subcategory: product.subcategory || "",
      stock: product.stock,
      purchasePrice: product.purchasePrice,
      sellingPrice: product.sellingPrice,
    });
    setIsAddEditDialogOpen(true);
  };
  
  const handleDeleteProduct = async (productId: string) => {
    try {
        await deleteDoc(doc(db, "products", productId));
        toast({
            title: "Sukses",
            description: "Produk berhasil dihapus.",
        });
        await fetchProducts();
    } catch (error) {
        console.error("Error deleting product:", error);
        toast({
            title: "Error",
            description: "Gagal menghapus produk.",
            variant: "destructive",
        });
    }
  };


  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle>Produk</CardTitle>
            <CardDescription>
              Kelola produk Anda dan lihat kinerja penjualan.
            </CardDescription>
          </div>
          <div className="flex items-center flex-wrap gap-2">
             <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="h-8 gap-1">
                  <Upload className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Import
                  </span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Impor Produk dari Excel</DialogTitle>
                  <DialogDescription>
                    Pilih file Excel (.xlsx) untuk mengimpor data produk secara massal. Pastikan kolom sesuai dengan template: Nama Produk, SKU Gudang, Barcode, Kategori, Sub-Kategori, Harga Modal, Harga Jual, Stok.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <Input id="excel-file" type="file" ref={fileInputRef} accept=".xlsx, .xls" onChange={handleFileUpload} />
                </div>
              </DialogContent>
            </Dialog>
            <Button size="sm" variant="outline" className="h-8 gap-1" onClick={handleExport}>
              <File className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Export
              </span>
            </Button>
            <Dialog open={isAddEditDialogOpen} onOpenChange={setIsAddEditDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="h-8 gap-1" onClick={openAddDialog}>
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Tambah Produk
                  </span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>{editingProduct ? "Edit Produk" : "Tambah Produk Baru"}</DialogTitle>
                  <DialogDescription>
                    {editingProduct ? "Edit detail produk." : "Isi detail produk baru di sini."} Klik simpan jika sudah selesai.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Nama</Label>
                    <Input id="name" value={formData.name} onChange={handleInputChange} className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="sku" className="text-right">SKU</Label>
                    <Input id="sku" value={formData.sku} onChange={handleInputChange} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="barcode" className="text-right">Barcode</Label>
                    <Input id="barcode" value={formData.barcode} onChange={handleInputChange} className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="category" className="text-right">Kategori</Label>
                    <Input id="category" value={formData.category} onChange={handleInputChange} className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="subcategory" className="text-right">Sub-Kategori</Label>
                    <Input id="subcategory" value={formData.subcategory} onChange={handleInputChange} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="stock" className="text-right">Stok</Label>
                    <Input id="stock" type="number" value={formData.stock} onChange={handleInputChange} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="purchasePrice" className="text-right">Harga Modal</Label>
                    <Input id="purchasePrice" type="number" value={formData.purchasePrice} onChange={handleInputChange} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="sellingPrice" className="text-right">Harga Jual</Label>
                    <Input id="sellingPrice" type="number" value={formData.sellingPrice} onChange={handleInputChange} className="col-span-3" />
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
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Produk</TableHead>
              <TableHead className="hidden md:table-cell">SKU</TableHead>
              <TableHead className="hidden lg:table-cell">Barcode</TableHead>
              <TableHead className="hidden sm:table-cell">Kategori</TableHead>
              <TableHead>Stok</TableHead>
              <TableHead>Harga Jual</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-3/4" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-1/2" /></TableCell>
                  <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-1/2" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-1/2" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-1/2" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-1/2" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))
            ) : products.length > 0 ? (
              products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">
                    <button
                      onClick={() => openEditDialog(product)}
                      className="text-left w-full hover:underline"
                    >
                      {product.name}
                    </button>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{product.sku || '-'}</TableCell>
                  <TableCell className="hidden lg:table-cell">{product.barcode || '-'}</TableCell>
                  <TableCell className="hidden sm:table-cell">{product.category || '-'}</TableCell>
                  <TableCell>{product.stock}</TableCell>
                  <TableCell>Rp {product.sellingPrice.toLocaleString("id-ID")}</TableCell>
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
                        <DropdownMenuItem onClick={() => openEditDialog(product)}>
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
                                    Tindakan ini tidak dapat dibatalkan. Ini akan menghapus produk secara permanen dari server.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteProduct(product.id)}>Lanjutkan</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
                <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                        Tidak ada produk.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter>
        <div className="text-xs text-muted-foreground">
          Menampilkan <strong>{products.length}</strong> dari <strong>{products.length}</strong> produk
        </div>
      </CardFooter>
    </Card>

    <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent className="max-w-4xl">
            <DialogHeader>
                <DialogTitle>Tinjau Impor Produk</DialogTitle>
                <DialogDescription>
                    Berikut adalah pratinjau produk yang akan diimpor. Konfirmasi jika data sudah benar.
                </DialogDescription>
            </DialogHeader>
            <ScrollArea className="h-[50vh]">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nama Produk</TableHead>
                            <TableHead>SKU</TableHead>
                            <TableHead>Barcode</TableHead>
                            <TableHead>Kategori</TableHead>
                            <TableHead>Stok</TableHead>
                            <TableHead>Harga Jual</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {importedProducts.map((product, index) => (
                            <TableRow key={index}>
                                <TableCell>{product.name}</TableCell>
                                <TableCell>{product.sku || '-'}</TableCell>
                                <TableCell>{product.barcode || '-'}</TableCell>
                                <TableCell>{product.category || '-'}</TableCell>
                                <TableCell>{product.stock}</TableCell>
                                <TableCell>Rp {product.sellingPrice.toLocaleString("id-ID")}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </ScrollArea>
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsReviewDialogOpen(false)}>Batal</Button>
                <Button onClick={handleConfirmImport}>Konfirmasi & Impor {importedProducts.length} Produk</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
    </>
  );
}

    