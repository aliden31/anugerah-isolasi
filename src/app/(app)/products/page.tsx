
import { PlusCircle, File, Upload } from "lucide-react";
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
import productsData from "@/lib/data/static/products.json";
import type { Product } from "@/lib/data";

const products = (productsData as Product[]).sort((a,b) => (a.name > b.name) ? 1 : -1);

export default function ProductsPage() {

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
            <Button size="sm" variant="outline" className="h-8 gap-1" disabled>
                <Upload className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Import
                </span>
            </Button>
            <Button size="sm" variant="outline" className="h-8 gap-1" disabled>
              <File className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Export
              </span>
            </Button>
            <Button size="sm" className="h-8 gap-1" disabled>
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Tambah Produk
                </span>
            </Button>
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
            {products.length > 0 ? (
              products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="hidden md:table-cell">{product.sku || '-'}</TableCell>
                  <TableCell className="hidden lg:table-cell">{product.barcode || '-'}</TableCell>
                  <TableCell className="hidden sm:table-cell">{product.category || '-'}</TableCell>
                  <TableCell>{product.stock}</TableCell>
                  <TableCell>Rp {product.sellingPrice.toLocaleString("id-ID")}</TableCell>
                  <TableCell>
                    {/* Actions disabled in static mode */}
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
    </>
  );
}
