import React, { useEffect, useState } from 'react';
import { useStore } from '../../store';
import { Users, Mail, MapPin, Phone } from 'lucide-react';

export default function AdminCustomers() {
  const { adminToken } = useStore();
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/customers', { headers: { 'Authorization': `Bearer ${adminToken}` } })
      .then(res => res.json())
      .then(data => {
        setCustomers(data);
        setLoading(false);
      });
  }, [adminToken]);

  if (loading) return <div className="p-8">Loading customers...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-6 h-6 text-pink-500" />
            Customers
          </h1>
          <p className="text-slate-500 text-sm mt-1">Manage your registered customers.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {customers.map((customer) => (
          <div key={customer.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b pb-4 mb-4">
                <h3 className="font-bold text-lg text-slate-800">{customer.name}</h3>
                <span className="text-xs bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full font-medium">Customer</span>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-slate-600">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span className="text-sm font-medium">{customer.phone}</span>
                </div>
                {customer.email && (
                  <div className="flex items-center gap-3 text-slate-600">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span className="text-sm">{customer.email}</span>
                  </div>
                )}
                {customer.address && (
                  <div className="flex items-start gap-3 text-slate-600">
                    <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                    <div className="text-sm">
                      <p>{customer.address}</p>
                      <p>{customer.city}, {customer.state} - {customer.pincode}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {customers.length === 0 && (
          <div className="col-span-1 lg:col-span-2 text-center p-12 bg-white rounded-xl border border-dashed border-slate-300">
            <p className="text-slate-500">No customers registered yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
