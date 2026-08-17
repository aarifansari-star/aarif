import React, { useState, useEffect } from 'react';
import { useStore } from '../../store';
import { Copy, Check, ChevronDown } from 'lucide-react';

export default function AdminOrders() {
  const { adminToken } = useStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchOrders = () => {
    fetch('/api/admin/orders', { headers: { 'Authorization': `Bearer ${adminToken}` } })
      .then(res => res.json())
      .then(data => { setOrders(data); setLoading(false); });
  };

  useEffect(() => { fetchOrders(); }, [adminToken]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    await fetch(`/api/admin/orders/${orderId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({ status: newStatus })
    });
    fetchOrders();
  };

  const copyDetails = (order: any) => {
    const text = `Name: ${order.customerName}\nPhone: ${order.customerPhone}\nAddress: ${order.customerAddress}\nCity: ${order.customerCity}\nState: ${order.customerState}\nPincode: ${order.customerPincode}`;
    navigator.clipboard.writeText(text);
    setCopiedId(order.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const statusOptions = ['Order Placed', 'Processing', 'Ordered from Meesho', 'Shipped', 'Delivered', 'Cancelled'];

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Manage Orders</h1>

      <div className="space-y-6">
        {orders.map(order => (
          <div key={order.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 p-4 border-b border-slate-200 flex flex-col md:flex-row justify-between md:items-center gap-4">
              <div>
                <span className="text-sm font-semibold text-slate-800">Order ID: {order.id}</span>
                <span className="text-xs text-slate-500 ml-4">{new Date(order.createdAt).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-600">Status:</span>
                <select 
                  className="border border-slate-300 rounded p-1 text-sm bg-white font-medium"
                  value={order.status}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                >
                  {statusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>
            </div>

            <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Product Info */}
              <div className="flex gap-4">
                <div className="w-24 h-24 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                  {order.product?.imageUrl && <img src={order.product.imageUrl} className="w-full h-full object-cover" />}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 line-clamp-2">{order.product?.name}</h3>
                  <div className="text-sm text-slate-500 mt-1">Quantity: {order.quantity}</div>
                  <div className="text-lg font-bold text-pink-600 mt-2">₹{order.totalAmount}</div>
                </div>
              </div>

              {/* Customer Info */}
              <div className="bg-blue-50 rounded-lg p-4 relative border border-blue-100">
                <button 
                  onClick={() => copyDetails(order)}
                  className="absolute top-4 right-4 flex items-center gap-1 text-xs font-medium bg-white border border-blue-200 text-blue-700 px-2 py-1 rounded shadow-sm hover:bg-blue-50 transition-colors"
                >
                  {copiedId === order.id ? <><Check className="w-3 h-3"/> Copied</> : <><Copy className="w-3 h-3"/> Copy Customer Details</>}
                </button>
                <h4 className="font-semibold text-blue-900 mb-2">Delivery Details</h4>
                <p className="text-sm text-blue-800"><span className="font-medium">Name:</span> {order.customerName}</p>
                <p className="text-sm text-blue-800"><span className="font-medium">Phone:</span> {order.customerPhone}</p>
                <p className="text-sm text-blue-800 mt-2"><span className="font-medium">Address:</span><br/>{order.customerAddress}</p>
                <p className="text-sm text-blue-800">{order.customerCity}, {order.customerState} - {order.customerPincode}</p>
              </div>
            </div>
          </div>
        ))}
        {orders.length === 0 && (
          <div className="text-center p-12 bg-white rounded-xl border text-slate-500">No orders received yet.</div>
        )}
      </div>
    </div>
  );
}
