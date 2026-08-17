import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Upload } from 'lucide-react';

export default function AddProduct() {
  const { adminToken } = useStore();
  const navigate = useNavigate();

  // Product Form State
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    sellingPrice: '',
    originalPrice: '',
    stockStatus: 'In Stock',
    imageUrl: '',
    hidden: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, imageUrl: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
        body: JSON.stringify({
          ...formData,
          sellingPrice: Number(formData.sellingPrice),
          originalPrice: Number(formData.originalPrice)
        })
      });
      if (res.ok) {
        navigate('/admin/products');
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to add product');
      }
    } catch (error) {
      alert('Error adding product');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Add New Product</h1>
      
      <form onSubmit={handleAddProduct} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
            <input type="text" required className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Stylish Women's Kurti" />
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <input type="text" required className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} placeholder="e.g. Kurti, Saree, Shoes" />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea rows={3} className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Detailed product description..." />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Selling Price (₹)</label>
            <input type="number" required className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" value={formData.sellingPrice} onChange={e => setFormData({...formData, sellingPrice: e.target.value})} placeholder="499" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Original Price (₹)</label>
            <input type="number" required className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" value={formData.originalPrice} onChange={e => setFormData({...formData, originalPrice: e.target.value})} placeholder="999" />
          </div>

          <div className="md:col-span-2 border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gray-50 text-center">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <label className="block text-sm font-medium mb-2 text-gray-700">Upload Product Photo</label>
            <input type="file" accept="image/*" onChange={handleImageUpload} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pink-100 file:text-pink-700 hover:file:bg-pink-200 mx-auto max-w-sm" />
            {formData.imageUrl && (
              <div className="mt-4 flex justify-center">
                <img src={formData.imageUrl} alt="Preview" className="w-32 h-32 object-cover rounded-lg shadow-sm border border-gray-200" />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock / Available</label>
            <select className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" value={formData.stockStatus} onChange={e => setFormData({...formData, stockStatus: e.target.value})}>
              <option value="In Stock">In Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>
        
        <div className="flex justify-end gap-4 pt-6 border-t mt-6">
          <button type="button" onClick={() => navigate('/admin/products')} className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="px-8 py-3 bg-pink-600 text-white rounded-lg font-bold hover:bg-pink-700 transition-colors disabled:opacity-50">
            {isSubmitting ? 'Saving...' : 'Add Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
