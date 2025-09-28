
"use client";

import * as React from "react";
import { PlusCircle, MoreHorizontal, Trash2, Edit } from "lucide-react";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";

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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { Expense } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

type ExpenseFormData = Omit<Expense, "id" | "createdAt" | "date"> & { date: string };


export default function ExpensesPage() {
  const [expenses, setExpenses] = React.useState<Expense[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isAddEditDialogOpen, setIsAddEditDialogOpen] = React.useState(false);
  const [editingExpense, setEditingExpense] = React.useState<Expense | null>(null);
  const [formData, setFormData] = React.useState<ExpenseFormData>({
    name: "",
    amount: 0,
    date: format(new Date(), "yyyy-MM-dd"),
  });
  const { toast } = useToast();

  const fetchExpenses = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const q = query(collection(db, "expenses"), orderBy("date", "desc"));
      const querySnapshot = await getDocs(q);
      const expensesData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        date: doc.data().date instanceof Date ? doc.data().date : doc.data().date?.toDate(),
      })) as Expense[];
      setExpenses(expensesData);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      toast({
        title: "Error",
        description: "Gagal memuat data pengeluaran.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: type === 'number' ? Number(value) : value,
    }));
  };

  const handleFormSubmit = async () => {
    if (!formData.name || formData.amount <= 0 || !formData.date) {
      toast({
        title: "Error",
        description: "Nama, Jumlah, dan Tanggal tidak boleh kosong.",
        variant: "destructive",
      });
      return;
    }

    try {
      const dataToSave = {
        name: formData.name,
        amount: formData.amount,
        date: new Date(formData.date),
      };

      if (editingExpense) {
        const expenseRef = doc(db, "expenses", editingExpense.id);
        await updateDoc(expenseRef, dataToSave);
        toast({
          title: "Sukses",
          description: "Pengeluaran berhasil diperbarui.",
        });
      } else {
        await addDoc(collection(db, "expenses"), {
          ...dataToSave,
          createdAt: serverTimestamp(),
        });
        toast({
          title: "Sukses",
          description: "Pengeluaran baru berhasil ditambahkan.",
        });
      }
      await fetchExpenses();
      setIsAddEditDialogOpen(false);
      setEditingExpense(null);
    } catch (error) {
      console.error("Error saving expense:", error);
      toast({
        title: "Error",
        description: "Gagal menyimpan pengeluaran.",
        variant: "destructive",
      });
    }
  };

  const openAddDialog = () => {
    setEditingExpense(null);
    setFormData({ 
        name: "", 
        amount: 0, 
        date: format(new Date(), "yyyy-MM-dd") 
    });
    setIsAddEditDialogOpen(true);
  };

  const openEditDialog = (expense: Expense) => {
    setEditingExpense(expense);
    setFormData({
      name: expense.name,
      amount: expense.amount,
      date: format(expense.date, "yyyy-MM-dd"),
    });
    setIsAddEditDialogOpen(true);
  };
  
  const handleDeleteExpense = async (expenseId: string) => {
    try {
        await deleteDoc(doc(db, "expenses", expenseId));
        toast({
            title: "Sukses",
            description: "Pengeluaran berhasil dihapus.",
        });
        await fetchExpenses();
    } catch (error) {
        console.error("Error deleting expense:", error);
        toast({
            title: "Error",
            description: "Gagal menghapus pengeluaran.",
            variant: "destructive",
        });
    }
  };

  const formatDate = (date: Date) => {
    if (!date) return 'Tanggal tidak valid';
    return format(date, "eeee, d MMMM yyyy", { locale: id });
  };

  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Manajemen Pengeluaran</CardTitle>
            <CardDescription>
              Catat dan visualisasikan semua pengeluaran toko Anda.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Dialog open={isAddEditDialogOpen} onOpenChange={setIsAddEditDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="h-8 gap-1" onClick={openAddDialog}>
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Tambah Pengeluaran
                  </span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>{editingExpense ? "Edit Pengeluaran" : "Tambah Pengeluaran Baru"}</DialogTitle>
                  <DialogDescription>
                    {editingExpense ? "Edit detail pengeluaran." : "Isi detail pengeluaran baru di sini."} Klik simpan jika sudah selesai.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="date" className="text-right">Tanggal</Label>
                    <Input id="date" type="date" value={formData.date} onChange={handleInputChange} className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Keterangan</Label>
                    <Input id="name" value={formData.name} onChange={handleInputChange} className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="amount" className="text-right">Jumlah (Rp)</Label>
                    <Input id="amount" type="number" value={formData.amount} onChange={handleInputChange} className="col-span-3" />
                  </div>
                </div>
                <DialogFooter>
                    <Button type="submit" onClick={handleFormSubmit}>Simpan</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tanggal</TableHead>
              <TableHead>Keterangan</TableHead>
              <TableHead className="text-right">Jumlah</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-3/4" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24 ml-auto" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))
            ) : expenses.length > 0 ? (
              expenses.map((expense) => (
                <TableRow key={expense.id}>
                  <TableCell className="font-medium">{formatDate(expense.date)}</TableCell>
                  <TableCell>{expense.name}</TableCell>
                  <TableCell className="text-right">Rp {expense.amount.toLocaleString("id-ID")}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => openEditDialog(expense)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <Trash2 className="mr-2 h-4 w-4 text-destructive" />
                                    <span className="text-destructive">Delete</span>
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Anda yakin?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Tindakan ini tidak dapat dibatalkan. Ini akan menghapus data pengeluaran secara permanen.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteExpense(expense.id)}>Lanjutkan</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
                <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                        Tidak ada pengeluaran.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter>
        <div className="text-xs text-muted-foreground">
          Menampilkan <strong>{expenses.length}</strong> dari <strong>{expenses.length}</strong> pengeluaran
        </div>
      </CardFooter>
    </Card>
    </>
  );
}
