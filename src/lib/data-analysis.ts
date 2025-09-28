
import type { Sale } from './data';
import { format, subDays } from 'date-fns';
import { id } from 'date-fns/locale';

/**
 * Aggregates sales data by day for a given date range.
 * @param sales - An array of Sale objects.
 * @param days - The number of days to look back from today.
 * @returns An array of objects with 'name' (day) and 'total' (sales amount).
 */
export const getSalesByDateRange = (sales: Sale[], days: number) => {
  const dateTotals: { [key: string]: number } = {};
  const today = new Date();

  // Initialize totals for the last `days` days to ensure they appear in the chart
  for (let i = 0; i < days; i++) {
    const date = subDays(today, i);
    const dayName = format(date, 'eee', { locale: id });
    if (!dateTotals[dayName]) {
        dateTotals[dayName] = 0;
    }
  }

  // Use all sales data passed to the function, assuming it's pre-filtered
  const relevantSales = sales.filter(sale => {
      if (!sale.date || typeof sale.date.seconds !== 'number') return false;
      const saleDate = new Date(sale.date.seconds * 1000);
      const diffDays = (today.getTime() - saleDate.getTime()) / (1000 * 3600 * 24);
      return diffDays >= 0 && diffDays < days;
  });
  
  relevantSales.forEach(sale => {
    const saleDate = new Date(sale.date.seconds * 1000);
    const dayName = format(saleDate, 'eee', { locale: id });
    if (dayName in dateTotals) {
      dateTotals[dayName] += sale.total;
    }
  });
  
  // Format for chart, ensuring correct order
  return Array.from({ length: days }).map((_, i) => {
      const date = subDays(today, days - 1 - i);
      const name = format(date, 'eee', { locale: id });
      return { name, total: dateTotals[name] || 0 };
  });
};


/**
 * Aggregates sales data by product item.
 * @param sales - An array of Sale objects.
 * @returns An array of objects with 'name' (product name) and 'total' (quantity sold).
 */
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
