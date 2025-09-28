export type Product = {
  id: string;
  name: string;
  stock: number;
  purchasePrice: number;
  sellingPrice: number;
  createdAt: Date;
};

export type Sale = {
  id: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  discount: number;
  date: Date;
};

export type Expense = {
    id: string;
    name: string;
    amount: number;
    date: Date;
};

export const mockProducts: Product[] = [
  { id: 'PROD001', name: 'Isolasi Bening 1"', stock: 150, purchasePrice: 5000, sellingPrice: 7000, createdAt: new Date('2023-01-10') },
  { id: 'PROD002', name: 'Isolasi Coklat 2"', stock: 80, purchasePrice: 8000, sellingPrice: 10000, createdAt: new Date('2023-01-12') },
  { id: 'PROD003', name: 'Lakban Hitam', stock: 200, purchasePrice: 12000, sellingPrice: 15000, createdAt: new Date('2023-02-05') },
  { id: 'PROD004', name: 'Double Tape 1/2"', stock: 300, purchasePrice: 3000, sellingPrice: 5000, createdAt: new Date('2023-02-20') },
  { id: 'PROD005', name: 'Masking Tape 1"', stock: 120, purchasePrice: 6000, sellingPrice: 8500, createdAt: new Date('2023-03-15') },
];

export const mockSales: Sale[] = [
  { id: 'SALE001', productName: 'Isolasi Bening 1"', quantity: 10, totalPrice: 70000, discount: 0, date: new Date('2023-05-01') },
  { id: 'SALE002', productName: 'Lakban Hitam', quantity: 5, totalPrice: 71250, discount: 5, date: new Date('2023-05-01') },
  { id: 'SALE003', productName: 'Isolasi Coklat 2"', quantity: 8, totalPrice: 80000, discount: 0, date: new Date('2023-05-02') },
  { id: 'SALE004', productName: 'Double Tape 1/2"', quantity: 20, totalPrice: 90000, discount: 10, date: new Date('2023-05-03') },
  { id: 'SALE005', productName: 'Isolasi Bening 1"', quantity: 15, totalPrice: 105000, discount: 0, date: new Date('2023-05-04') },
  { id: 'SALE006', productName: 'Masking Tape 1"', quantity: 12, totalPrice: 102000, discount: 0, date: new Date('2023-05-04') },
  { id: 'SALE007', productName: 'Lakban Hitam', quantity: 7, totalPrice: 105000, discount: 0, date: new Date('2023-05-05') },
];

export const mockExpenses: Expense[] = [
    { id: 'EXP001', name: 'Sewa Toko', amount: 1500000, date: new Date('2023-05-01') },
    { id: 'EXP002', name: 'Listrik & Air', amount: 350000, date: new Date('2023-05-02') },
    { id: 'EXP003', name: 'Gaji Karyawan', amount: 2500000, date: new Date('2023-05-05') },
    { id: 'EXP004', name: 'Pembelian Stok', amount: 5000000, date: new Date('2023-05-10') },
];

// Aggregate sales data for the chart
export const getSalesByItem = () => {
    const salesByItem: { [key: string]: number } = {};
    mockSales.forEach(sale => {
        if (salesByItem[sale.productName]) {
            salesByItem[sale.productName] += sale.quantity;
        } else {
            salesByItem[sale.productName] = sale.quantity;
        }
    });

    return Object.entries(salesByItem).map(([name, total]) => ({ name, total }));
};
