import React, { useEffect, useState } from 'react';
import { useStore } from '../../store';
import { Package, ShoppingBag, Truck, CheckCircle, XCircle } from 'lucide-react';

export default function AdminDashboard() {
  const { adminToken } = useStore();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch('/api/admin/stats', {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    })
      .then(res => res.json())
      .then(data => setStats(data));
  }, [adminToken]);

  if (!stats) return <div className="p-8">Loading stats...</div>;

  const statCards = [
    { title: 'Total Sales', value: `₹${stats.totalSales}`, icon: ShoppingBag, color: 'text-emerald-500', bg: 'bg-emerald-100' },
    { title: 'Pending Orders', value: stats.pendingOrders, icon: Truck, color: 'text-amber-500', bg: 'bg-amber-100' },
    { title: 'Total Products', value: stats.totalProducts, icon: Package, color: 'text-blue-500', bg: 'bg-blue-100' },
    { title: 'Delivered', value: stats.deliveredOrders, icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-100' },
    { title: 'Cancelled', value: stats.cancelledOrders, icon: XCircle, color: 'text-red-500', bg: 'bg-red-100' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card, idx) => (
          <div key={idx} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center gap-4">
            <div className={`p-4 rounded-full ${card.bg}`}>
              <card.icon className={`w-8 h-8 ${card.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{card.title}</p>
              <h3 className="text-2xl font-bold text-slate-800">{card.value}</h3>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
