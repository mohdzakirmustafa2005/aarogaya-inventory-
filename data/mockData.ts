
import type { Medicine, Supplier, Sale, Purchase } from '../types';

export const MOCK_MEDICINES: Medicine[] = [
  { id: 'med1', brandName: 'Calpol 650', genericName: 'Paracetamol', batchNumber: 'B001', mrp: 30.00, expiryDate: '2025-12-31', quantity: 100, gstPercent: 12 },
  { id: 'med2', brandName: 'Dolo 500', genericName: 'Paracetamol', batchNumber: 'B002', mrp: 25.00, expiryDate: '2024-08-15', quantity: 50, gstPercent: 12 },
  { id: 'med3', brandName: 'Azee 500', genericName: 'Azithromycin', batchNumber: 'B003', mrp: 110.00, expiryDate: '2026-05-20', quantity: 75, gstPercent: 18 },
  { id: 'med4', brandName: 'Combiflam', genericName: 'Ibuprofen+Paracetamol', batchNumber: 'B004', mrp: 45.00, expiryDate: '2025-11-30', quantity: 8, gstPercent: 12 },
  { id: 'med5', brandName: 'Cetirizine 10mg', genericName: 'Cetirizine', batchNumber: 'B005', mrp: 20.00, expiryDate: '2024-09-01', quantity: 120, gstPercent: 5 },
  { id: 'med6', brandName: 'Pantop-D', genericName: 'Pantoprazole+Domperidone', batchNumber: 'B006', mrp: 150.00, expiryDate: '2026-02-28', quantity: 60, gstPercent: 18 },
];

export const MOCK_SUPPLIERS: Supplier[] = [
  { id: 'sup1', name: 'Sun Pharma Distributors', contact: '+919876543210' },
  { id: 'sup2', name: 'Cipla Medical Supplies', contact: '+919123456789' },
  { id: 'sup3', name: 'Global Health Inc.', contact: '+919988776655' },
];

export const MOCK_SALES: Sale[] = [
    {
        id: 'sale1', invoiceNumber: 'INV-1001', date: '2024-07-20', customerName: 'Ravi Kumar',
        items: [{ medicineId: 'med1', quantity: 2, unitPrice: 30.00, gstPercent: 12 }],
        subTotal: 60.00, totalGst: 7.20, grandTotal: 67.20, paymentMode: 'UPI'
    },
    {
        id: 'sale2', invoiceNumber: 'INV-1002', date: '2024-07-21', customerName: 'Priya Sharma',
        items: [{ medicineId: 'med3', quantity: 1, unitPrice: 110.00, gstPercent: 18 }, { medicineId: 'med2', quantity: 1, unitPrice: 25.00, gstPercent: 12 }],
        subTotal: 135.00, totalGst: 22.80, grandTotal: 157.80, paymentMode: 'Card'
    },
     {
        id: 'sale3', invoiceNumber: 'INV-1003', date: '2024-07-22', customerName: 'Amit Singh',
        items: [{ medicineId: 'med5', quantity: 3, unitPrice: 20.00, gstPercent: 5 }],
        subTotal: 60.00, totalGst: 3.00, grandTotal: 63.00, paymentMode: 'Cash'
    }
];

export const MOCK_PURCHASES: Purchase[] = [
  {
    id: 'pur1', orderNumber: 'PO-1690000000', date: '2024-07-15', supplierId: 'sup1',
    items: [{ medicineId: 'med1', quantity: 50, purchasePrice: 22.00 }],
    totalAmount: 1100.00
  },
  {
    id: 'pur2', orderNumber: 'PO-1690000100', date: '2024-07-18', supplierId: 'sup2',
    items: [{ medicineId: 'med3', quantity: 30, purchasePrice: 80.00 }, { medicineId: 'med5', quantity: 100, purchasePrice: 12.00 }],
    totalAmount: 3600.00
  },
];
