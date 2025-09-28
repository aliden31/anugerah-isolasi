
"use client";

import * as React from "react";
import { PlusCircle, ArrowDownLeft, ArrowUpRight, MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
  query,
  where,
  orderBy,
  runTransaction,
  deleteDoc,
  writeBatch,
} from "firebase/firestore";
import { format } from "date-fns";
import { id } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { ChartOfAccount, CashTransaction } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";

type TransactionFormData = {
  id?: string;
  type: 'income' | 'expense';
  cashBankAccountId: string;
  linkedAccountId: string;
  date: string;
  description: string;
  amount: number;
};

export default function CashBankPage() {
  const [accounts, setAccounts] = React.useState<ChartOfAccount[]>([]);
  const [allCoa, setAllCoa] = React.useState<ChartOfAccount[]>([]);
  const [transactions, setTransactions] = React.useState<CashTransaction[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [editingTransaction, setEditingTransaction] = React.useState<CashTransaction | null>(null);
  const [transactionType, setTransactionType] = React.useState<'income' | 'expense'>('income');
  const [formData, setFormData] = React.useState<TransactionFormData>({
    type: 'income',
    cashBankAccountId: '',
    linkedAccountId: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    description: '',
    amount: 0,
  });
  const { toast } = useToast();

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const cashBankQuery = query(collection(db, "chartOfAccounts"), where("type", "==", "Kas & Bank"), orderBy("code"));
      const cashBankSnapshot = await getDocs(cashBankQuery);
      const accountsData = cashBankSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as ChartOfAccount[];
      setAccounts(accountsData);

      const allCoaSnapshot = await getDocs(query(collection(db, "chartOfAccounts"), orderBy("code")));
      const allCoaData = allCoaSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as ChartOfAccount);
      setAllCoa(allCoaData);
      
      const transactionsQuery = query(collection(db, "cashTransactions"), orderBy("date", "desc"));
      const transactionsSnapshot = await getDocs(transactionsQuery);
      const transactionsData = transactionsSnapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data(), 
        date: doc.data().date.toDate() 
      })) as CashTransaction[];
      setTransactions(transactionsData);

    } catch (error) {
      console.error("Error fetching data:", error);
      toast({ title: "Error", description: "Gagal memuat data.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value, type } = e.target;
    setFormData((prev) => ({ ...prev, [id]: type === 'number' ? Number(value) : value }));
  };

  const handleSelectChange = (id: string, value: string) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const openDialog = (type: 'income' | 'expense', transaction: CashTransaction | null = null) => {
    setTransactionType(type);
    setEditingTransaction(transaction);
    if (transaction) {
      setFormData({
        id: transaction.id,
        type: transaction.type,
        cashBankAccountId: transaction.cashBankAccountId,
        linkedAccountId: transaction.linkedAccountId,
        date: format(new Date(transaction.date), 'yyyy-MM-dd'),
        description: transaction.description,
        amount: transaction.amount,
      });
    } else {
      setFormData({
        type: type,
        cashBankAccountId: '',
        linkedAccountId: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        description: '',
        amount: 0,
      });
    }
    setIsDialogOpen(true);
  };
  
  const handleFormSubmit = async () => {
    if (!formData.cashBankAccountId || !formData.linkedAccountId || formData.amount <= 0) {
        toast({ title: "Error", description: "Harap isi semua field yang diperlukan.", variant: "destructive" });
        return;
    }

    try {
        const amount = formData.amount;
        const cashBankAccountRef = doc(db, "chartOfAccounts", formData.cashBankAccountId);
        const linkedAccount = allCoa.find(a => a.id === formData.linkedAccountId);
        const cashBankAccount = allCoa.find(a => a.id === formData.cashBankAccountId);

        if (!linkedAccount || !cashBankAccount) {
          toast({ title: "Error", description: "Akun tidak valid.", variant: "destructive" });
          return;
        }

        if (editingTransaction) {
            // Reversal logic for edit
            await runTransaction(db, async (transaction) => {
                const oldCashBankAccountRef = doc(db, "chartOfAccounts", editingTransaction.cashBankAccountId);
                const oldCashBankAccountSnap = await transaction.get(oldCashBankAccountRef);
                if (!oldCashBankAccountSnap.exists()) throw "Akun lama tidak ditemukan!";
                
                const oldBalance = oldCashBankAccountSnap.data().balance || 0;
                const reversedAmount = editingTransaction.type === 'income' ? -editingTransaction.amount : editingTransaction.amount;
               
                // If the account is the same, do the reversal and new update on the same ref
                if (editingTransaction.cashBankAccountId === formData.cashBankAccountId) {
                    const newAmount = formData.type === 'income' ? amount : -amount;
                    transaction.update(cashBankAccountRef, { balance: oldBalance + reversedAmount + newAmount });
                } else {
                    // If account changed, reverse old one, update new one
                    const newCashBankAccountSnap = await transaction.get(cashBankAccountRef);
                    if (!newCashBankAccountSnap.exists()) throw "Akun baru tidak ditemukan!";
                    const newBalance = newCashBankAccountSnap.data().balance || 0;
                    const newAmount = formData.type === 'income' ? amount : -amount;
                    
                    transaction.update(oldCashBankAccountRef, { balance: oldBalance + reversedAmount });
                    transaction.update(cashBankAccountRef, { balance: newBalance + newAmount });
                }

                // Update transaction document
                const transactionRef = doc(db, "cashTransactions", editingTransaction.id);
                transaction.update(transactionRef, {
                    ...formData,
                    date: new Date(formData.date),
                    linkedAccountName: linkedAccount?.name,
                    cashBankAccountName: cashBankAccount?.name,
                });
            });
            toast({ title: "Sukses", description: "Transaksi berhasil diperbarui." });
        } else {
            // New transaction
            await runTransaction(db, async (transaction) => {
                const cashBankAccountSnap = await transaction.get(cashBankAccountRef);
                if (!cashBankAccountSnap.exists()) throw "Akun Kas/Bank tidak ditemukan!";
                
                const currentBalance = cashBankAccountSnap.data().balance || 0;
                const newBalance = formData.type === 'income' ? currentBalance + amount : currentBalance - amount;
                transaction.update(cashBankAccountRef, { balance: newBalance });
                
                const newTransactionData = {
                  ...formData,
                  date: new Date(formData.date),
                  createdAt: serverTimestamp(),
                  linkedAccountName: linkedAccount.name,
                  cashBankAccountName: cashBankAccount.name,
                };
                delete newTransactionData.id;


                const newTransactionRef = doc(collection(db, "cashTransactions"));
                transaction.set(newTransactionRef, newTransactionData);
            });
            toast({ title: "Sukses", description: "Transaksi baru berhasil dicatat." });
        }

        await fetchData();
        setIsDialogOpen(false);
    } catch (error) {
        console.error("Error saving transaction:", error);
        toast({ title: "Error", description: `Gagal menyimpan transaksi: ${error}`, variant: "destructive" });
    }
  };

  const handleDeleteTransaction = async (tx: CashTransaction) => {
    try {
        await runTransaction(db, async(transaction) => {
            const transactionRef = doc(db, "cashTransactions", tx.id);
            const cashBankAccountRef = doc(db, "chartOfAccounts", tx.cashBankAccountId);
            
            const cashBankAccountSnap = await transaction.get(cashBankAccountRef);
            if (!cashBankAccountSnap.exists()) throw "Akun Kas/Bank tidak ditemukan!";
            
            const currentBalance = cashBankAccountSnap.data().balance || 0;
            const reversalAmount = tx.type === 'income' ? -tx.amount : tx.amount;
            const newBalance = currentBalance + reversalAmount;

            transaction.update(cashBankAccountRef, { balance: newBalance });
            transaction.delete(transactionRef);
        });

        toast({ title: "Sukses", description: "Transaksi berhasil dihapus." });
        await fetchData();
    } catch (error) {
        console.error("Error deleting transaction:", error);
        toast({ title: "Error", description: "Gagal menghapus transaksi.", variant: "destructive" });
    }
  };
  
  const formatCurrency = (amount?: number) => `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
  const formatDate = (date: Date) => format(date, "d MMM yyyy", { locale: id });
  const incomeAccounts = allCoa.filter(a => a.type.includes("Pendapatan"));
  const expenseAccounts = allCoa.filter(a => a.type.includes("Beban") || a.type.includes("Harga Pokok"));


  return (
    <div className="grid gap-6">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{editingTransaction ? 'Edit' : 'Catat'} {transactionType === 'income' ? 'Penerimaan' : 'Pengeluaran'}</DialogTitle>
                    <DialogDescription>Isi detail transaksi di bawah ini.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="cashBankAccountId" className="text-right">Akun Kas/Bank</Label>
                        <Select value={formData.cashBankAccountId} onValueChange={(v) => handleSelectChange('cashBankAccountId', v)}>
                            <SelectTrigger id="cashBankAccountId" className="col-span-3"><SelectValue placeholder="Pilih akun" /></SelectTrigger>
                            <SelectContent>{accounts.map(acc => <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="linkedAccountId" className="text-right">{transactionType === 'income' ? 'Dari Akun' : 'Untuk Akun'}</Label>
                        <Select value={formData.linkedAccountId} onValueChange={(v) => handleSelectChange('linkedAccountId', v)}>
                            <SelectTrigger id="linkedAccountId" className="col-span-3"><SelectValue placeholder="Pilih akun" /></SelectTrigger>
                            <SelectContent>
                                {(transactionType === 'income' ? incomeAccounts : expenseAccounts).map(acc => <SelectItem key={acc.id} value={acc.id}>{acc.code} - {acc.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="date" className="text-right">Tanggal</Label>
                        <Input id="date" type="date" value={formData.date} onChange={handleInputChange} className="col-span-3" />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="amount" className="text-right">Jumlah</Label>
                        <Input id="amount" type="number" value={formData.amount} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="description" className="text-right">Deskripsi</Label>
                        <Textarea id="description" value={formData.description} onChange={handleInputChange} className="col-span-3" />
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={handleFormSubmit}>Simpan Transaksi</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        
        <Card>
            <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <CardTitle>Kas & Bank</CardTitle>
                    <CardDescription>Kelola semua akun kas dan bank Anda.</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                     <Button size="sm" className="h-8 gap-1" onClick={() => openDialog('income')}>
                        <ArrowDownLeft className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Catat Penerimaan</span>
                    </Button>
                     <Button size="sm" className="h-8 gap-1" onClick={() => openDialog('expense')}>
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
                        {isLoading ? Array.from({ length: 3 }).map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-32 ml-auto" /></TableCell>
                            </TableRow>
                        )) : accounts.length > 0 ? accounts.map((account) => (
                            <TableRow key={account.id}>
                                <TableCell className="font-mono">{account.code}</TableCell>
                                <TableCell className="font-medium">{account.name}</TableCell>
                                <TableCell className="text-right font-medium">{formatCurrency(account.balance)}</TableCell>
                            </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={3} className="h-24 text-center">
                                    Tidak ada akun "Kas & Bank". Buat di Bagan Akun.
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
                        {isLoading ? Array.from({ length: 5 }).map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-32" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                                <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-28 ml-auto" /></TableCell>
                                <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                            </TableRow>
                        )) : transactions.length > 0 ? transactions.map((tx) => (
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
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button aria-haspopup="true" size="icon" variant="ghost">
                                                <MoreHorizontal className="h-4 w-4" />
                                                <span className="sr-only">Toggle menu</span>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => openDialog(tx.type, tx)}>
                                                <Edit className="mr-2 h-4 w-4" /> Edit
                                            </DropdownMenuItem>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive">
                                                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                    </DropdownMenuItem>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Anda yakin?</AlertDialogTitle>
                                                        <AlertDialogDescription>Tindakan ini akan menghapus transaksi dan mengembalikan saldo akun. Ini tidak dapat dibatalkan.</AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDeleteTransaction(tx)}>Lanjutkan</AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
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

    

    