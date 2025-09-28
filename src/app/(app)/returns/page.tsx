
"use client";

import * as React from "react";
import { Search, Undo2, Plus, Minus, X } from "lucide-react";
import { db } from "@/lib/firebase";
import {
  doc,
  getDoc,
  addDoc,
  collection,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { Sale, Product } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type ReturnItem = Sale["items"][0] & { returnQuantity: number };

export default function ReturnsPage() {
  const [saleId, setSaleId] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [originalSale, setOriginalSale] = React.useState<Sale | null>(null);
  const [returnCart, setReturnCart] = React.useState<ReturnItem[]>([]);
  const { toast } = useToast();

  const handleSearchSale = async () => {
    if (!saleId) {
      toast({
        title: "Error",
        description: "Silakan masukkan ID Penjualan.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setOriginalSale(null);
    setReturnCart([]);

    try {
      const saleRef = doc(db, "sales", saleId);
      const saleSnap = await getDoc(saleRef);

      if (saleSnap.exists()) {
        const saleData = { id: saleSnap.id, ...saleSnap.data() } as Sale;
        setOriginalSale(saleData);
        setReturnCart(saleData.items.map(item => ({...item, returnQuantity: 0})));
        toast({
          title: "Penjualan Ditemukan",
          description: `Detail untuk penjualan ID ${saleId} ditampilkan.`,
        });
      } else {
        toast({
          title: "Tidak Ditemukan",
          description: `Tidak ada penjualan yang ditemukan dengan ID ${saleId}.`,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error searching for sale:", error);
      toast({
        title: "Error",
        description: "Gagal mencari data penjualan.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateReturnQuantity = (productId: string, quantity: number) => {
    setReturnCart(prevCart => {
      const itemToUpdate = prevCart.find(item => item.productId === productId);
      // Ensure quantity does not exceed original quantity
      if (itemToUpdate && quantity > itemToUpdate.quantity) {
        toast({
          title: "Kuantitas Melebihi Batas",
          description: `Anda tidak bisa meretur lebih dari ${itemToUpdate.quantity} item.`,
          variant: "destructive",
        });
        return prevCart;
      }
       if (quantity < 0) {
        return prevCart;
      }
      return prevCart.map(item =>
        item.productId === productId ? { ...item, returnQuantity: quantity } : item
      );
    });
  };
  
  const itemsToReturn = returnCart.filter(item => item.returnQuantity > 0);
  const totalRefund = itemsToReturn.reduce(
    (acc, item) => acc + item.sellingPrice * item.returnQuantity,
    0
  );

  const processReturn = async () => {
    if (itemsToReturn.length === 0 || !originalSale) {
      toast({
        title: "Error",
        description: "Tidak ada item yang dipilih untuk diretur.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
        const batch = writeBatch(db);

        // Prepare return document
        const returnData = {
            originalSaleId: originalSale.id,
            date: serverTimestamp(),
            items: itemsToReturn.map(item => ({
                productId: item.productId,
                productName: item.productName,
                quantity: item.returnQuantity,
                refundAmount: item.sellingPrice * item.returnQuantity
            })),
            totalRefund: totalRefund,
        };

        const returnRef = doc(collection(db, "returns"));
        batch.set(returnRef, returnData);

        // Update stock for each returned item
        for (const item of itemsToReturn) {
            const productRef = doc(db, "products", item.productId);
            const productSnap = await getDoc(productRef);
            if (productSnap.exists()) {
                const currentStock = productSnap.data().stock || 0;
                batch.update(productRef, { stock: currentStock + item.returnQuantity });
            }
        }
        
        await batch.commit();
        
        toast({
            title: "Retur Berhasil",
            description: `Retur telah diproses. Total refund: Rp ${totalRefund.toLocaleString("id-ID")}`
        });

        // Reset state
        setSaleId("");
        setOriginalSale(null);
        setReturnCart([]);

    } catch (error) {
        console.error("Error processing return:", error);
        toast({
            title: "Error",
            description: "Gagal memproses retur.",
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  }


  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Proses Retur Pelanggan</CardTitle>
          <CardDescription>
            Masukkan ID Penjualan dari struk untuk memulai proses retur.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex max-w-sm items-center space-x-2">
            <Input
              type="text"
              placeholder="ID Penjualan..."
              value={saleId}
              onChange={(e) => setSaleId(e.target.value)}
              disabled={isLoading}
            />
            <Button onClick={handleSearchSale} disabled={isLoading}>
              <Search className="mr-2 h-4 w-4" /> Cari
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoading && <Skeleton className="h-64 w-full" />}

      {originalSale && (
        <Card>
          <CardHeader>
            <CardTitle>Detail Penjualan</CardTitle>
            <CardDescription>Pilih produk dan kuantitas yang akan diretur.</CardDescription>
          </CardHeader>
          <CardContent>
             <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produk</TableHead>
                    <TableHead className="hidden sm:table-cell">Harga Satuan</TableHead>
                    <TableHead className="hidden sm:table-cell">Kuantitas Dibeli</TableHead>
                    <TableHead className="w-[150px] sm:w-[200px]">Kuantitas Retur</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {returnCart.map((item) => (
                      <TableRow key={item.productId}>
                        <TableCell className="font-medium">{item.productName}</TableCell>
                        <TableCell className="hidden sm:table-cell">Rp {item.sellingPrice.toLocaleString("id-ID")}</TableCell>
                        <TableCell className="hidden sm:table-cell">{item.quantity}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => updateReturnQuantity(item.productId, item.returnQuantity - 1)}
                                disabled={item.returnQuantity <= 0}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <Input
                                type="number"
                                value={item.returnQuantity}
                                onChange={(e) => updateReturnQuantity(item.productId, parseInt(e.target.value) || 0)}
                                className="h-8 w-14 text-center"
                                max={item.quantity}
                                min={0}
                              />
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => updateReturnQuantity(item.productId, item.returnQuantity + 1)}
                                disabled={item.returnQuantity >= item.quantity}
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                        </TableCell>
                      </TableRow>
                  ))}
                </TableBody>
              </Table>
          </CardContent>
          <CardFooter className="flex-col items-end gap-4">
              <Separator />
              <div className="flex justify-between w-full text-lg font-semibold">
                  <span>Total Refund</span>
                  <span>Rp {totalRefund.toLocaleString("id-ID")}</span>
              </div>
              <Button onClick={processReturn} disabled={isLoading || itemsToReturn.length === 0} size="lg">
                  Proses Retur
              </Button>
          </CardFooter>
        </Card>
      )}

      {!isLoading && !originalSale && (
         <Card className="flex flex-col items-center justify-center gap-4 p-10 text-center">
            <Undo2 className="h-16 w-16 text-muted-foreground" />
            <h3 className="text-xl font-semibold">Mulai Proses Retur</h3>
            <p className="text-muted-foreground">
            Cari ID Penjualan untuk melihat detail transaksi dan memulai proses pengembalian.
            </p>
        </Card>
      )}
    </div>
  );
}

    