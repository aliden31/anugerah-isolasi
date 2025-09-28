
"use client";

import * as React from "react";
import {
  X,
  Plus,
  Minus,
  Wallet,
  Landmark,
  CreditCard,
  Printer,
  ParkingSquare,
  Undo2,
  Users,
} from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import type { Product, AppSettings, FlashSale, Customer, Sale } from "@/lib/data";

// Data statis
import productsData from "@/lib/data/static/products.json";
import customersData from "@/lib/data/static/customers.json";
import flashSalesData from "@/lib/data/static/flash-sales.json";

type CartItem = Product & { quantity: number; finalPrice: number; originalPrice?: number };

export default function SalesPage() {
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = React.useState("cash");
  const [selectedProductId, setSelectedProductId] = React.useState("");
  const [selectedCustomerId, setSelectedCustomerId] = React.useState("general");
  const { toast } = useToast();

  const products = productsData as Product[];
  const customers = customersData as Customer[];
  
  const now = new Date();
  const flashSales = (flashSalesData as any[]).map(fs => ({
      ...fs,
      startDate: new Date(fs.startDate),
      endDate: new Date(fs.endDate),
  })).filter(fs => fs.startDate <= now && fs.endDate >= now);

  const settings: AppSettings = { ppnRate: 11 };

  const handleAddToCart = (productId: string) => {
    if (!productId) return;
    
    addToCart(productId);
    
    setSelectedProductId("");
  };

  const addToCart = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    if (product.stock <= 0) {
        toast({ title: "Stok Habis", description: `${product.name} tidak tersedia.`, variant: "destructive" });
        return;
    }

    const activeFlashSale = flashSales.find(fs => fs.productId === productId);
    const finalPrice = activeFlashSale ? activeFlashSale.discountPrice : product.sellingPrice;

    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === productId);
      if (existingItem) {
         if(existingItem.quantity >= product.stock) {
            toast({ title: "Stok Tidak Cukup", description: `Hanya tersedia ${product.stock} unit untuk ${product.name}.`, variant: "destructive" });
            return prevCart;
         }
        return prevCart.map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { 
          ...product, 
          quantity: 1, 
          finalPrice,
          originalPrice: activeFlashSale ? product.sellingPrice : undefined,
      }];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
     const product = products.find((p) => p.id === productId);
      if (product && quantity > product.stock) {
        toast({
          title: "Stok Tidak Cukup",
          description: `Hanya tersedia ${product.stock} unit untuk produk ini.`,
          variant: "destructive",
        });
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
    (acc, item) => acc + item.finalPrice * item.quantity,
    0
  );
  const discount = 0; // Placeholder for discount logic
  const tax = subtotal * ((settings.ppnRate || 0) / 100);
  const total = subtotal - discount + tax;


  const processPayment = async () => {
    if (cart.length === 0) return;
    
    toast({
        title: "Mode Statis",
        description: "Fungsionalitas pembayaran dinonaktifkan dalam mode statis.",
    });
  };

  return (
    <div className="grid gap-4 md:grid-cols-3 md:gap-8">
      <div className="md:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Transaksi Baru</CardTitle>
            <CardDescription>
              Pilih pelanggan dan tambahkan produk ke keranjang.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <div className="grid md:grid-cols-2 gap-4 mb-4">
               <div className="grid gap-2">
                <Label htmlFor="customer-select">Pelanggan</Label>
                    <Select onValueChange={setSelectedCustomerId} value={selectedCustomerId}>
                        <SelectTrigger id="customer-select">
                            <SelectValue placeholder="Pilih pelanggan..." />
                        </SelectTrigger>
                        <SelectContent>
                             <SelectItem value="general">
                                <div className="flex items-center gap-2">
                                    <Users className="h-4 w-4" /> Pelanggan Umum
                                </div>
                            </SelectItem>
                            {customers.map((customer) => (
                                <SelectItem key={customer.id} value={customer.id}>
                                    {customer.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
               </div>
               <div className="grid gap-2">
                <Label htmlFor="product-select">Tambah Produk</Label>
                    <Select onValueChange={handleAddToCart} value={selectedProductId}>
                        <SelectTrigger id="product-select">
                        <SelectValue placeholder="Cari atau pilih produk..." />
                        </SelectTrigger>
                        <SelectContent>
                        {products.map((product) => (
                            <SelectItem key={product.id} value={product.id} disabled={product.stock <= 0}>
                                {product.name} (Stok: {product.stock})
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
               </div>
            </div>
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produk</TableHead>
                    <TableHead className="w-[120px] sm:w-[150px]">Kuantitas</TableHead>
                    <TableHead className="text-right">Harga</TableHead>
                    <TableHead className="text-right hidden sm:table-cell">Total</TableHead>
                    <TableHead className="w-[40px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cart.length > 0 ? (
                    cart.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">
                          {item.name}
                          {item.originalPrice && <Badge variant="destructive" className="ml-2">Sale</Badge>}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 sm:gap-2">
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
                              className="h-8 w-12 sm:w-14 text-center px-1"
                              max={item.stock}
                            />
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              disabled={item.quantity >= item.stock}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {item.originalPrice && (
                             <span className="line-through text-muted-foreground text-xs mr-2">
                                Rp {item.originalPrice.toLocaleString("id-ID")}
                             </span>
                          )}
                          Rp {item.finalPrice.toLocaleString("id-ID")}
                        </TableCell>
                        <TableCell className="text-right hidden sm:table-cell">
                          Rp{" "}
                          {(item.finalPrice * item.quantity).toLocaleString(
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
                        Keranjang masih kosong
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
            <CardTitle>Ringkasan Belanja</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>Rp {subtotal.toLocaleString("id-ID")}</span>
            </div>
            <div className="flex justify-between">
              <span>Diskon</span>
              <span>- Rp {discount.toLocaleString("id-ID")}</span>
            </div>
             <div className="flex justify-between">
              <span>PPN ({settings.ppnRate || 0}%)</span>
              <span>Rp {tax.toLocaleString("id-ID")}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-semibold text-lg">
              <span>Total</span>
              <span>Rp {total.toLocaleString("id-ID")}</span>
            </div>
          </CardContent>
          <CardFooter>
            <div className="flex w-full flex-col gap-4">
              <div>
                <Label>Metode Pembayaran</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih pembayaran" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">
                      <div className="flex items-center gap-2">
                        <Wallet className="h-4 w-4" /> Tunai
                      </div>
                    </SelectItem>
                    <SelectItem value="transfer">
                      <div className="flex items-center gap-2">
                        <Landmark className="h-4 w-4" /> Transfer Bank
                      </div>
                    </SelectItem>
                    <SelectItem value="ewallet">
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4" /> E-Wallet
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button size="lg" disabled={cart.length === 0} onClick={processPayment}>
                Proses Pembayaran
              </Button>
            </div>
          </CardFooter>
        </Card>
        <Card>
          <CardContent className="grid grid-cols-3 gap-2 p-2">
             <Button variant="outline" className="flex-col h-auto">
              <Printer className="h-6 w-6 mb-1" />
              <span>Cetak Struk</span>
            </Button>
            <Button variant="outline" className="flex-col h-auto">
              <ParkingSquare className="h-6 w-6 mb-1" />
              <span>Parkir</span>
            </Button>
            <Button variant="outline" className="flex-col h-auto">
              <Undo2 className="h-6 w-6 mb-1" />
              <span>Retur</span>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
