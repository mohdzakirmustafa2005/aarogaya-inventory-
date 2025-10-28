
import React, { useState } from 'react';
import type { InventoryHook } from '../hooks/useInventory';
import type { Medicine } from '../types';
import { Modal } from './common/Modal';
import { PlusIcon } from './icons/PlusIcon';

interface MedicineListProps {
  inventory: InventoryHook;
}

const MedicineForm: React.FC<{
  medicine: Medicine | null;
  onSave: (medicine: Medicine | Omit<Medicine, 'id'>) => void;
  onClose: () => void;
}> = ({ medicine, onSave, onClose }) => {
  const [formData, setFormData] = useState<Omit<Medicine, 'id'>>(
    medicine || {
      brandName: '',
      genericName: '',
      batchNumber: '',
      mrp: 0,
      expiryDate: '',
      quantity: 0,
      gstPercent: 12,
    }
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (medicine) {
      onSave({ ...medicine, ...formData });
    } else {
      onSave(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input name="brandName" value={formData.brandName} onChange={handleChange} placeholder="Brand Name" required className="p-2 border rounded" />
        <input name="genericName" value={formData.genericName} onChange={handleChange} placeholder="Generic Name" className="p-2 border rounded" />
        <input name="batchNumber" value={formData.batchNumber} onChange={handleChange} placeholder="Batch Number" required className="p-2 border rounded" />
        <input name="mrp" value={formData.mrp} onChange={handleChange} type="number" step="0.01" placeholder="MRP (₹)" required className="p-2 border rounded" />
        <input name="quantity" value={formData.quantity} onChange={handleChange} type="number" placeholder="Quantity" required className="p-2 border rounded" />
        <input name="gstPercent" value={formData.gstPercent} onChange={handleChange} type="number" placeholder="GST %" required className="p-2 border rounded" />
      </div>
      <input name="expiryDate" value={formData.expiryDate} onChange={handleChange} type="date" placeholder="Expiry Date" required className="w-full p-2 border rounded" />
      <div className="flex justify-end space-x-2">
        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
        <button type="submit" className="px-4 py-2 bg-primary text-white rounded">Save</button>
      </div>
    </form>
  );
};

export const MedicineList: React.FC<MedicineListProps> = ({ inventory }) => {
  const { medicines, addMedicine, updateMedicine, deleteMedicine } = inventory;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);

  const handleSave = (medicine: Medicine | Omit<Medicine, 'id'>) => {
    if ('id' in medicine) {
      updateMedicine(medicine);
    } else {
      addMedicine(medicine);
    }
    setIsModalOpen(false);
    setEditingMedicine(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Medicine Management</h1>
        <button onClick={() => { setEditingMedicine(null); setIsModalOpen(true); }} className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg shadow hover:bg-primary-700 transition">
          <PlusIcon className="h-5 w-5" /> Add Medicine
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3">Brand Name</th>
              <th scope="col" className="px-6 py-3">Batch No.</th>
              <th scope="col" className="px-6 py-3">Expiry</th>
              <th scope="col" className="px-6 py-3">MRP (₹)</th>
              <th scope="col" className="px-6 py-3">Stock</th>
              <th scope="col" className="px-6 py-3">GST%</th>
              <th scope="col" className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {medicines.map(med => (
              <tr key={med.id} className="bg-white border-b hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">{med.brandName}</td>
                <td className="px-6 py-4">{med.batchNumber}</td>
                <td className="px-6 py-4">{new Date(med.expiryDate).toLocaleDateString('en-IN')}</td>
                <td className="px-6 py-4 text-right">{med.mrp.toFixed(2)}</td>
                <td className="px-6 py-4">{med.quantity}</td>
                <td className="px-6 py-4">{med.gstPercent}%</td>
                <td className="px-6 py-4 flex space-x-2">
                  <button onClick={() => { setEditingMedicine(med); setIsModalOpen(true); }} className="font-medium text-primary hover:underline">Edit</button>
                  <button onClick={() => deleteMedicine(med.id)} className="font-medium text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingMedicine ? 'Edit Medicine' : 'Add Medicine'}>
        <MedicineForm medicine={editingMedicine} onSave={handleSave} onClose={() => { setIsModalOpen(false); setEditingMedicine(null); }} />
      </Modal>
    </div>
  );
};
