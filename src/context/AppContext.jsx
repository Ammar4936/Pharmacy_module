import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const AppContext = createContext();
export const useApp = () => useContext(AppContext);

const INITIAL_INVENTORY = [
  { id: 1, name: 'Paracetamol 500mg', category: 'Analgesic', price: 85, stock: 450, threshold: 50, expiry: '2026-12-31', batch: 'B2024-001', supplier: 'PharmaCo', unit: 'Tablets' },
  { id: 2, name: 'Amoxicillin 250mg', category: 'Antibiotic', price: 320, stock: 120, threshold: 30, expiry: '2025-08-15', batch: 'B2024-002', supplier: 'MediSupply', unit: 'Capsules' },
  { id: 3, name: 'Metformin 500mg', category: 'Antidiabetic', price: 150, stock: 25, threshold: 50, expiry: '2026-06-30', batch: 'B2024-003', supplier: 'DiabaCare', unit: 'Tablets' },
  { id: 4, name: 'Omeprazole 20mg', category: 'Antacid', price: 200, stock: 300, threshold: 40, expiry: '2026-09-30', batch: 'B2024-004', supplier: 'GastroPharma', unit: 'Capsules' },
  { id: 5, name: 'Cetirizine 10mg', category: 'Antihistamine', price: 95, stock: 18, threshold: 30, expiry: '2025-11-30', batch: 'B2024-005', supplier: 'AllergyRx', unit: 'Tablets' },
  { id: 6, name: 'Ibuprofen 400mg', category: 'Anti-inflammatory', price: 110, stock: 200, threshold: 50, expiry: '2026-03-31', batch: 'B2024-006', supplier: 'PharmaCo', unit: 'Tablets' },
  { id: 7, name: 'Atorvastatin 20mg', category: 'Cardiovascular', price: 420, stock: 80, threshold: 25, expiry: '2026-07-31', batch: 'B2024-007', supplier: 'HeartCare', unit: 'Tablets' },
  { id: 8, name: 'Azithromycin 500mg', category: 'Antibiotic', price: 650, stock: 45, threshold: 20, expiry: '2025-10-31', batch: 'B2024-008', supplier: 'MediSupply', unit: 'Tablets' },
  { id: 9, name: 'Vitamin C 1000mg', category: 'Supplement', price: 280, stock: 600, threshold: 100, expiry: '2027-01-31', batch: 'B2024-009', supplier: 'VitaPlus', unit: 'Tablets' },
  { id: 10, name: 'Pantoprazole 40mg', category: 'Antacid', price: 340, stock: 12, threshold: 20, expiry: '2025-05-31', batch: 'B2024-010', supplier: 'GastroPharma', unit: 'Tablets' },
];

const INITIAL_ORDERS = [
  { id: 'ORD-001', customer: 'Ahmed Khan', phone: '0300-1234567', items: [{name:'Paracetamol 500mg',qty:2,price:85},{name:'Ibuprofen 400mg',qty:1,price:110}], total: 280, status: 'Pending', date: '2026-04-27', address: 'House 12, Block B, Gulberg, Lahore', delivery: 'Standard', payMethod: 'Cash' },
  { id: 'ORD-002', customer: 'Sara Malik', phone: '0321-9876543', items: [{name:'Amoxicillin 250mg',qty:1,price:320},{name:'Vitamin C 1000mg',qty:2,price:280}], total: 880, status: 'Confirmed', date: '2026-04-27', address: 'Flat 3, DHA Phase 5, Lahore', delivery: 'Express', payMethod: 'Card' },
  { id: 'ORD-003', customer: 'Usman Ali', phone: '0333-5552222', items: [{name:'Metformin 500mg',qty:3,price:150}], total: 450, status: 'Dispatched', date: '2026-04-26', address: 'Street 7, Model Town, Lahore', delivery: 'Standard', payMethod: 'Cash' },
  { id: 'ORD-004', customer: 'Fatima Noor', phone: '0312-7778899', items: [{name:'Cetirizine 10mg',qty:1,price:95},{name:'Omeprazole 20mg',qty:1,price:200}], total: 295, status: 'Delivered', date: '2026-04-25', address: 'House 45, Johar Town, Lahore', delivery: 'Standard', payMethod: 'Cash' },
  { id: 'ORD-005', customer: 'Bilal Raza', phone: '0345-1112233', items: [{name:'Atorvastatin 20mg',qty:2,price:420}], total: 840, status: 'Delivered', date: '2026-04-25', address: 'Block C, Bahria Town, Lahore', delivery: 'Express', payMethod: 'Card' },
];

