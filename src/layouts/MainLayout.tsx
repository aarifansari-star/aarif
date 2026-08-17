import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, User, LogOut, ShoppingCart } from 'lucide-react';
import { useStore } from '../store';

export default function MainLayout() {
  const { cart, logout } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-pink-600">MY RESELL STORE</Link>
          
          <div className="flex items-center gap-4">
            <Link to="/cart" className="relative p-2 text-gray-600 hover:text-pink-600">
              <ShoppingCart className="w-6 h-6" />
              {cartItemCount > 0 && (
                <span className="absolute top-0 right-0 bg-pink-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 pb-24 md:pb-6">
        <Outlet />
      </main>

      {/* Bottom Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 w-full bg-white border-t border-gray-200 px-6 py-3 flex justify-between items-center z-50 text-xs">
        <Link to="/" className={`flex flex-col items-center gap-1 ${location.pathname === '/' ? 'text-pink-600' : 'text-gray-500'}`}>
          <Home className="w-6 h-6" />
          <span>Home</span>
        </Link>
        <Link to="/orders" className={`flex flex-col items-center gap-1 ${location.pathname === '/orders' ? 'text-pink-600' : 'text-gray-500'}`}>
          <ShoppingBag className="w-6 h-6" />
          <span>Orders</span>
        </Link>
        <Link to="/profile" className={`flex flex-col items-center gap-1 ${location.pathname === '/profile' ? 'text-pink-600' : 'text-gray-500'}`}>
          <User className="w-6 h-6" />
          <span>Profile</span>
        </Link>
        <button onClick={handleLogout} className="flex flex-col items-center gap-1 text-gray-500">
          <LogOut className="w-6 h-6" />
          <span>Logout</span>
        </button>
      </nav>

      {/* Desktop Sidebar/Footer equivalent if needed, but we keep it simple */}
    </div>
  );
}
