
import { Search, Undo2, Plus, Minus } from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Sale } from "@/lib/data";

export default function ReturnsPage() {
  const originalSale: Sale | null = null;
  const returnCart: any[] = [];
  const totalRefund = 0;
  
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
              disabled
            />
            <Button disabled>
              <Search className="mr-2 h-4 w-4" /> Cari
            </Button>
          </div>
        </CardContent>
      </Card>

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
                                disabled
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <Input
                                type="number"
                                value={item.returnQuantity}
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
              <Button disabled size="lg">
                  Proses Retur
              </Button>
          </CardFooter>
        </Card>
      )}

      {!originalSale && (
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
