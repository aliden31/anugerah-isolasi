
export type Product = {
  id: string;
  name: string;
  sku?: string;
  category?: string;
  subcategory?: string;
  stock: number;
  purchasePrice: number;
  sellingPrice: number;
  createdAt: Date;
};

export type Sale = {
  id: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    sellingPrice: number;
  }[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: string;
  date: {
    seconds: number;
    nanoseconds: number;
  };
};

export type Expense = {
    id: string;
    name: string;
    amount: number;
    date: Date;
};

export type Customer = {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  createdAt: Date;
};


// Mock data will be phased out as we connect to Firebase.
// We'll keep the types and initial structures for reference.

export const mockProducts: Product[] = [
  { id: 'PROD001', name: 'Isolasi Bening 1"', stock: 150, purchasePrice: 5000, sellingPrice: 7000, createdAt: new Date('2023-01-10') },
  { id: 'PROD002', name: 'Isolasi Coklat 2"', stock: 80, purchasePrice: 8000, sellingPrice: 10000, createdAt: new Date('2023-01-12') },
  { id: 'PROD003', name: 'Lakban Hitam', stock: 200, purchasePrice: 12000, sellingPrice: 15000, createdAt: new Date('2023-02-05') },
  { id: 'PROD004', name: 'Double Tape 1/2"', stock: 300, purchasePrice: 3000, sellingPrice: 5000, createdAt: new Date('2023-02-20') },
  { id: 'PROD005', name: 'Masking Tape 1"', stock: 120, purchasePrice: 6000, sellingPrice: 8500, createdAt: new Date('2023-03-15') },
];

export const mockSales: Sale[] = [];


export const mockExpenses: Expense[] = [
    { id: 'EXP001', name: 'Sewa Toko', amount: 1500000, date: new Date('2023-05-01') },
    { id: 'EXP002', name: 'Listrik & Air', amount: 350000, date: new Date('2023-05-02') },
    { id: 'EXP003', name: 'Gaji Karyawan', amount: 2500000, date: new Date('2023-05-05') },
    { id: 'EXP004', name: 'Pembelian Stok', amount: 5000000, date: new Date('2023-05-10') },
];

// This function will be updated to use live sales data
export const getSalesByItem = (sales: Sale[]) => {
    const salesByItem: { [key: string]: number } = {};
    sales.forEach(sale => {
      sale.items.forEach(item => {
        if (salesByItem[item.productName]) {
            salesByItem[item.productName] += item.quantity;
        } else {
            salesByItem[item.productName] = item.quantity;
        }
      });
    });

    return Object.entries(salesByItem).map(([name, total]) => ({ name, total }));
};
