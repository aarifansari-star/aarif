import React, { useEffect, useState } from 'react';
import { Search, ShoppingCart, Loader2, Plus, Edit, Trash2 } from 'lucide-react';
import { useStore } from '../store';
import { useNavigate, Link } from 'react-router-dom';

interface Product {
  id: string;
  name: string;
  description: string;
  sellingPrice: number;
  originalPrice: number;
  stockStatus: string;
  imageUrl: string;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const { token, addToCart, user, adminUser, adminToken } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/products', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [token]);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.description.toLowerCase().includes(search.toLowerCase())
  );

  const handleBuyNow = (productId: string) => {
    addToCart(productId);
    navigate('/cart');
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      setProducts(products.filter(p => p.id !== id));
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-pink-600" /></div>;
  }

  return (
    <div className="space-y-6">
      {/* Search Bar and Add Button */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center max-w-7xl mx-auto">
        <div className="relative w-full sm:max-w-md">
          <input 
            type="text" 
            placeholder="Search products..." 
            className="w-full pl-12 pr-4 py-3 rounded-full border border-gray-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Search className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
        </div>
        
        <Link 
          to="/add-product" 
          className="w-full sm:w-auto bg-pink-600 text-white px-6 py-3 rounded-full font-bold flex items-center justify-center gap-2 hover:bg-pink-700 shadow-md transition-transform hover:scale-105 whitespace-nowrap"
        >
          <Plus className="w-5 h-5" /> Add New Product
        </Link>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No products found.
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {filteredProducts.map(product => (
            <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow relative group">
              <div className="aspect-square bg-gray-100 relative">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                )}
                {product.originalPrice > product.sellingPrice && (
                  <div className="absolute top-2 left-2 bg-pink-600 text-white text-xs font-bold px-2 py-1 rounded">
                    {Math.round(((product.originalPrice - product.sellingPrice) / product.originalPrice) * 100)}% OFF
                  </div>
                )}
                
                {/* Admin Controls Overlay */}
                {adminUser?.role === 'admin' && (
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                    <button 
                      onClick={(e) => { e.preventDefault(); navigate('/admin/products'); }} 
                      className="bg-white text-blue-600 px-4 py-2 rounded-full shadow-lg hover:bg-blue-50 text-sm font-bold flex items-center gap-2"
                    >
                      <Edit className="w-4 h-4"/> Edit Details
                    </button>
                    <button 
                      onClick={(e) => { e.preventDefault(); handleDelete(product.id); }} 
                      className="bg-white text-red-600 px-4 py-2 rounded-full shadow-lg hover:bg-red-50 text-sm font-bold flex items-center gap-2"
                    >
                      <Trash2 className="w-4 h-4"/> Delete
                    </button>
                  </div>
                )}
              </div>
              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-semibold text-gray-800 line-clamp-2 text-sm md:text-base mb-1">{product.name}</h3>
                <p className="text-xs text-gray-500 line-clamp-1 mb-2">{product.description}</p>
                <div className="mt-auto">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg font-bold text-gray-900">₹{product.sellingPrice}</span>
                    {product.originalPrice > product.sellingPrice && (
                      <span className="text-sm text-gray-400 line-through">₹{product.originalPrice}</span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => addToCart(product.id)}
                      className="flex items-center justify-center gap-1 py-2 px-2 border border-pink-600 text-pink-600 rounded-lg text-sm font-medium hover:bg-pink-50 transition-colors"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span className="hidden sm:inline">Add</span>
                    </button>
                    <button 
                      onClick={() => handleBuyNow(product.id)}
                      className="py-2 px-2 bg-pink-600 text-white rounded-lg text-sm font-medium hover:bg-pink-700 transition-colors"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
