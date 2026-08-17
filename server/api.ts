import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb, saveDb, Product, Order, User } from './db.js';
import crypto from 'crypto';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'meesho_resell_secret_key_123';

// --- Middleware ---
function authMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    (req as any).user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

function adminMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  const user = (req as any).user;
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Admin access required' });
  }
  next();
}

// --- Auth Routes ---
router.get('/auth/check-setup', (req, res) => {
  const db = getDb();
  // Check if there is a REAL admin (not the dummy admin_1)
  const realAdminExists = db.users.some(u => u.role === 'admin' && u.id !== 'admin_1');
  res.json({ hasAdmin: realAdminExists });
});

router.post('/auth/setup-admin', (req, res) => {
  const { name, email, password } = req.body;
  const db = getDb();
  
  const realAdminExists = db.users.some(u => u.role === 'admin' && u.id !== 'admin_1');
  if (realAdminExists) {
    return res.status(400).json({ error: 'Admin account already setup' });
  }

  // Remove dummy admin if exists
  db.users = db.users.filter(u => u.id !== 'admin_1');

  const adminId = `ADMIN-${Math.floor(1000 + Math.random() * 9000)}`;
  const newAdmin: User = {
    id: crypto.randomUUID(),
    role: 'admin',
    adminId,
    email,
    name,
    passwordHash: bcrypt.hashSync(password, 10),
    phone: '', address: '', city: '', state: '', pincode: ''
  };

  db.users.push(newAdmin);
  saveDb(db);

  const token = jwt.sign({ id: newAdmin.id, role: newAdmin.role }, JWT_SECRET);
  res.json({ token, user: { id: newAdmin.id, name: newAdmin.name, role: newAdmin.role, adminId: newAdmin.adminId, email: newAdmin.email } });
});

router.post('/auth/register', (req, res) => {
  const { phone, password, name, address, city, state, pincode } = req.body;
  const db = getDb();
  
  if (db.users.find(u => u.phone === phone)) {
    return res.status(400).json({ error: 'Phone number already registered' });
  }

  const newUser: User = {
    id: crypto.randomUUID(),
    role: 'customer',
    phone,
    passwordHash: bcrypt.hashSync(password, 10),
    name,
    address,
    city,
    state,
    pincode
  };

  db.users.push(newUser);
  saveDb(db);

  const token = jwt.sign({ id: newUser.id, role: newUser.role }, JWT_SECRET);
  res.json({ token, user: { id: newUser.id, name: newUser.name, phone: newUser.phone, role: newUser.role } });
});

router.post('/auth/login', (req, res) => {
  const { phone, password } = req.body;
  const db = getDb();
  
  const user = db.users.find(u => u.phone === phone || u.adminId === phone || u.email === phone);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid phone or password' });
  }

  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
  res.json({ token, user: { id: user.id, name: user.name, phone: user.phone, role: user.role } });
});

router.get('/auth/me', authMiddleware, (req, res) => {
  const userId = (req as any).user.id;
  const db = getDb();
  const user = db.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  
  const { passwordHash, ...safeUser } = user;
  res.json({ user: safeUser });
});

router.put('/auth/profile', authMiddleware, (req, res) => {
  const userId = (req as any).user.id;
  const { name, address, city, state, pincode } = req.body;
  
  const db = getDb();
  const userIndex = db.users.findIndex(u => u.id === userId);
  if (userIndex === -1) return res.status(404).json({ error: 'User not found' });
  
  db.users[userIndex] = { ...db.users[userIndex], name, address, city, state, pincode };
  saveDb(db);
  
  const { passwordHash, ...safeUser } = db.users[userIndex];
  res.json({ user: safeUser });
});

// --- Product Routes ---
router.get('/products', (req, res) => {
  const db = getDb();
  // If admin, return all. If customer, return non-hidden.
  const token = req.headers.authorization?.split(' ')[1];
  let isAdmin = false;
  if (token) {
    try {
      const decoded = jwt.decode(token) as any;
      if (decoded && decoded.role === 'admin') isAdmin = true;
    } catch(e) {}
  }
  
  const products = isAdmin ? db.products : db.products.filter(p => !p.hidden && p.stockStatus === 'In Stock');
  res.json(products);
});

router.post('/products', authMiddleware, adminMiddleware, (req, res) => {
  const product: Product = {
    id: crypto.randomUUID(),
    ...req.body,
    hidden: req.body.hidden || false
  };
  const db = getDb();
  db.products.push(product);
  saveDb(db);
  res.json(product);
});

router.put('/products/:id', authMiddleware, adminMiddleware, (req, res) => {
  const db = getDb();
  const index = db.products.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Not found' });
  
  db.products[index] = { ...db.products[index], ...req.body };
  saveDb(db);
  res.json(db.products[index]);
});

router.delete('/products/:id', authMiddleware, adminMiddleware, (req, res) => {
  const db = getDb();
  db.products = db.products.filter(p => p.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

// --- Order Routes ---
router.post('/orders', authMiddleware, (req, res) => {
  const userId = (req as any).user.id;
  const { items } = req.body; // Array of { productId, quantity }
  const db = getDb();
  
  const user = db.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const newOrders: Order[] = [];
  
  for (const item of items) {
    const product = db.products.find(p => p.id === item.productId);
    if (!product) continue;
    
    newOrders.push({
      id: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId,
      productId: product.id,
      quantity: item.quantity,
      totalAmount: product.sellingPrice * item.quantity,
      status: 'Order Placed',
      createdAt: new Date().toISOString(),
      customerName: user.name,
      customerPhone: user.phone,
      customerAddress: user.address,
      customerCity: user.city,
      customerState: user.state,
      customerPincode: user.pincode
    });
  }
  
  db.orders.push(...newOrders);
  saveDb(db);
  res.json({ success: true, orders: newOrders });
});

router.get('/orders/my', authMiddleware, (req, res) => {
  const userId = (req as any).user.id;
  const db = getDb();
  
  const myOrders = db.orders.filter(o => o.userId === userId).map(order => {
    const product = db.products.find(p => p.id === order.productId);
    return { ...order, product };
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  res.json(myOrders);
});

// --- Admin Orders Routes ---
router.get('/admin/orders', authMiddleware, adminMiddleware, (req, res) => {
  const db = getDb();
  const orders = db.orders.map(order => {
    const product = db.products.find(p => p.id === order.productId);
    return { ...order, product };
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  res.json(orders);
});

router.put('/admin/orders/:id/status', authMiddleware, adminMiddleware, (req, res) => {
  const db = getDb();
  const index = db.orders.findIndex(o => o.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Not found' });
  
  db.orders[index].status = req.body.status;
  saveDb(db);
  res.json(db.orders[index]);
});

router.get('/admin/customers', authMiddleware, adminMiddleware, (req, res) => {
  const db = getDb();
  const customers = db.users.filter(u => u.role === 'customer').map(u => {
    const { passwordHash, ...safeUser } = u;
    return safeUser;
  });
  res.json(customers);
});

router.get('/admin/stats', authMiddleware, adminMiddleware, (req, res) => {
  const db = getDb();
  const stats = {
    totalProducts: db.products.length,
    totalOrders: db.orders.length,
    pendingOrders: db.orders.filter(o => o.status === 'Order Placed' || o.status === 'Processing').length,
    deliveredOrders: db.orders.filter(o => o.status === 'Delivered').length,
    cancelledOrders: db.orders.filter(o => o.status === 'Cancelled').length,
    totalSales: db.orders.filter(o => o.status !== 'Cancelled').reduce((sum, o) => sum + o.totalAmount, 0)
  };
  res.json(stats);
});

export default router;
