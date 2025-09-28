
"use client";

import * as React from "react";
import { PlusCircle, MoreHorizontal, Trash2, Edit, History } from "lucide-react";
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
  where,
  orderBy,
} from "firebase/firestore";
import { format } from "date-fns";
import { id } from "date-fns/locale";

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
import type { Customer, Sale } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type CustomerFormData = Omit<Customer, "id" | "createdAt">;

export default function CustomersPage() {
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [editingCustomer, setEditingCustomer] = React.useState<Customer | null>(null);
  const [customerSales, setCustomerSales] = React.useState<Sale[]>([]);
  const [isSalesLoading, setIsSalesLoading] = React.useState(false);
  const [formData, setFormData] = React.useState<CustomerFormData>({
    name: "",
    phone: "",
    email: "",
    address: "",
  });
  const { toast } = useToast();

  const fetchCustomers = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const querySnapshot = await getDocs(query(collection(db, "customers"), orderBy("name")));
      const customersData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Customer[];
      setCustomers(customersData);
    } catch (error) {
      console.error("Error fetching customers:", error);
      toast({
        title: "Error",
        description: "Gagal memuat data pelanggan.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleFormSubmit = async () => {
    if (!formData.name) {
      toast({
        title: "Error",
        description: "Nama pelanggan tidak boleh kosong.",
        variant: "destructive",
      });
      return;
    }

    try {
      if (editingCustomer) {
        const customerRef = doc(db, "customers", editingCustomer.id);
        await updateDoc(customerRef, formData);
        toast({
          title: "Sukses",
          description: "Pelanggan berhasil diperbarui.",
        });
      } else {
        await addDoc(collection(db, "customers"), {
          ...formData,
          createdAt: serverTimestamp(),
        });
        toast({
          title: "Sukses",
          description: "Pelanggan baru berhasil ditambahkan.",
        });
      }
      await fetchCustomers();
      setIsDialogOpen(false);
      setEditingCustomer(null);
    } catch (error) {
      console.error("Error saving customer:", error);
      toast({
        title: "Error",
        description: "Gagal menyimpan pelanggan.",
        variant: "destructive",
      });
    }
  };

  const openAddDialog = () => {
    setEditingCustomer(null);
    setFormData({ name: "", phone: "", email: "", address: "" });
    setIsDialogOpen(true);
  };

  const openDialog = async (customer: Customer | null) => {
    if (customer) {
        setEditingCustomer(customer);
        setFormData({
            name: customer.name,
            phone: customer.phone || "",
            email: customer.email || "",
            address: customer.address || "",
        });
        setIsDialogOpen(true);
        // Fetch sales history
        setIsSalesLoading(true);
        setCustomerSales([]);
        try {
            const q = query(collection(db, "sales"), where("customerId", "==", customer.id), orderBy("date", "desc"));
            const salesSnapshot = await getDocs(q);
            const salesData = salesSnapshot.docs.map(d => ({id: d.id, ...d.data()}) as Sale);
            setCustomerSales(salesData);
        } catch (error) {
            console.error("Error fetching customer sales:", error);
            toast({ title: "Error", description: "Gagal memuat riwayat penjualan pelanggan."})
        } finally {
            setIsSalesLoading(false);
        }

    } else {
        // Adding new customer
        setEditingCustomer(null);
        setFormData({ name: "", phone: "", email: "", address: "" });
        setIsDialogOpen(true);
    }
  }

  
  const handleDeleteCustomer = async (customerId: string) => {
    try {
        await deleteDoc(doc(db, "customers", customerId));
        toast({
            title: "Sukses",
            description: "Pelanggan berhasil dihapus.",
        });
        await fetchCustomers();
    } catch (error) {
        console.error("Error deleting customer:", error);
        toast({
            title: "Error",
            description: "Gagal menghapus pelanggan.",
            variant: "destructive",
        });
    }
  };

  const formatDate = (date: Sale['date']) => {
    if (!date || !date.seconds) return 'Tanggal tidak valid';
    const jsDate = new Date(date.seconds * 1000);
    return format(jsDate, "d MMM yyyy, HH:mm", { locale: id });
  };
  
  const formatCurrency = (amount: number) => `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;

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
                <Button size="sm" className="h-8 gap-1" onClick={() => openDialog(null)}>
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
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-3/4" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-1/2" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-1/2" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))
            ) : customers.length > 0 ? (
              customers.map((customer) => (
                <TableRow key={customer.id} className="cursor-pointer" onClick={() => openDialog(customer)}>
                  <TableCell className="font-medium">
                     {customer.name}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{customer.phone || '-'}</TableCell>
                  <TableCell className="hidden md:table-cell">{customer.email || '-'}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => openDialog(customer)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()} onClick={(e) => e.stopPropagation()}>
                                    <Trash2 className="mr-2 h-4 w-4 text-destructive" />
                                    <span className="text-destructive">Delete</span>
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                            <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Anda yakin?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Tindakan ini tidak dapat dibatalkan. Ini akan menghapus data pelanggan secara permanen.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteCustomer(customer.id)}>Lanjutkan</AlertDialogAction>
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

    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-xl">
            <DialogHeader>
            <DialogTitle>{editingCustomer ? "Edit Pelanggan" : "Tambah Pelanggan Baru"}</DialogTitle>
            <DialogDescription>
                {editingCustomer ? "Lihat atau edit detail dan riwayat pelanggan." : "Isi detail pelanggan baru di sini."}
            </DialogDescription>
            </DialogHeader>
            
            <Tabs defaultValue="details">
                 <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="details">Detail Pelanggan</TabsTrigger>
                    <TabsTrigger value="history" disabled={!editingCustomer}>
                        <History className="mr-2 h-4 w-4"/>
                        Riwayat Transaksi
                    </TabsTrigger>
                </TabsList>
                 <TabsContent value="details">
                     <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Nama</Label>
                            <Input id="name" value={formData.name} onChange={handleInputChange} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="phone" className="text-right">Telepon</Label>
                            <Input id="phone" value={formData.phone} onChange={handleInputChange} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="email" className="text-right">Email</Label>
                            <Input id="email" value={formData.email} onChange={handleInputChange} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="address" className="text-right">Alamat</Label>
                            <Input id="address" value={formData.address} onChange={handleInputChange} className="col-span-3" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" onClick={handleFormSubmit}>Simpan Perubahan</Button>
                    </DialogFooter>
                 </TabsContent>
                 <TabsContent value="history">
                     {isSalesLoading ? <Skeleton className="h-48 w-full" /> : (
                        customerSales.length > 0 ? (
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Tanggal</TableHead>
                                        <TableHead>Total</TableHead>
                                        <TableHead>Item</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {customerSales.map(sale => (
                                        <TableRow key={sale.id}>
                                            <TableCell>{formatDate(sale.date)}</TableCell>
                                            <TableCell>{formatCurrency(sale.total)}</TableCell>
                                            <TableCell>{sale.items.length}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                             </Table>
                        ) : (
                            <div className="text-center text-muted-foreground py-10">
                                Belum ada riwayat transaksi untuk pelanggan ini.
                            </div>
                        )
                     )}
                 </TabsContent>
            </Tabs>

        </DialogContent>
    </Dialog>
    </>
  );
}



    