const INITIAL_STAFF = [
  { id: 1, name: 'Dr. Ayesha Siddiqi', role: 'Pharmacist', email: 'ayesha@dawaconnect.pk', phone: '0300-1111111', status: 'Active', joinDate: '2024-01-15' },
  { id: 2, name: 'Hassan Mehmood', role: 'Pharmacy Staff', email: 'hassan@dawaconnect.pk', phone: '0321-2222222', status: 'Active', joinDate: '2024-03-10' },
  { id: 3, name: 'Zainab Qureshi', role: 'Cashier', email: 'zainab@dawaconnect.pk', phone: '0333-3333333', status: 'On Leave', joinDate: '2024-06-20' },
];

const INITIAL_REVIEWS = [
  { id: 1, customer: 'Ahmed Khan', rating: 5, comment: 'Excellent service! Fast delivery and quality medicines.', date: '2026-04-26', status: 'Published' },
  { id: 2, customer: 'Sara Malik', rating: 4, comment: 'Good pharmacy. Medicines were available and delivered on time.', date: '2026-04-25', status: 'Published' },
  { id: 3, customer: 'Usman Ali', rating: 3, comment: 'Average service. Could improve packaging.', date: '2026-04-24', status: 'Pending' },
  { id: 4, customer: 'Fatima Noor', rating: 5, comment: 'Amazing! Will definitely order again.', date: '2026-04-23', status: 'Published' },
];

const INITIAL_RETURNS = [
  { id: 'RET-001', orderId: 'ORD-003', customer: 'Usman Ali', item: 'Metformin 500mg', qty: 1, reason: 'Wrong medicine delivered', status: 'Pending', date: '2026-04-27', refundAmount: 150 },
  { id: 'RET-002', orderId: 'ORD-001', customer: 'Ahmed Khan', item: 'Paracetamol 500mg', qty: 1, reason: 'Expired product', status: 'Approved', date: '2026-04-26', refundAmount: 85 },
];

