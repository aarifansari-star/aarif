import React, { useEffect, useState } from 'react';
import { useStore } from '../store';
import { Package, Clock, CheckCircle, Truck, XCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export default function MyOrders() {
  const { token } = useStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/orders/my', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setOrders(data);
        setLoading(false);
      });
  }, [token]);

  if (loading) return <div className="p-8 text-center">Loading orders...</div>;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Order Placed': return <Package className="w-5 h-5 text-blue-500" />;
      case 'Processing': return <Clock className="w-5 h-5 text-amber-500" />;
      case 'Ordered from Meesho': return <Truck className="w-5 h-5 text-indigo-500" />;
      case 'Shipped': return <Truck className="w-5 h-5 text-purple-500" />;
      case 'Delivered': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'Cancelled': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <Package className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered': return 'bg-green-100 text-green-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      case 'Ordered from Meesho': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-amber-100 text-amber-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Orders</h1>
      
      {orders.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center text-gray-500">
          You haven't placed any orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b pb-4 mb-4 gap-2">
                <div>
                  <span className="text-xs text-gray-500">Order ID: {order.id}</span>
                  <div className="text-sm text-gray-600">{new Date(order.createdAt).toLocaleString()}</div>
                </div>
                <div className={cn("px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-2 w-max", getStatusColor(order.status))}>
                  {getStatusIcon(order.status)}
                  {order.status}
                </div>
              </div>
              
              <div className="flex gap-4">
                <div className="w-20 h-20 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                  {order.product?.imageUrl ? (
                    <img src={order.product.imageUrl} alt={order.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No Img</div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800 text-sm sm:text-base line-clamp-2">{order.product?.name || 'Product unavailable'}</h3>
                  <div className="text-sm text-gray-500 mt-1">Qty: {order.quantity}</div>
                  <div className="text-pink-600 font-bold mt-2">₹{order.totalAmount}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
