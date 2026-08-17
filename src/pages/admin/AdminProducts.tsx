import React, { useState, useEffect } from 'react';
import { useStore } from '../../store';
import { Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';

export default function AdminProducts() {
  const { adminToken } = useStore();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    sellingPrice: '',
    originalPrice: '',
    category: '',
    stockStatus: 'In Stock',
    imageUrl: '',
    hidden: false
  });

  const fetchProducts = () => {
    fetch('/api/products', { headers: { 'Authorization': `Bearer ${adminToken}` } })
      .then(res => res.json())
      .then(data => { setProducts(data); setLoading(false); });
  };

  useEffect(() => { fetchProducts(); }, [adminToken]);

  const handleOpenModal = (product: any = null) => {
    if (product) {
      setEditingId(product.id);
      setFormData({
        name: product.name,
        description: product.description,
        sellingPrice: product.sellingPrice,
        originalPrice: product.originalPrice,
        category: product.category || '',
        stockStatus: product.stockStatus,
        imageUrl: product.imageUrl,
        hidden: product.hidden
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '', description: '', sellingPrice: '', originalPrice: '', category: '', stockStatus: 'In Stock', imageUrl: '', hidden: false
      });
    }
    setShowModal(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `/api/products/${editingId}` : '/api/products';
    const method = editingId ? 'PUT' : 'POST';

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({
        ...formData,
        sellingPrice: Number(formData.sellingPrice),
        originalPrice: Number(formData.originalPrice)
      })
    });
    
    setShowModal(false);
    fetchProducts();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      fetchProducts();
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Manage Products</h1>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-pink-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-pink-700"
        >
          <Plus className="w-5 h-5" /> Add Product
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-4 font-semibold text-slate-600">Image</th>
              <th className="p-4 font-semibold text-slate-600">Name</th>
              <th className="p-4 font-semibold text-slate-600">Price</th>
              <th className="p-4 font-semibold text-slate-600">Status</th>
              <th className="p-4 font-semibold text-slate-600">Visibility</th>
              <th className="p-4 font-semibold text-slate-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map(p => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="p-4">
                  <div className="w-12 h-12 bg-gray-100 rounded flex-shrink-0 overflow-hidden">
                    {p.imageUrl ? <img src={p.imageUrl} alt="" className="w-full h-full object-cover"/> : null}
                  </div>
                </td>
                <td className="p-4 font-medium text-slate-800">{p.name}</td>
                <td className="p-4">
                  <div className="text-pink-600 font-bold">₹{p.sellingPrice}</div>
                  <div className="text-xs text-slate-400 line-through">₹{p.originalPrice}</div>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${p.stockStatus === 'In Stock' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {p.stockStatus}
                  </span>
                </td>
                <td className="p-4">
                  {p.hidden ? <span className="text-slate-400 flex items-center gap-1"><EyeOff className="w-4 h-4"/> Hidden</span> : <span className="text-blue-600 flex items-center gap-1"><Eye className="w-4 h-4"/> Visible</span>}
                </td>
                <td className="p-4 text-right">
                  <button onClick={() => handleOpenModal(p)} className="p-2 text-slate-500 hover:text-blue-600 transition-colors"><Edit className="w-5 h-5"/></button>
                  <button onClick={() => handleDelete(p.id)} className="p-2 text-slate-500 hover:text-red-600 transition-colors"><Trash2 className="w-5 h-5"/></button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-slate-500">No products found. Click "Add Product" to create one.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[100]">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1">Product Name</label>
                  <input type="text" required className="w-full border p-2 rounded" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <input type="text" required placeholder="e.g. Kurti, Shoes, Electronics" className="w-full border p-2 rounded" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea rows={3} className="w-full border p-2 rounded" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Selling Price (₹)</label>
                  <input type="number" required className="w-full border p-2 rounded" value={formData.sellingPrice} onChange={e => setFormData({...formData, sellingPrice: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Original Price (₹)</label>
                  <input type="number" required className="w-full border p-2 rounded" value={formData.originalPrice} onChange={e => setFormData({...formData, originalPrice: e.target.value})} />
                </div>
                <div className="sm:col-span-2 border border-dashed border-slate-300 rounded-lg p-4 bg-slate-50 text-center">
                  <label className="block text-sm font-medium mb-2 text-slate-700">Upload Product Photo</label>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100" />
                  {formData.imageUrl && (
                    <div className="mt-4 flex justify-center">
                      <img src={formData.imageUrl} alt="Preview" className="w-32 h-32 object-cover rounded-lg shadow-sm border border-slate-200" />
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Stock Status</label>
                  <select className="w-full border p-2 rounded" value={formData.stockStatus} onChange={e => setFormData({...formData, stockStatus: e.target.value})}>
                    <option value="In Stock">In Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 mt-6">
                  <input type="checkbox" id="hidden" checked={formData.hidden} onChange={e => setFormData({...formData, hidden: e.target.checked})} className="w-4 h-4" />
                  <label htmlFor="hidden" className="text-sm font-medium text-slate-700">Hide from customers</label>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded font-medium hover:bg-slate-50">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-pink-600 text-white rounded font-medium hover:bg-pink-700">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
