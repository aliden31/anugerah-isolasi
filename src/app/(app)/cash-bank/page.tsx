
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import accounts from "@/lib/data/static/cash-bank-accounts.json";
import transactions from "@/lib/data/static/cash-transactions.json";

const formatCurrency = (amount?: number) => `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
const formatDate = (date: string) => format(new Date(date), "d MMM yyyy", { locale: id });

export default function CashBankPage() {
  return (
    <div className="grid gap-6">
        <Card>
            <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <CardTitle>Kas & Bank</CardTitle>
                    <CardDescription>Kelola semua akun kas dan bank Anda.</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                     <Button size="sm" className="h-8 gap-1" disabled>
                        <ArrowDownLeft className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Catat Penerimaan</span>
                    </Button>
                     <Button size="sm" className="h-8 gap-1" disabled>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Catat Pengeluaran</span>
                    </Button>
                </div>
                </div>
            </CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Kode Akun</TableHead>
                        <TableHead>Nama Akun</TableHead>
                        <TableHead className="text-right">Saldo Saat Ini</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {accounts.length > 0 ? accounts.map((account) => (
                            <TableRow key={account.id}>
                                <TableCell className="font-mono">{account.code}</TableCell>
                                <TableCell className="font-medium">{account.name}</TableCell>
                                <TableCell className="text-right font-medium">{formatCurrency(account.balance)}</TableCell>
                            </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={3} className="h-24 text-center">
                                    Tidak ada akun "Kas & Bank".
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Riwayat Transaksi</CardTitle>
                <CardDescription>Daftar transaksi penerimaan dan pengeluaran terbaru.</CardDescription>
            </CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Tanggal</TableHead>
                            <TableHead className="hidden sm:table-cell">Akun Kas/Bank</TableHead>
                            <TableHead>Deskripsi</TableHead>
                            <TableHead className="hidden md:table-cell">Tipe</TableHead>
                            <TableHead className="text-right">Jumlah</TableHead>
                            <TableHead><span className="sr-only">Actions</span></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                       {transactions.length > 0 ? transactions.map((tx) => (
                            <TableRow key={tx.id}>
                                <TableCell>{formatDate(tx.date)}</TableCell>
                                <TableCell className="hidden sm:table-cell">{tx.cashBankAccountName}</TableCell>
                                <TableCell>{tx.description}</TableCell>
                                <TableCell className="hidden md:table-cell">
                                    <span className={`px-2 py-1 text-xs rounded-full ${tx.type === 'income' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'}`}>
                                        {tx.type === 'income' ? 'Penerimaan' : 'Pengeluaran'}
                                    </span>
                                </TableCell>
                                <TableCell className="text-right font-medium">{formatCurrency(tx.amount)}</TableCell>
                                <TableCell>
                                    {/* Actions disabled in static mode */}
                                </TableCell>
                            </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                    Belum ada transaksi.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                 </Table>
            </CardContent>
        </Card>
    </div>
  );
}
