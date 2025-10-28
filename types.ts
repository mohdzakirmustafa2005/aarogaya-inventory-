
export interface Medicine {
  id: string;
  brandName: string;
  genericName: string;
  batchNumber: string;
  mrp: number;
  expiryDate: string; // YYYY-MM-DD
  quantity: number;
  gstPercent: number;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
}

export interface SaleItem {
  medicineId: string;
  quantity: number;
  unitPrice: number;
  gstPercent: number;
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  date: string; // YYYY-MM-DD
  customerName: string;
  items: SaleItem[];
  subTotal: number;
  totalGst: number;
  grandTotal: number;
  paymentMode: 'Cash' | 'Card' | 'UPI';
}

export interface PurchaseItem {
  medicineId: string;
  quantity: number;
  purchasePrice: number;
}

export interface Purchase {
  id: string;
  orderNumber: string;
  date: string; // YYYY-MM-DD
  supplierId: string;
  items: PurchaseItem[];
  totalAmount: number;
}
