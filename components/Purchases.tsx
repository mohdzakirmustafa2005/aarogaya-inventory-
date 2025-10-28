import React, { useState } from 'react';
import type { InventoryHook } from '../hooks/useInventory';
import type { Purchase, PurchaseItem } from '../types';
import { Modal } from './common/Modal';

export const Purchases: React.FC<{ inventory: InventoryHook }> = ({ inventory }) => {
  const { suppliers, medicines, purchases, addPurchase, getMedicineById } = inventory;
  const [supplierId, setSupplierId] = useState('');
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);

  const [medicineId, setMedicineId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [purchasePrice, setPurchasePrice] = useState(0);

  const handleAddItem = () => {
    if (!medicineId || quantity <= 0 || purchasePrice < 0) return;
    setItems([...items, { medicineId, quantity, purchasePrice }]);
    setTotalAmount(prev => prev + (quantity * purchasePrice));
    setMedicineId('');
    setQuantity(1);
    setPurchasePrice(0);
  };
  
  const handleRemoveItem = (index: number) => {
    const itemToRemove = items[index];
    setTotalAmount(prev => prev - (itemToRemove.quantity * itemToRemove.purchasePrice));
    setItems(items.filter((_, i) => i !== index));
  };

  const handleAddPurchase = () => {
    if (!supplierId || items.length === 0) {
        alert("Please select a supplier and add items to the purchase order.");
        return;
    };
    addPurchase({ supplierId, items, totalAmount });
    setSupplierId('');
    setItems([]);
    setTotalAmount(0);
    alert('Purchase recorded successfully!');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">New Purchase Order</h1>
      <div className="bg-white p-6 rounded-lg shadow-md space-y-6">
        <div>
          <label className="block text-sm font-medium">Supplier</label>
          <select value={supplierId} onChange={e => setSupplierId(e.target.value)} className="mt-1 block w-full p-2 border rounded">
            <option value="">-- Select Supplier --</option>
            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        <div className="border rounded-lg p-4 bg-gray-50">
          <h3 className="font-semibold mb-2">Add Items</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <select value={medicineId} onChange={e => setMedicineId(e.target.value)} className="w-full p-2 border rounded">
              <option value="">-- Select Medicine --</option>
              {medicines.map(m => <option key={m.id} value={m.id}>{m.brandName}</option>)}
            </select>
            <input type="number" value={quantity} onChange={e => setQuantity(Number(e.target.value))} placeholder="Quantity" className="w-full p-2 border rounded" min="1" />
            <input type="number" value={purchasePrice} onChange={e => setPurchasePrice(Number(e.target.value))} placeholder="Purchase Price (₹)" className="w-full p-2 border rounded" min="0" step="0.01"/>
            <button onClick={handleAddItem} className="px-4 py-2 bg-primary text-white rounded">Add Item</button>
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Purchase Items</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-left">Medicine</th>
                  <th className="p-2 text-center">Qty</th>
                  <th className="p-2 text-right">Price (₹)</th>
                  <th className="p-2 text-right">Total (₹)</th>
                  <th className="p-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => {
                  const medicine = getMedicineById(item.medicineId);
                  return (
                    <tr key={index} className="border-b">
                      <td className="p-2">{medicine?.brandName}</td>
                      <td className="p-2 text-center">{item.quantity}</td>
                      <td className="p-2 text-right">{item.purchasePrice.toFixed(2)}</td>
                      <td className="p-2 text-right">{(item.quantity * item.purchasePrice).toFixed(2)}</td>
                      <td className="p-2 text-center"><button onClick={() => handleRemoveItem(index)} className="text-red-500 hover:text-red-700">Remove</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="text-right">
          <p className="text-2xl font-bold">Total: ₹{totalAmount.toFixed(2)}</p>
          <button onClick={handleAddPurchase} className="mt-4 px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700">Record Purchase</button>
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4">Recent Purchases</h2>
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead className="bg-gray-50">
                    <tr className="border-b">
                        <th className="p-2 text-left">Date</th>
                        <th className="p-2 text-left">Supplier</th>
                        <th className="p-2 text-right">Total Amount (₹)</th>
                    </tr>
                </thead>
                <tbody>
                    {purchases.slice(0, 5).map(p => (
                        <tr key={p.id} className="border-b hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedPurchase(p)}>
                            <td className="p-2">{new Date(p.date).toLocaleDateString('en-IN')}</td>
                            <td className="p-2">{suppliers.find(s => s.id === p.supplierId)?.name}</td>
                            <td className="p-2 text-right">{p.totalAmount.toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>

      {selectedPurchase && (
        <Modal 
            isOpen={!!selectedPurchase} 
            onClose={() => setSelectedPurchase(null)} 
            title={`Purchase Details: ${selectedPurchase.orderNumber}`}
        >
            <div className="space-y-4 p-2">
                <div className="grid grid-cols-2 gap-4 text-sm mb-4 border-b pb-4">
                    <div>
                        <p className="font-semibold text-gray-600">Supplier:</p>
                        <p>{suppliers.find(s => s.id === selectedPurchase.supplierId)?.name}</p>
                    </div>
                    <div>
                        <p className="font-semibold text-gray-600">Order Date:</p>
                        <p>{new Date(selectedPurchase.date).toLocaleDateString('en-IN')}</p>
                    </div>
                    <div className="col-span-2">
                        <p className="font-semibold text-gray-600">Total Amount:</p>
                        <p className="font-bold text-lg text-primary">₹{selectedPurchase.totalAmount.toFixed(2)}</p>
                    </div>
                </div>
                
                <h3 className="font-semibold text-gray-700">Items</h3>
                <div className="overflow-y-auto max-h-60">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-100 sticky top-0">
                            <tr>
                                <th className="p-2 text-left">Medicine</th>
                                <th className="p-2 text-center">Qty</th>
                                <th className="p-2 text-right">Price (₹)</th>
                                <th className="p-2 text-right">Total (₹)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {selectedPurchase.items.map((item, index) => {
                                const medicine = getMedicineById(item.medicineId);
                                return (
                                    <tr key={index} className="border-b">
                                        <td className="p-2">{medicine?.brandName}</td>
                                        <td className="p-2 text-center">{item.quantity}</td>
                                        <td className="p-2 text-right">{item.purchasePrice.toFixed(2)}</td>
                                        <td className="p-2 text-right">{(item.quantity * item.purchasePrice).toFixed(2)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </Modal>
      )}

    </div>
  );
};