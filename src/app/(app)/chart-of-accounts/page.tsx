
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
import accounts from "@/lib/data/static/chart-of-accounts.json";
import type { ChartOfAccount } from "@/lib/data";

export default function ChartOfAccountsPage() {
  const sortedAccounts = (accounts as ChartOfAccount[]).sort((a,b) => (a.code > b.code) ? 1 : -1)

  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle>Bagan Akun (Chart of Account)</CardTitle>
            <CardDescription>
              Kelola daftar akun untuk pencatatan transaksi keuangan.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" className="h-8 gap-1" disabled>
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Tambah Akun
                </span>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kode</TableHead>
              <TableHead>Nama Akun</TableHead>
              <TableHead>Tipe Akun</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedAccounts.length > 0 ? (
              sortedAccounts.map((account) => (
                <TableRow key={account.id}>
                  <TableCell className="font-mono">{account.code}</TableCell>
                  <TableCell className="font-medium">{account.name}</TableCell>
                  <TableCell>{account.type}</TableCell>
                  <TableCell>
                    {/* Actions are disabled in static mode */}
                  </TableCell>
                </TableRow>
              ))
            ) : (
                <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                        Tidak ada akun.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter>
        <div className="text-xs text-muted-foreground">
          Menampilkan <strong>{sortedAccounts.length}</strong> dari <strong>{sortedAccounts.length}</strong> akun
        </div>
      </CardFooter>
    </Card>
    </>
  );
}
