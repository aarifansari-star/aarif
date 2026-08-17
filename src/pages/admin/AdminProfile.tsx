import React from 'react';
import { useStore } from '../../store';
import { Shield, Mail, User, Key } from 'lucide-react';

export default function AdminProfile() {
  const { adminUser } = useStore();

  if (!adminUser || adminUser.role !== 'admin') {
    return null;
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Admin Profile</h1>
      
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        <div className="flex items-center gap-6 mb-8 border-b border-slate-100 pb-8">
          <div className="bg-pink-100 w-24 h-24 rounded-full flex items-center justify-center flex-shrink-0">
            <Shield className="w-10 h-10 text-pink-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">{adminUser.name}</h2>
            <p className="text-slate-500 mt-1">Store Owner / Primary Admin</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-4">
            <Key className="w-5 h-5 text-slate-400 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Admin ID</p>
              <p className="font-mono font-bold text-pink-600 text-lg">{adminUser.adminId}</p>
              <p className="text-xs text-slate-400 mt-1">Use this to log in securely.</p>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-4">
            <Mail className="w-5 h-5 text-slate-400 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Email Address</p>
              <p className="font-medium text-slate-800">{adminUser.email || 'N/A'}</p>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-4">
            <User className="w-5 h-5 text-slate-400 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Role</p>
              <p className="font-medium text-slate-800 capitalize">{adminUser.role}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
