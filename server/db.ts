import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'database.json');

export interface User {
  id: string;
  role: 'admin' | 'customer';
  phone: string;
  passwordHash: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  email?: string;
  adminId?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  sellingPrice: number;
  originalPrice: number;
  category: string;
  stockStatus: 'In Stock' | 'Out of Stock';
  imageUrl: string;
  hidden: boolean;
}

export interface Order {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
  totalAmount: number;
  status: 'Order Placed' | 'Processing' | 'Ordered from Meesho' | 'Shipped' | 'Delivered' | 'Cancelled';
  createdAt: string;
  
  // Snapshot of customer details at the time of order
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerCity: string;
  customerState: string;
  customerPincode: string;
}

export interface Database {
  users: User[];
  products: Product[];
  orders: Order[];
}

const defaultDb: Database = {
  users: [],
  products: [],
  orders: []
};

export function getDb(): Database {
  if (!fs.existsSync(DB_FILE)) {
    saveDb(defaultDb);
    return defaultDb;
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database:', error);
    return defaultDb;
  }
}

export function saveDb(db: Database) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// Ensure permanent admin exists out of the box
export function initAdmin() {
  const db = getDb();
  const hasAdmin = db.users.some(u => u.role === 'admin');
  if (!hasAdmin) {
    import('bcryptjs').then(bcrypt => {
      db.users.push({
        id: 'admin_permanent',
        role: 'admin',
        adminId: 'ADMIN-MASTER',
        email: 'admin@myresellstore.com',
        phone: 'admin',
        passwordHash: bcrypt.hashSync('admin123', 10),
        name: 'Store Owner',
        address: '',
        city: '',
        state: '',
        pincode: ''
      });
      saveDb(db);
      console.log('Permanent admin account created.');
    });
  }
}
