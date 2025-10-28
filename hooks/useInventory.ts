import { useState, useEffect } from 'react';
import type { Medicine, Supplier, Sale, Purchase } from '../types';
import { MOCK_MEDICINES, MOCK_SUPPLIERS, MOCK_SALES, MOCK_PURCHASES } from '../data/mockData';

export const useInventory = () => {
    // Lazy initialization for state from localStorage
    const [medicines, setMedicines] = useState<Medicine[]>(() => {
        try {
            const savedState = localStorage.getItem('arogyaInventoryState');
            return savedState ? JSON.parse(savedState).medicines : MOCK_MEDICINES;
        } catch {
            return MOCK_MEDICINES;
        }
    });
    const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
        try {
            const savedState = localStorage.getItem('arogyaInventoryState');
            return savedState ? JSON.parse(savedState).suppliers : MOCK_SUPPLIERS;
        } catch {
            return MOCK_SUPPLIERS;
        }
    });
    const [sales, setSales] = useState<Sale[]>(() => {
        try {
            const savedState = localStorage.getItem('arogyaInventoryState');
            return savedState ? JSON.parse(savedState).sales : MOCK_SALES;
        } catch {
            return MOCK_SALES;
        }
    });
    const [purchases, setPurchases] = useState<Purchase[]>(() => {
        try {
            const savedState = localStorage.getItem('arogyaInventoryState');
            return savedState ? JSON.parse(savedState).purchases : MOCK_PURCHASES;
        } catch {
            return MOCK_PURCHASES;
        }
    });
    const [nextInvoiceNumber, setNextInvoiceNumber] = useState<number>(() => {
        try {
            const savedInvoiceNum = localStorage.getItem('arogyaNextInvoiceNumber');
            return savedInvoiceNum ? JSON.parse(savedInvoiceNum) : 1004;
        } catch {
            return 1004;
        }
    });

    // Effect to save state to localStorage whenever it changes
    useEffect(() => {
        try {
            const stateToSave = { medicines, suppliers, sales, purchases };
            localStorage.setItem('arogyaInventoryState', JSON.stringify(stateToSave));
            localStorage.setItem('arogyaNextInvoiceNumber', JSON.stringify(nextInvoiceNumber));
        } catch (error) {
            console.error("Could not save state to localStorage", error);
        }
    }, [medicines, suppliers, sales, purchases, nextInvoiceNumber]);

  // --- Medicine Management ---
  const addMedicine = (medicine: Omit<Medicine, 'id'>) => {
    const newMedicine: Medicine = { ...medicine, id: crypto.randomUUID() };
    setMedicines(prev => [...prev, newMedicine]);
  };

  const updateMedicine = (updatedMedicine: Medicine) => {
    setMedicines(prev => prev.map(med => med.id === updatedMedicine.id ? updatedMedicine : med));
  };

  const deleteMedicine = (medicineId: string) => {
    setMedicines(prev => prev.filter(med => med.id !== medicineId));
  };

  // --- Sales Management ---
  const addSale = (sale: Omit<Sale, 'id' | 'invoiceNumber' | 'date'>) => {
    const newSale: Sale = {
      ...sale,
      id: crypto.randomUUID(),
      invoiceNumber: `INV-${nextInvoiceNumber}`,
      date: new Date().toISOString().split('T')[0]
    };

    setSales(prev => [newSale, ...prev]);
    setNextInvoiceNumber(prev => prev + 1);

    // Decrement stock
    setMedicines(prevMeds => {
      const updatedMeds = [...prevMeds];
      newSale.items.forEach(item => {
        const medIndex = updatedMeds.findIndex(m => m.id === item.medicineId);
        if (medIndex !== -1) {
          updatedMeds[medIndex].quantity -= item.quantity;
        }
      });
      return updatedMeds;
    });
    return newSale;
  };

  // --- Purchase Management ---
  const addPurchase = (purchase: Omit<Purchase, 'id' | 'orderNumber' | 'date'>) => {
    const newPurchase: Purchase = {
      ...purchase,
      id: crypto.randomUUID(),
      orderNumber: `PO-${Date.now()}`,
      date: new Date().toISOString().split('T')[0]
    };
    
    setPurchases(prev => [newPurchase, ...prev]);
    
    // Increment stock
    setMedicines(prevMeds => {
      const updatedMeds = [...prevMeds];
      newPurchase.items.forEach(item => {
        const medIndex = updatedMeds.findIndex(m => m.id === item.medicineId);
        if (medIndex !== -1) {
          updatedMeds[medIndex].quantity += item.quantity;
        }
      });
      return updatedMeds;
    });
  };

  // --- Derived Data & Reports ---
  const getMedicineById = (id: string) => medicines.find(m => m.id === id);

  const expiringSoon = (days = 30) => {
    const today = new Date();
    const thresholdDate = new Date();
    thresholdDate.setDate(today.getDate() + days);
    return medicines.filter(med => new Date(med.expiryDate) <= thresholdDate);
  };

  const lowStock = (threshold = 10) => {
    return medicines.filter(med => med.quantity <= threshold);
  };

  return {
    medicines,
    suppliers,
    sales,
    purchases,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    addSale,
    addPurchase,
    getMedicineById,
    expiringSoon,
    lowStock
  };
};

export type InventoryHook = ReturnType<typeof useInventory>;