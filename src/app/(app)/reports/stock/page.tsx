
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
import products from "@/lib/data/static/products.json";
import type { Product } from "@/lib/data";

export default function StockReportPage() {
  const formatCurrency = (amount: number) => `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;

  const totalProducts = products.length;
  const totalStock = products.reduce((acc, p) => acc + (p.stock || 0), 0);
  const totalInventoryValue = products.reduce((acc, p) => acc + (p.stock || 0) * (p.purchasePrice || 0), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Laporan Stok Persediaan</CardTitle>
        <CardDescription>
          Tinjauan mendetail tentang tingkat persediaan dan nilainya.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Produk</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead className="text-right">Stok Saat Ini</TableHead>
              <TableHead className="text-right">Harga Modal</TableHead>
              <TableHead className="text-right">Nilai Persediaan</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length > 0 ? (
              products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.sku || "-"}</TableCell>
                  <TableCell className="text-right">{product.stock}</TableCell>
                  <TableCell className="text-right">{formatCurrency(product.purchasePrice)}</TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(product.stock * product.purchasePrice)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  Belum ada produk.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 border-t p-6">
        <h3 className="font-semibold">Ringkasan Persediaan</h3>
        <div className="text-sm text-muted-foreground">
          <p>Total Produk: <strong>{totalProducts}</strong></p>
          <p>Total Unit Stok: <strong>{totalStock.toLocaleString("id-ID")}</strong></p>
          <p>Total Nilai Persediaan: <strong>{formatCurrency(totalInventoryValue)}</strong></p>
        </div>
      </CardFooter>
    </Card>
  );
}
