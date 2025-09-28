

export type Product = {
  id: string;
  name: string;
  sku?: string | null;
  barcode?: string | null;
  category?: string | null;
  subcategory?: string | null;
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
    originalPrice?: number; // Added for flash sale tracking
  }[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: string;
  customerId?: string | null;
  customerName?: string;
  date: {
    seconds: number;
    nanoseconds: number;
  };
};

export type Purchase = {
  id: string;
  supplierId: string;
  supplierName: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    purchasePrice: number;
  }[];
  subtotal: number;
  total: number;
  date: {
    seconds: number;
    nanoseconds: number;
  };
  notes?: string;
};

export type Return = {
  id: string;
  originalSaleId: string;
  date: {
    seconds: number;
    nanoseconds: number;
  };
  items: {
    productId: string;
    productName: string;
    quantity: number;
    refundAmount: number;
  }[];
  totalRefund: number;
}

export type FlashSale = {
    id: string;
    productId: string;
    productName: string;
    originalPrice: number;
    discountPrice: number;
    startDate: { seconds: number; nanoseconds: number; } | Date;
    endDate: { seconds: number; nanoseconds: number; } | Date;
    createdAt: Date;
}


export type Expense = {
    id: string;
    name: string;
    amount: number;
    date: Date;
    createdAt: Date;
};

export type Customer = {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  createdAt: Date;
};

export type Supplier = {
  id:string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  createdAt: Date;
};

export type AppUser = {
  uid: string;
  name: string;
  email: string;
  role: 'Admin' | 'Akuntan' | 'Kasir';
}

export type ChartOfAccount = {
  id: string;
  code: string;
  name: string;
  type: string;
  balance?: number;
  openingBalance?: number;
  createdAt: Date;
};

export type CashTransaction = {
    id: string;
    type: 'income' | 'expense';
    cashBankAccountId: string;
    cashBankAccountName: string;
    linkedAccountId: string;
    linkedAccountName: string;
    date: Date;
    description: string;
    amount: number;
    createdAt: Date;
}

export type AppSettings = {
  id?: string;
  storeName?: string;
  ppnRate?: number;
  discountType?: 'percentage' | 'fixed';
};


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
