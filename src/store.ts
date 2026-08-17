import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  name: string;
  phone: string;
  role: 'admin' | 'customer';
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  email?: string;
  adminId?: string;
}

interface CartItem {
  productId: string;
  quantity: number;
}

interface AppState {
  // Customer Session
  token: string | null;
  user: User | null;
  cart: CartItem[];
  setAuth: (token: string, user: User) => void;
  updateUser: (user: Partial<User>) => void;
  logout: () => void;
  
  // Admin Session
  adminToken: string | null;
  adminUser: User | null;
  setAdminAuth: (token: string, user: User) => void;
  adminLogout: () => void;

  // Cart Methods
  addToCart: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      cart: [],
      adminToken: null,
      adminUser: null,
      setAuth: (token, user) => set({ token, user }),
      updateUser: (userData) => set((state) => ({ user: state.user ? { ...state.user, ...userData } : null })),
      logout: () => set({ token: null, user: null, cart: [] }),
      setAdminAuth: (adminToken, adminUser) => set({ adminToken, adminUser }),
      adminLogout: () => set({ adminToken: null, adminUser: null }),
      addToCart: (productId) => set((state) => {
        const existing = state.cart.find(item => item.productId === productId);
        if (existing) {
          return { cart: state.cart.map(item => item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item) };
        }
        return { cart: [...state.cart, { productId, quantity: 1 }] };
      }),
      removeFromCart: (productId) => set((state) => ({
        cart: state.cart.filter(item => item.productId !== productId)
      })),
      updateCartQuantity: (productId, quantity) => set((state) => ({
        cart: state.cart.map(item => item.productId === productId ? { ...item, quantity } : item)
      })),
      clearCart: () => set({ cart: [] })
    }),
    {
      name: 'meesho-resell-storage',
    }
  )
);
