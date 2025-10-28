
import React from 'react';
import type { InventoryHook } from '../hooks/useInventory';
import { Card } from './common/Card';
import { ClockIcon } from './icons/ClockIcon';
import { LowStockIcon } from './icons/LowStockIcon';
import { RupeeIcon } from './icons/RupeeIcon';
import { TotalStockIcon } from './icons/TotalStockIcon';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DashboardProps {
    inventory: InventoryHook;
}

export const Dashboard: React.FC<DashboardProps> = ({ inventory }) => {
    const { medicines, sales, expiringSoon, lowStock } = inventory;

    const totalStock = medicines.reduce((sum, med) => sum + med.quantity, 0);
    const expiringSoonCount = expiringSoon(30).length;
    const lowStockCount = lowStock(10).length;
    const todaySales = sales.filter(s => s.date === new Date().toISOString().split('T')[0]);
    const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.grandTotal, 0);

    const salesData = sales.reduce((acc, sale) => {
        const month = new Date(sale.date).toLocaleString('default', { month: 'short' });
        if (!acc[month]) {
            acc[month] = 0;
        }
        acc[month] += sale.grandTotal;
        return acc;
    }, {} as Record<string, number>);

    const chartData = Object.keys(salesData).map(month => ({
        name: month,
        Sales: salesData[month],
    }));

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card
                    title="Total Tablets"
                    value={totalStock.toLocaleString('en-IN')}
                    icon={TotalStockIcon}
                    color="blue"
                />
                <Card
                    title="Expiring Soon (30d)"
                    value={expiringSoonCount.toString()}
                    icon={ClockIcon}
                    color="orange"
                />
                <Card
                    title="Low Stock"
                    value={lowStockCount.toString()}
                    icon={LowStockIcon}
                    color="red"
                />
                <Card
                    title="Today's Sales"
                    value={`₹${todayRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    icon={RupeeIcon}
                    color="green"
                />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-semibold text-gray-700 mb-4">Monthly Sales Summary</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`} />
                            <Legend />
                            <Bar dataKey="Sales" fill="#0d9488" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-semibold text-gray-700 mb-4">Quick Alerts</h2>
                    <div className="space-y-4">
                         <h3 className="font-semibold text-orange-600">Expiring Soon</h3>
                         {expiringSoon(30).length > 0 ? (
                            <ul className="list-disc list-inside text-sm text-gray-600">
                                {expiringSoon(30).slice(0, 3).map(med => (
                                    <li key={med.id}>{med.brandName} (Batch: {med.batchNumber}) - Expires: {new Date(med.expiryDate).toLocaleDateString('en-IN')}</li>
                                ))}
                            </ul>
                         ) : <p className="text-sm text-gray-500">No medicines expiring soon.</p>}
                         
                         <h3 className="font-semibold text-red-600 mt-4">Low Stock Items</h3>
                         {lowStock(10).length > 0 ? (
                            <ul className="list-disc list-inside text-sm text-gray-600">
                                {lowStock(10).slice(0, 3).map(med => (
                                    <li key={med.id}>{med.brandName} - Only {med.quantity} left</li>
                                ))}
                            </ul>
                         ) : <p className="text-sm text-gray-500">All items have sufficient stock.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};
