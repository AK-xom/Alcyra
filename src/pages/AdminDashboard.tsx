import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Package, 
  ShoppingBag, 
  Settings, 
  LayoutDashboard,
  ShieldAlert,
  Loader2,
  MessageSquare
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ProductManagement } from '../components/admin/ProductManagement';
import { OrderManagement } from '../components/admin/OrderManagement';
import { Analytics } from '../components/admin/Analytics';
import { SystemSettings } from '../components/admin/SystemSettings';
import { ReviewManagement } from '../components/admin/ReviewManagement';

export function AdminDashboard() {
  const { role, user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('stats');
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (role !== 'admin') return;

    const ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const productsQuery = query(collection(db, 'products'), orderBy('createdAt', 'desc'));

    const unsubOrders = onSnapshot(ordersQuery, (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubProducts = onSnapshot(productsQuery, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => {
      unsubOrders();
      unsubProducts();
    };
  }, [role]);

  if (role !== 'admin') return <Navigate to="/" replace />;

  const tabs = [
    { id: 'stats', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#FBFBFC] pt-28 font-sans selection:bg-primary selection:text-white">
      <div className="bg-white border-b border-gray py-8 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5">
             <div className="w-14 h-14 bg-[#15161D] rounded-sm flex items-center justify-center shadow-lg"><ShieldAlert className="w-8 h-8 text-primary" /></div>
             <div><h1 className="text-3xl font-black text-[#15161D] uppercase tracking-tighter">Command Center</h1><p className="text-[#8D99AE] text-[10px] font-bold uppercase tracking-[0.4em]">Operator: {user?.displayName}</p></div>
          </div>
          <div className="bg-[#F8F9FA] p-1 rounded-full flex gap-2 border border-gray">
             {tabs.map(tab => (
               <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-3 px-8 py-4 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-[#15161D] text-white' : 'text-[#8D99AE] hover:text-[#15161D]'}`}>
                 <tab.icon className="w-4 h-4" /><span className="hidden md:block">{tab.label}</span>
               </button>
             ))}
          </div>
        </div>
      </div>
      <div className="max-w-[1600px] mx-auto p-4 md:p-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-6">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-primary text-[10px] font-black uppercase tracking-[0.4em]">Syncing Intelligence...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              {activeTab === 'stats' && <Analytics orders={orders} products={products} />}
              {activeTab === 'products' && <ProductManagement />}
              {activeTab === 'orders' && <OrderManagement orders={orders} />}
              {activeTab === 'reviews' && <ReviewManagement />}
              {activeTab === 'settings' && <SystemSettings />}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