const INITIAL_RECALLS = [
  { id: 1, medicine: 'Pantoprazole 40mg', batch: 'B2024-010', reason: 'Quality concern - potency below standard', date: '2026-04-20', status: 'Active', affectedUnits: 12 },
];

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('sessionUser');
    return raw ? JSON.parse(raw) : null;
  });
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [returns, setReturns] = useState(INITIAL_RETURNS);
  const [recalls, setRecalls] = useState(INITIAL_RECALLS);
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'order', message: 'New order ORD-001 received from Ahmed Khan', time: '2 min ago', read: false, color: '#14b8a6' },
    { id: 2, type: 'stock', message: 'Low stock alert: Metformin 500mg (25 units left)', time: '15 min ago', read: false, color: '#f59e0b' },
    { id: 3, type: 'expiry', message: 'Pantoprazole 40mg expires in 34 days', time: '1 hr ago', read: false, color: '#f43f5e' },
    { id: 4, type: 'order', message: 'Order ORD-002 confirmed by system', time: '2 hr ago', read: true, color: '#14b8a6' },
  ]);
  const [toasts, setToasts] = useState([]);
  const [authLoading, setAuthLoading] = useState(false);
  const [pharmacyProfile, setPharmacyProfile] = useState({
    name: 'Al-Shifa Pharmacy', address: 'Shop 5, Gulberg III, Lahore', phone: '042-35761234',
    email: 'info@alshifa.com', license: 'DL-PB-2024-05821', hours: '8:00 AM - 10:00 PM',
    deliveryCharge: 50, deliveryRadius: 10, status: 'Open', logo: '💊',
    taxRate: 5, bankName: 'HBL', accountNo: 'PK36HABB0000049006509703',
  });

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);

  const mapProductFromDb = (product) => ({
    ...product,
    id: product._id,
  });

  const loadInventory = async (ownerId) => {
    if (!window.electronAPI?.products || !ownerId) return;
    const result = await window.electronAPI.products.list({ ownerId });
    if (result.ok) {
      setInventory(result.data.map(mapProductFromDb));
    }
  };

  useEffect(() => {
    if (user?.id) {
      localStorage.setItem('sessionUser', JSON.stringify(user));
      loadInventory(user.id);
    } else {
      localStorage.removeItem('sessionUser');
    }
  }, [user]);

  const login = async (email, password) => {
    setAuthLoading(true);
    try {
      const result = await window.electronAPI.auth.login({ email, password });
      if (!result.ok) return { ok: false, error: result.error || 'Login failed' };
      setUser(result.data);
      await loadInventory(result.data.id);
      return { ok: true };
    } finally {
      setAuthLoading(false);
    }
  };

  const register = async (payload) => {
    setAuthLoading(true);
    try {
      const result = await window.electronAPI.auth.register(payload);
      if (!result.ok) return { ok: false, error: result.error || 'Registration failed' };
      setPharmacyProfile(p => ({
        ...p,
        name: payload.pharmacyName,
        address: payload.addressLine1,
        phone: payload.phone,
        email: payload.email,
        license: payload.licenseNumber,
      }));
      for (const item of INITIAL_INVENTORY) {
        await window.electronAPI.products.create({
          ownerId: result.data.id,
          product: item,
        });
      }
      return { ok: true };
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setInventory([]);
  };

  const requestPasswordReset = async (email) => window.electronAPI.auth.forgotRequest({ email });
  const resetPasswordWithOtp = async (payload) => window.electronAPI.auth.forgotReset(payload);

  const addInventoryItem = async (item) => {
    if (!user?.id) return;
    const result = await window.electronAPI.products.create({ ownerId: user.id, product: item });
    if (result.ok) setInventory(p => [mapProductFromDb(result.data), ...p]);
    showToast('Medicine added to inventory');
  };

  const updateInventoryItem = async (id, updates) => {
    if (!user?.id) return;
    const result = await window.electronAPI.products.update({
      ownerId: user.id,
      product: { id, ...updates },
    });
    if (result.ok) {
      setInventory(p => p.map(i => i.id === id ? mapProductFromDb(result.data) : i));
    }
    showToast('Inventory updated');
  };

  const deleteInventoryItem = async (id) => {
    if (!user?.id) return;
    await window.electronAPI.products.remove({ ownerId: user.id, id });
    setInventory(p => p.filter(i => i.id !== id));
    showToast('Item removed');
  };

  const updateOrderStatus = (id, status) => {
    setOrders(p => p.map(o => o.id === id ? { ...o, status } : o));
    showToast(`Order ${id} updated to ${status}`);
    if (status === 'Confirmed') {
      addNotification({ type: 'order', message: `Order ${id} confirmed`, color: '#14b8a6' });
    }
  };

  const addNotification = (notif) => {
    setNotifications(p => [{ id: Date.now(), time: 'Just now', read: false, ...notif }, ...p]);
  };

  const markAllNotificationsRead = () => {
    setNotifications(p => p.map(n => ({ ...n, read: true })));
  };

  const addStaff = (member) => {
    setStaff(p => [...p, { ...member, id: Date.now() }]);
    showToast('Staff member added');
  };

  const updateReturn = (id, status) => {
    setReturns(p => p.map(r => r.id === id ? { ...r, status } : r));
    showToast(`Return ${id} ${status}`);
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const lowStockItems = inventory.filter(i => i.stock <= i.threshold);
  const expiringItems = inventory.filter(i => {
    const days = Math.ceil((new Date(i.expiry) - new Date()) / (1000 * 60 * 60 * 24));
    return days <= 60 && days > 0;
  });

  const salesData = [
    { day: 'Mon', revenue: 12400, orders: 18 },
    { day: 'Tue', revenue: 18200, orders: 24 },
    { day: 'Wed', revenue: 15800, orders: 21 },
    { day: 'Thu', revenue: 22100, orders: 29 },
    { day: 'Fri', revenue: 28500, orders: 38 },
    { day: 'Sat', revenue: 31200, orders: 42 },
    { day: 'Sun', revenue: 19800, orders: 26 },
  ];

  const monthlyData = [
    { month: 'Nov', revenue: 285000 }, { month: 'Dec', revenue: 342000 },
    { month: 'Jan', revenue: 298000 }, { month: 'Feb', revenue: 315000 },
    { month: 'Mar', revenue: 389000 }, { month: 'Apr', revenue: 147800 },
  ];

  return (
    <AppContext.Provider value={{
      user, login, register, logout, authLoading, requestPasswordReset, resetPasswordWithOtp,
      inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem,
      orders, updateOrderStatus,
      staff, addStaff,
      reviews, returns, updateReturn,
      recalls, setRecalls,
      notifications, markAllNotificationsRead, addNotification,
      toasts, showToast,
      pharmacyProfile, setPharmacyProfile,
      unreadCount, lowStockItems, expiringItems,
      salesData, monthlyData,
    }}>
      {children}
    </AppContext.Provider>
  );
};
