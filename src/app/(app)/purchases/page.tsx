
import { X, Plus, Minus } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";

// Data statis
import products from "@/lib/data/static/products.json";
import suppliers from "@/lib/data/static/suppliers.json";

export default function PurchasesPage() {
  const cart: any[] = [];
  const total = 0;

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
              <Select disabled>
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
            </div>
            <div className="grid gap-2">
              <Label htmlFor="product-select">Tambah Produk</Label>
              <Select disabled>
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
                              disabled
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <Input
                              type="number"
                              value={item.quantity}
                              className="h-8 w-14 text-center"
                              readOnly
                            />
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-6 w-6"
                              disabled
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
                            disabled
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
                <Textarea id="notes" placeholder="Misal: Nomor faktur dari supplier..." readOnly />
             </div>
          </CardContent>
          <CardFooter>
             <Button size="lg" className="w-full" disabled>
                Simpan Pembelian
              </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
