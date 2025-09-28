
import { PlusCircle } from "lucide-react";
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
import suppliers from "@/lib/data/static/suppliers.json";
import type { Supplier } from "@/lib/data";


export default function SuppliersPage() {
  const sortedSuppliers = (suppliers as Supplier[]).sort((a,b) => (a.name > b.name) ? 1 : -1);

  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle>Supplier</CardTitle>
            <CardDescription>
              Kelola data supplier Anda.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" className="h-8 gap-1" disabled>
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Tambah Supplier
                </span>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead className="hidden sm:table-cell">Telepon</TableHead>
              <TableHead className="hidden md:table-cell">Email</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedSuppliers.length > 0 ? (
              sortedSuppliers.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell className="font-medium">
                    {supplier.name}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{supplier.phone || '-'}</TableCell>
                  <TableCell className="hidden md:table-cell">{supplier.email || '-'}</TableCell>
                  <TableCell>
                    {/* Actions disabled in static mode */}
                  </TableCell>
                </TableRow>
              ))
            ) : (
                <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                        Tidak ada supplier.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter>
        <div className="text-xs text-muted-foreground">
          Menampilkan <strong>{sortedSuppliers.length}</strong> dari <strong>{sortedSuppliers.length}</strong> supplier
        </div>
      </CardFooter>
    </Card>
    </>
  );
}
