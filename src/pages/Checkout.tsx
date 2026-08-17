import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { CheckCircle2 } from 'lucide-react';

export default function Checkout() {
  const { user, cart, token, clearCart } = useStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderIds, setOrderIds] = useState<string[]>([]);

  if (cart.length === 0 && !success) {
    navigate('/');
    return null;
  }

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ items: cart })
      });
      
      const data = await res.json();
      if (res.ok) {
        setOrderIds(data.orders.map((o: any) => o.id));
        setSuccess(true);
        clearCart();
      } else {
        alert(data.error || 'Failed to place order');
      }
    } catch (err) {
      alert('Error placing order');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto text-center py-16">
        <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Order Placed!</h1>
        <p className="text-gray-600 mb-8">
          Thank you for your order. We have received your request and will process it shortly.
        </p>
        <div className="bg-gray-50 p-4 rounded-lg mb-8 text-left text-sm text-gray-700">
          <p className="font-semibold mb-2">Order IDs:</p>
          <ul className="list-disc pl-5 space-y-1 text-gray-600">
            {orderIds.map(id => <li key={id}>{id}</li>)}
          </ul>
        </div>
        <button 
          onClick={() => navigate('/orders')}
          className="bg-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-pink-700 w-full"
        >
          View My Orders
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Checkout</h1>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-lg font-semibold border-b pb-3 mb-4">Delivery Details</h2>
        <div className="space-y-3 text-gray-700">
          <p><span className="font-medium">Name:</span> {user?.name}</p>
          <p><span className="font-medium">Phone:</span> {user?.phone}</p>
          <p><span className="font-medium">Address:</span> {user?.address}</p>
          <p><span className="font-medium">City:</span> {user?.city}</p>
          <p><span className="font-medium">State:</span> {user?.state}</p>
          <p><span className="font-medium">Pincode:</span> {user?.pincode}</p>
        </div>
        <div className="mt-4 text-sm text-amber-600 bg-amber-50 p-3 rounded">
          Please verify your address. To change it, update your Profile first.
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold border-b pb-3 mb-4">Order Summary</h2>
        <p className="text-gray-600 mb-6">You have {cart.reduce((a,c)=>a+c.quantity,0)} items in your cart.</p>
        
        <button 
          onClick={handlePlaceOrder}
          disabled={loading}
          className="w-full bg-pink-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-pink-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Processing...' : 'Confirm & Place Order'}
        </button>
        <p className="text-xs text-center text-gray-400 mt-4">Cash on Delivery will be selected when we process your order.</p>
      </div>
    </div>
  );
}
