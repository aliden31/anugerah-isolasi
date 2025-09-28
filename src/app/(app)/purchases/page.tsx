
"use client";

import * as React from "react";
import { X, Plus, Minus } from "lucide-react";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
  writeBatch,
  doc,
} from "firebase/firestore";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import type { Product, Supplier } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

type PurchaseItem = Product & { quantity: number };

export default function PurchasesPage() {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [suppliers, setSuppliers] = React.useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [cart, setCart] = React.useState<PurchaseItem[]>([]);
  const [selectedSupplierId, setSelectedSupplierId] = React.useState("");
  const [selectedProductId, setSelectedProductId] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const { toast } = useToast();

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const productsSnapshot = await getDocs(collection(db, "products"));
      const productsData = productsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[];
      setProducts(productsData);

      const suppliersSnapshot = await getDocs(collection(db, "suppliers"));
      const suppliersData = suppliersSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Supplier[];
      setSuppliers(suppliersData);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast({
        title: "Error",
        description: "Gagal memuat data produk atau supplier.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddToCart = (productId: string) => {
    if (!productId) return;
    
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === productId);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    
    setSelectedProductId("");
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const subtotal = cart.reduce(
    (acc, item) => acc + item.purchasePrice * item.quantity,
    0
  );
  const total = subtotal;

  const processPurchase = async () => {
    if (cart.length === 0 || !selectedSupplierId) {
        toast({
            title: "Error",
            description: "Silakan pilih supplier dan tambahkan produk.",
            variant: "destructive",
        });
        return;
    }
    
    const supplier = suppliers.find(s => s.id === selectedSupplierId);
    if (!supplier) {
        toast({ title: "Error", description: "Supplier tidak ditemukan.", variant: "destructive" });
        return;
    }

    try {
        const batch = writeBatch(db);

        const purchaseItems = cart.map(item => {
            const productRef = doc(db, "products", item.id);
            batch.update(productRef, { stock: item.stock + item.quantity });
            return {
                productId: item.id,
                productName: item.name,
                quantity: item.quantity,
                purchasePrice: item.purchasePrice
            }
        });
        
        const purchasesRef = collection(db, "purchases");
        addDoc(purchasesRef, {
            supplierId: supplier.id,
            supplierName: supplier.name,
            items: purchaseItems,
            subtotal,
            total,
            date: serverTimestamp(),
            notes
        });
        
        await batch.commit();

        toast({
            title: "Pembelian Berhasil",
            description: "Pembelian telah berhasil dicatat dan stok diperbarui.",
        });
        setCart([]);
        setSelectedSupplierId("");
        setNotes("");
        fetchData(); 
    } catch (error) {
        console.error("Error processing purchase: ", error);
        toast({
            title: "Error Pembelian",
            description: "Terjadi kesalahan saat memproses pembelian.",
            variant: "destructive",
        });
    }
  };


  return (
    <div className="grid gap-4 md:grid-cols-3 md:gap-8">
      <div className="md:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Catat Pembelian Baru</CardTitle>
            <CardDescription>
              Pilih supplier dan tambahkan produk yang dibeli.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
             <div className="grid gap-2">
              <Label htmlFor="supplier-select">Pilih Supplier</Label>
              {isLoading ? <Skeleton className="h-10 w-full" /> : (
                <Select onValueChange={setSelectedSupplierId} value={selectedSupplierId}>
                    <SelectTrigger id="supplier-select">
                    <SelectValue placeholder="Pilih supplier..." />
                    </SelectTrigger>
                    <SelectContent>
                    {suppliers.map((supplier) => (
                        <SelectItem key={supplier.id} value={supplier.id}>
                        {supplier.name}
                        </SelectItem>
                    ))}
                    </SelectContent>
                </Select>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="product-select">Tambah Produk</Label>
              {isLoading ? <Skeleton className="h-10 w-full" /> : (
                <Select onValueChange={handleAddToCart} value={selectedProductId} disabled={!selectedSupplierId}>
                    <SelectTrigger id="product-select">
                    <SelectValue placeholder="Cari atau pilih produk..." />
                    </SelectTrigger>
                    <SelectContent>
                    {products.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                        {product.name} (Stok: {product.stock})
                        </SelectItem>
                    ))}
                    </SelectContent>
                </Select>
              )}
            </div>
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produk</TableHead>
                    <TableHead className="w-[120px]">Kuantitas</TableHead>
                    <TableHead className="text-right">Harga Beli</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="w-[40px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cart.length > 0 ? (
                    cart.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">
                          {item.name}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <Input
                              type="number"
                              value={item.quantity}
                              onChange={(e) =>
                                updateQuantity(
                                  item.id,
                                  parseInt(e.target.value) || 0
                                )
                              }
                              className="h-8 w-14 text-center"
                            />
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          Rp {item.purchasePrice.toLocaleString("id-ID")}
                        </TableCell>
                        <TableCell className="text-right">
                          Rp{" "}
                          {(item.purchasePrice * item.quantity).toLocaleString(
                            "id-ID"
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <X className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-10 text-center text-muted-foreground"
                      >
                        Belum ada produk yang ditambahkan
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          </CardContent>
        </Card>
      </div>
      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Ringkasan Pembelian</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex justify-between font-semibold text-lg">
              <span>Total</span>
              <span>Rp {total.toLocaleString("id-ID")}</span>
            </div>
             <div className="grid gap-2">
                <Label htmlFor="notes">Catatan (Opsional)</Label>
                <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Misal: Nomor faktur dari supplier..." />
             </div>
          </CardContent>
          <CardFooter>
             <Button size="lg" className="w-full" disabled={cart.length === 0 || !selectedSupplierId} onClick={processPurchase}>
                Simpan Pembelian
              </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

    