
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
import customers from "@/lib/data/static/customers.json";

export default function CustomersPage() {

  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle>Pelanggan</CardTitle>
            <CardDescription>
              Kelola data pelanggan Anda.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
                <Button size="sm" className="h-8 gap-1" disabled>
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Tambah Pelanggan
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
            {customers.length > 0 ? (
              customers.map((customer) => (
                <TableRow key={customer.id} >
                  <TableCell className="font-medium">
                     {customer.name}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{customer.phone || '-'}</TableCell>
                  <TableCell className="hidden md:table-cell">{customer.email || '-'}</TableCell>
                  <TableCell>
                    {/* Actions disabled in static mode */}
                  </TableCell>
                </TableRow>
              ))
            ) : (
                <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                        Tidak ada pelanggan.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter>
        <div className="text-xs text-muted-foreground">
          Menampilkan <strong>{customers.length}</strong> dari <strong>{customers.length}</strong> pelanggan
        </div>
      </CardFooter>
    </Card>
    </>
  );
}
