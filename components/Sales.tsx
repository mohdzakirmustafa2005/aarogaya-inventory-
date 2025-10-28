
import React, { useState, useMemo } from 'react';
import type { InventoryHook } from '../hooks/useInventory';
import type { Sale, SaleItem } from '../types';
import { Modal } from './common/Modal';
import { WhatsAppIcon } from './icons/WhatsAppIcon';
import { PrintIcon } from './icons/PrintIcon';
// FIX: Changed to a default import for `jspdf` to resolve the module augmentation error. This is a common requirement for `jspdf-autotable` to work correctly.
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { calculateGst } from '../utils/calculations';

// Augment jsPDF interface for autoTable plugin
// FIX: Added lastAutoTable property to the augmented interface to provide type safety and remove the need for casting to `any`.
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
    lastAutoTable: { finalY: number };
  }
}

const Invoice: React.FC<{ sale: Sale; getMedicineById: (id: string) => any; onClose: () => void }> = ({ sale, getMedicineById, onClose }) => {
    const printableContent = React.useRef<HTMLDivElement>(null);
    
    const handlePrint = () => {
        const content = printableContent.current;
        if (content) {
            const printWindow = window.open('', '', 'height=600,width=800');
            printWindow?.document.write('<html><head><title>Invoice</title>');
            printWindow?.document.write('<script src="https://cdn.tailwindcss.com"><\/script>');
            printWindow?.document.write('<style>@media print { .no-print { display: none; } }</style>');
            printWindow?.document.write('</head><body>');
            printWindow?.document.write(content.innerHTML);
            printWindow?.document.write('</body></html>');
            printWindow?.document.close();
            printWindow?.focus();
            setTimeout(() => { printWindow?.print(); printWindow?.close(); }, 250);
        }
    };
    
    const handleSavePdf = () => {
        const doc = new jsPDF();

        // Header
        doc.setFontSize(20);
        doc.text('Arogya Medicals', 14, 22);
        doc.setFontSize(10);
        doc.text('123 Health St, Wellness City', 14, 28);

        doc.setFontSize(12);
        doc.text(`Invoice #: ${sale.invoiceNumber}`, 196, 22, { align: 'right' });
        doc.text(`Date: ${new Date(sale.date).toLocaleDateString('en-IN')}`, 196, 28, { align: 'right' });
        
        doc.text(`Bill to: ${sale.customerName}`, 14, 40);

        // Table
        const tableColumn = ["Item", "Qty", "Rate (₹)", "Amount (₹)"];
        const tableRows: any[] = [];

        sale.items.forEach(item => {
            const medicine = getMedicineById(item.medicineId);
            const itemData = [
                medicine?.brandName,
                item.quantity,
                item.unitPrice.toFixed(2),
                (item.quantity * item.unitPrice).toFixed(2)
            ];
            tableRows.push(itemData);
        });

        doc.autoTable({
            head: [tableColumn],
            body: tableRows,
            startY: 50,
            headStyles: { fillColor: [13, 148, 136] }, // primary-600 color
            styles: { halign: 'right' },
            columnStyles: { 0: { halign: 'left' } }
        });

        // FIX: Removed `as any` cast because `lastAutoTable` is now defined in the augmented jsPDF interface.
        const finalY = doc.lastAutoTable.finalY; // get the final Y position of the table
        
        // Totals
        doc.setFontSize(10);
        doc.text(`Subtotal: ₹${sale.subTotal.toFixed(2)}`, 196, finalY + 10, { align: 'right' });
        doc.text(`Total GST: ₹${sale.totalGst.toFixed(2)}`, 196, finalY + 16, { align: 'right' });
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(`Grand Total: ₹${sale.grandTotal.toFixed(2)}`, 196, finalY + 22, { align: 'right' });
        
        // Footer
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text('Thank you for your business!', 105, doc.internal.pageSize.height - 10, { align: 'center' });

        doc.save(`Invoice-${sale.invoiceNumber}.pdf`);
    };

    const handleWhatsAppShare = () => {
        const message = `Thank you for your purchase from Arogya Medicals!\n\nInvoice: ${sale.invoiceNumber}\nTotal Amount: ₹${sale.grandTotal.toFixed(2)}\n\nWe appreciate your business!`;
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    };

    return (
        <>
            <div ref={printableContent} className="p-6 text-sm">
                <h2 className="text-center text-2xl font-bold mb-4">Tax Invoice</h2>
                <div className="flex justify-between border-b pb-2 mb-4">
                    <div>
                        <p><strong>Arogya Medicals</strong></p>
                        <p>123 Health St, Wellness City</p>
                    </div>
                    <div>
                        <p><strong>Invoice #:</strong> {sale.invoiceNumber}</p>
                        <p><strong>Date:</strong> {new Date(sale.date).toLocaleDateString('en-IN')}</p>
                    </div>
                </div>
                <div className="mb-4">
                    <p><strong>Bill to:</strong> {sale.customerName}</p>
                </div>
                <table className="w-full mb-4">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-2 text-left">Item</th>
                            <th className="p-2 text-center">Qty</th>
                            <th className="p-2 text-right">Rate (₹)</th>
                            <th className="p-2 text-right">Amount (₹)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sale.items.map((item, index) => {
                            const medicine = getMedicineById(item.medicineId);
                            return (
                                <tr key={index} className="border-b">
                                    <td className="p-2">{medicine?.brandName}</td>
                                    <td className="p-2 text-center">{item.quantity}</td>
                                    <td className="p-2 text-right">{item.unitPrice.toFixed(2)}</td>
                                    <td className="p-2 text-right">{(item.quantity * item.unitPrice).toFixed(2)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                <div className="flex justify-end">
                    <div className="w-64 space-y-2">
                        <div className="flex justify-between"><span className="font-semibold">Subtotal:</span><span>₹{sale.subTotal.toFixed(2)}</span></div>
                        <div className="flex justify-between"><span className="font-semibold">Total GST:</span><span>₹{sale.totalGst.toFixed(2)}</span></div>
                        <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2"><span >Grand Total:</span><span>₹{sale.grandTotal.toFixed(2)}</span></div>
                    </div>
                </div>
                <p className="text-center text-xs mt-8">Thank you for your business!</p>
            </div>
            <div className="flex justify-end p-4 bg-gray-50 space-x-2 no-print">
                <button onClick={handleWhatsAppShare} className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded shadow hover:bg-green-600 transition-colors"><WhatsAppIcon className="h-5 w-5"/> WhatsApp</button>
                <button onClick={handleSavePdf} className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded shadow hover:bg-red-600 transition-colors">Save PDF</button>
                <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded shadow hover:bg-blue-600 transition-colors"><PrintIcon className="h-5 w-5"/> Print</button>
                <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 transition-colors">Close</button>
            </div>
        </>
    );
};


export const Sales: React.FC<{ inventory: InventoryHook }> = ({ inventory }) => {
  const { medicines, addSale, getMedicineById } = inventory;
  const [customerName, setCustomerName] = useState('');
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'Card' | 'UPI'>('Cash');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [selectedMedicineId, setSelectedMedicineId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [generatedSale, setGeneratedSale] = useState<Sale | null>(null);

  const { subTotal, totalGst, grandTotal } = useMemo(() => {
    let sub = 0;
    let gst = 0;
    cart.forEach(item => {
      const itemSubTotal = item.quantity * item.unitPrice;
      const { gstAmount } = calculateGst(itemSubTotal, item.gstPercent);
      sub += itemSubTotal;
      gst += gstAmount;
    });
    return { subTotal: sub, totalGst: gst, grandTotal: sub + gst };
  }, [cart]);

  const handleAddToCart = () => {
    if (!selectedMedicineId || quantity <= 0) return;
    const medicine = getMedicineById(selectedMedicineId);
    if (!medicine || medicine.quantity < quantity) {
        alert("Not enough stock!");
        return;
    }

    const existingCartItemIndex = cart.findIndex(item => item.medicineId === selectedMedicineId);
    if(existingCartItemIndex !== -1){
        const updatedCart = [...cart];
        updatedCart[existingCartItemIndex].quantity += quantity;
        setCart(updatedCart);
    } else {
        setCart([...cart, { medicineId: selectedMedicineId, quantity, unitPrice: medicine.mrp, gstPercent: medicine.gstPercent }]);
    }
    setSelectedMedicineId('');
    setQuantity(1);
  };
  
  const handleRemoveFromCart = (medicineId: string) => {
    setCart(cart.filter(item => item.medicineId !== medicineId));
  }

  const handleCompleteSale = () => {
    if(cart.length === 0 || !customerName) {
        alert("Please add items to cart and enter customer name.");
        return;
    }
    const saleData = { customerName, paymentMode, items: cart, subTotal, totalGst, grandTotal };
    const newSale = addSale(saleData);
    setGeneratedSale(newSale);
    setCart([]);
    setCustomerName('');
  };
  
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">New Bill</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md space-y-4">
          <h2 className="text-xl font-semibold">Billing Items</h2>
          {/* Add Item Form */}
          <div className="flex items-end gap-4 p-4 border rounded-lg bg-gray-50">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700">Select Medicine</label>
              <select value={selectedMedicineId} onChange={e => setSelectedMedicineId(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm">
                <option value="">-- Choose Medicine --</option>
                {medicines.filter(med => med.quantity > 0).map(med => <option key={med.id} value={med.id}>{med.brandName} (Stock: {med.quantity})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Qty</label>
              <input type="number" value={quantity} onChange={e => setQuantity(Number(e.target.value))} min="1" className="mt-1 block w-20 p-2 border border-gray-300 rounded-md shadow-sm" />
            </div>
            <button onClick={handleAddToCart} className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-700">Add</button>
          </div>

          {/* Cart Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="p-2 text-left">Item</th>
                  <th className="p-2 text-center">Qty</th>
                  <th className="p-2 text-right">Price</th>
                  <th className="p-2 text-right">Total</th>
                  <th className="p-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {cart.map(item => {
                  const medicine = getMedicineById(item.medicineId);
                  return (
                    <tr key={item.medicineId} className="border-b">
                      <td className="p-2 font-medium">{medicine?.brandName}</td>
                      <td className="p-2 text-center">{item.quantity}</td>
                      <td className="p-2 text-right">₹{item.unitPrice.toFixed(2)}</td>
                      <td className="p-2 text-right">₹{(item.quantity * item.unitPrice).toFixed(2)}</td>
                      <td className="p-2 text-center"><button onClick={() => handleRemoveFromCart(item.medicineId)} className="text-red-500 hover:text-red-700">Remove</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white p-6 rounded-lg shadow-md space-y-4">
          <h2 className="text-xl font-semibold">Summary</h2>
          <div>
            <label className="block text-sm font-medium">Customer Name</label>
            <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} className="mt-1 block w-full p-2 border rounded" required />
          </div>
          <div>
            <label className="block text-sm font-medium">Payment Mode</label>
            <select value={paymentMode} onChange={e => setPaymentMode(e.target.value as any)} className="mt-1 block w-full p-2 border rounded">
              <option>Cash</option>
              <option>Card</option>
              <option>UPI</option>
            </select>
          </div>
          <div className="space-y-2 pt-4 border-t">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{subTotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Total GST</span><span>₹{totalGst.toFixed(2)}</span></div>
            <div className="flex justify-between text-2xl font-bold text-primary"><span >Grand Total</span><span>₹{grandTotal.toFixed(2)}</span></div>
          </div>
          <button onClick={handleCompleteSale} disabled={cart.length === 0} className="w-full mt-4 px-4 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-gray-400">Complete Sale</button>
        </div>
      </div>
       {generatedSale && (
        <Modal isOpen={!!generatedSale} onClose={() => setGeneratedSale(null)} title={`Invoice ${generatedSale.invoiceNumber}`}>
            <Invoice sale={generatedSale} getMedicineById={getMedicineById} onClose={() => setGeneratedSale(null)} />
        </Modal>
       )}
    </div>
  );
};
