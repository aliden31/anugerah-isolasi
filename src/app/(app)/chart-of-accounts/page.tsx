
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
import type { ChartOfAccount } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type AccountFormData = Omit<ChartOfAccount, "id" | "createdAt" | "balance">;

const ACCOUNT_TYPES = [
    "Kas & Bank",
    "Akun Piutang",
    "Persediaan",
    "Aset Lancar Lainnya",
    "Aset Tetap",
    "Akumulasi Penyusutan",
    "Aset Lainnya",
    "Akun Hutang",
    "Kewajiban Jangka Panjang",
    "Ekuitas",
    "Pendapatan",
    "Harga Pokok Penjualan",
    "Beban",
    "Beban Lainnya",
    "Pendapatan Lainnya"
];

export default function ChartOfAccountsPage() {
  const [accounts, setAccounts] = React.useState<ChartOfAccount[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isAddEditDialogOpen, setIsAddEditDialogOpen] = React.useState(false);
  const [editingAccount, setEditingAccount] = React.useState<ChartOfAccount | null>(null);
  const [formData, setFormData] = React.useState<AccountFormData>({
    code: "",
    name: "",
    type: "",
    openingBalance: 0,
  });
  const { toast } = useToast();

  const fetchAccounts = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "chartOfAccounts"));
      const accountsData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
      })) as ChartOfAccount[];
      setAccounts(accountsData.sort((a,b) => (a.code > b.code) ? 1 : -1));
    } catch (error) {
      console.error("Error fetching accounts:", error);
      toast({
        title: "Error",
        description: "Gagal memuat data bagan akun.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: type === 'number' ? Number(value) : value,
    }));
  };

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, type: value }));
  };

  const handleFormSubmit = async () => {
    if (!formData.name || !formData.code || !formData.type) {
      toast({
        title: "Error",
        description: "Kode, Nama, dan Tipe Akun tidak boleh kosong.",
        variant: "destructive",
      });
      return;
    }
    
    let dataToSave: Partial<AccountFormData> & { balance?: number } = { ...formData };
    if (formData.type !== "Kas & Bank") {
        delete dataToSave.openingBalance;
    } else {
        dataToSave.balance = formData.openingBalance;
    }


    try {
      if (editingAccount) {
        const accountRef = doc(db, "chartOfAccounts", editingAccount.id);
        await updateDoc(accountRef, dataToSave);
        toast({
          title: "Sukses",
          description: "Akun berhasil diperbarui.",
        });
      } else {
        await addDoc(collection(db, "chartOfAccounts"), {
          ...dataToSave,
          createdAt: serverTimestamp(),
        });
        toast({
          title: "Sukses",
          description: "Akun baru berhasil ditambahkan.",
        });
      }
      await fetchAccounts();
      setIsAddEditDialogOpen(false);
      setEditingAccount(null);
    } catch (error) {
      console.error("Error saving account:", error);
      toast({
        title: "Error",
        description: "Gagal menyimpan akun.",
        variant: "destructive",
      });
    }
  };

  const openAddDialog = () => {
    setEditingAccount(null);
    setFormData({ code: "", name: "", type: "", openingBalance: 0 });
    setIsAddEditDialogOpen(true);
  };

  const openEditDialog = (account: ChartOfAccount) => {
    setEditingAccount(account);
    setFormData({
      code: account.code,
      name: account.name,
      type: account.type,
      openingBalance: account.openingBalance || 0,
    });
    setIsAddEditDialogOpen(true);
  };
  
  const handleDeleteAccount = async (accountId: string) => {
    try {
        await deleteDoc(doc(db, "chartOfAccounts", accountId));
        toast({
            title: "Sukses",
            description: "Akun berhasil dihapus.",
        });
        await fetchAccounts();
    } catch (error) {
        console.error("Error deleting account:", error);
        toast({
            title: "Error",
            description: "Gagal menghapus akun.",
            variant: "destructive",
        });
    }
  };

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
            <Dialog open={isAddEditDialogOpen} onOpenChange={setIsAddEditDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="h-8 gap-1" onClick={openAddDialog}>
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Tambah Akun
                  </span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>{editingAccount ? "Edit Akun" : "Tambah Akun Baru"}</DialogTitle>
                  <DialogDescription>
                    {editingAccount ? "Edit detail akun." : "Isi detail akun baru di sini."} Klik simpan jika sudah selesai.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="code" className="text-right">Kode</Label>
                    <Input id="code" value={formData.code} onChange={handleInputChange} className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Nama Akun</Label>
                    <Input id="name" value={formData.name} onChange={handleInputChange} className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">Tipe Akun</Label>
                    <Select value={formData.type} onValueChange={handleSelectChange}>
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Pilih tipe akun" />
                        </SelectTrigger>
                        <SelectContent>
                            {ACCOUNT_TYPES.map(type => (
                                <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                  </div>
                  {formData.type === 'Kas & Bank' && (
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="openingBalance" className="text-right">Saldo Awal</Label>
                      <Input id="openingBalance" type="number" value={formData.openingBalance} onChange={handleInputChange} className="col-span-3" />
                    </div>
                  )}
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
              <TableHead>Kode</TableHead>
              <TableHead>Nama Akun</TableHead>
              <TableHead>Tipe Akun</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-3/4" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-1/2" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))
            ) : accounts.length > 0 ? (
              accounts.map((account) => (
                <TableRow key={account.id}>
                  <TableCell className="font-mono">{account.code}</TableCell>
                  <TableCell className="font-medium">{account.name}</TableCell>
                  <TableCell>{account.type}</TableCell>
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
                        <DropdownMenuItem onClick={() => openEditDialog(account)}>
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
                                    Tindakan ini tidak dapat dibatalkan. Ini akan menghapus data akun secara permanen.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteAccount(account.id)}>Lanjutkan</AlertDialogAction>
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
                        Tidak ada akun.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter>
        <div className="text-xs text-muted-foreground">
          Menampilkan <strong>{accounts.length}</strong> dari <strong>{accounts.length}</strong> akun
        </div>
      </CardFooter>
    </Card>
    </>
  );
}

    