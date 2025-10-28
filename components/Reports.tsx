
import React, { useState } from 'react';
import type { InventoryHook } from '../hooks/useInventory';

type ReportType = 'sales' | 'purchases' | 'expiry';

export const Reports: React.FC<{ inventory: InventoryHook }> = ({ inventory }) => {
  const { sales, purchases, medicines, getMedicineById, suppliers } = inventory;
  const [activeReport, setActiveReport] = useState<ReportType>('sales');

  const renderReport = () => {
    switch (activeReport) {
      case 'sales':
        return (
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 text-left">Invoice #</th>
                <th className="p-2 text-left">Date</th>
                <th className="p-2 text-left">Customer</th>
                <th className="p-2 text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              {sales.map(s => (
                <tr key={s.id} className="border-b">
                  <td className="p-2">{s.invoiceNumber}</td>
                  <td className="p-2">{new Date(s.date).toLocaleDateString('en-IN')}</td>
                  <td className="p-2">{s.customerName}</td>
                  <td className="p-2 text-right">{s.grandTotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'purchases':
        return (
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 text-left">Order #</th>
                <th className="p-2 text-left">Date</th>
                <th className="p-2 text-left">Supplier</th>
                <th className="p-2 text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map(p => (
                <tr key={p.id} className="border-b">
                  <td className="p-2">{p.orderNumber}</td>
                  <td className="p-2">{new Date(p.date).toLocaleDateString('en-IN')}</td>
                  <td className="p-2">{suppliers.find(s => s.id === p.supplierId)?.name}</td>
                  <td className="p-2 text-right">{p.totalAmount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'expiry':
        const expiringMedicines = [...medicines].sort((a,b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
        return (
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 text-left">Brand Name</th>
                <th className="p-2 text-left">Batch No.</th>
                <th className="p-2 text-left">Expiry Date</th>
                <th className="p-2 text-center">Stock</th>
              </tr>
            </thead>
            <tbody>
              {expiringMedicines.map(m => (
                <tr key={m.id} className="border-b">
                  <td className="p-2">{m.brandName}</td>
                  <td className="p-2">{m.batchNumber}</td>
                  <td className="p-2">{new Date(m.expiryDate).toLocaleDateString('en-IN')}</td>
                  <td className="p-2 text-center">{m.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
    }
  };

  const TabButton: React.FC<{ reportType: ReportType; label: string }> = ({ reportType, label }) => {
    const isActive = activeReport === reportType;
    return (
      <button
        onClick={() => setActiveReport(reportType)}
        className={`px-4 py-2 font-semibold rounded-t-lg ${isActive ? 'bg-white border-b-0 border text-primary' : 'bg-gray-100 text-gray-600'}`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Reports</h1>
      <div className="-mb-px flex">
        <TabButton reportType="sales" label="Sales Report" />
        <TabButton reportType="purchases" label="Purchase Report" />
        <TabButton reportType="expiry" label="Expiry Report" />
      </div>
      <div className="bg-white p-4 rounded-lg rounded-tl-none shadow-md overflow-x-auto">
        {renderReport()}
      </div>
    </div>
  );
};
