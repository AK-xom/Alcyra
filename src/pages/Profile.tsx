import React, { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { useAuthStore } from '../store/useAuthStore';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Package, User, LogOut, ShoppingBag, MapPin, Clock, CheckCircle2, CreditCard, ShieldCheck, Camera } from 'lucide-react';
import { format } from 'date-fns';
import { ImageUploader } from '../components/common/ImageUploader';
import { getOptimizedUrl } from '../lib/cloudinary';

export function Profile() {
  const { user, role } = useAuthStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'orders'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
      data.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
      setOrders(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/');
  };

  const updateProfileImage = async (images: any[]) => {
    if (!user || images.length === 0) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        photoURL: images[0].url,
        photoPublicId: images[0].publicId
      });
      alert("Profile picture updated.");
    } catch (err: any) {
      alert("Failed to update profile picture.");
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#FBFBFC] pt-32 pb-24 font-sans selection:bg-primary selection:text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-white border border-gray rounded-sm p-0 text-[#15161D] shadow-xl relative overflow-hidden">
              <div className="p-8 relative z-10 text-center lg:text-left">
                <div className="relative w-32 h-32 mx-auto lg:mx-0 mb-6 group">
                  <div className="w-full h-full bg-primary/10 text-primary rounded-full flex items-center justify-center border-4 border-primary/5 text-4xl font-black overflow-hidden">
                    {user.photoURL ? (
                      <img src={getOptimizedUrl(user.photoURL, { width: 300, height: 300 })} alt="" className="w-full h-full object-cover" />
                    ) : (
                      user.displayName?.[0] || 'A'
                    )}
                  </div>
                  <label className="absolute bottom-1 right-1 bg-black text-white p-2 rounded-full cursor-pointer hover:bg-primary transition-colors shadow-lg border-2 border-white">
                    <Camera className="w-4 h-4" />
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const { uploadImage } = await import('../lib/cloudinary');
                          const res = await uploadImage(file);
                          updateProfileImage([{ url: res.secure_url, publicId: res.public_id }]);
                        }
                      }}
                    />
                  </label>
                </div>
                <h2 className="text-xl font-bold uppercase tracking-tight mb-2">{user.displayName || 'Member'}</h2>
                <p className="text-[#8D99AE] text-xs font-medium uppercase tracking-widest mb-6">{user.email}</p>
                {role === 'admin' && <Link to="/admin" className="inline-block w-full text-center bg-[#15161D] text-white py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4 hover:bg-primary transition-all">Admin Dashboard</Link>}
                <button onClick={handleLogout} className="w-full flex items-center justify-center gap-3 py-3 border border-gray rounded-full text-red-500 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-red-500 hover:text-white transition-all">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            </div>
            <div className="bg-white border border-gray p-6 space-y-4 rounded-sm">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#2B2D42] pb-2 border-b border-gray">Account Verification</h3>
              <div className="flex items-center gap-4 text-green-600"><ShieldCheck className="w-5 h-5" /><span className="text-[11px] font-black uppercase tracking-widest">Verified User</span></div>
              <p className="text-xs text-[#8D99AE] leading-relaxed">Your account is active. All your orders are listed in your history below.</p>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-8">
            <div className="flex items-center justify-between border-b border-gray pb-6">
              <h2 className="text-3xl font-black text-[#15161D] uppercase tracking-tighter">Order History</h2>
              <span className="bg-[#15161D] text-white px-4 py-1 text-[10px] font-black uppercase tracking-widest rounded-full">{orders.length} Orders</span>
            </div>
            {loading ? <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-40 bg-gray animate-pulse rounded-sm" />)}</div> : 
             orders.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-gray p-16 text-center space-y-6">
                 <Package className="w-16 h-16 text-gray mx-auto" />
                 <h3 className="text-xl font-bold uppercase">Vault is Empty</h3>
                 <Link to="/products" className="inline-block bg-primary text-white px-10 py-4 rounded-full text-xs font-black uppercase tracking-[0.3em]">Explore Collections</Link>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <motion.div layout key={order.id} className="bg-white border border-gray rounded-sm overflow-hidden shadow-sm hover:shadow-xl transition-all">
                    <div className="bg-[#FBFBFC] px-8 py-4 border-b border-gray flex flex-wrap justify-between items-center gap-4">
                      <div className="flex gap-8">
                        <div><p className="text-[9px] uppercase font-black text-[#8D99AE] tracking-widest mb-1">ID</p><p className="text-xs font-black text-[#2B2D42]">#{order.id.slice(-8)}</p></div>
                        <div><p className="text-[9px] uppercase font-black text-[#8D99AE] tracking-widest mb-1">Date</p><p className="text-xs font-black text-[#2B2D42]">{order.createdAt ? format(order.createdAt.toMillis(), 'MMM d, yyyy') : 'N/A'}</p></div>
                      </div>
                      <div className="flex items-center gap-2 bg-primary/5 px-4 py-1 rounded-full"><MapPin className="w-3 h-3 text-primary" /><span className="text-[10px] font-black uppercase tracking-widest">{order.shippingAddress?.city}, PK</span></div>
                    </div>
                    <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12">
                      <div className="space-y-4">
                        {order.items.map((item: any, i: number) => (
                          <div key={i} className="flex gap-4">
                             <div className="w-16 h-16 bg-[#FBFBFC] p-2 rounded-sm border border-gray">
                               {item.imageUrl ? (
                                 <img src={item.imageUrl} alt="" className="w-full h-full object-contain" />
                               ) : (
                                 <ShoppingBag className="w-6 h-6 text-gray-300" />
                               )}
                             </div>
                             <div><h4 className="text-xs font-black uppercase tracking-widest line-clamp-1">{item.name}</h4><p className="text-xs font-black text-primary mt-1">Rs. {item.price.toLocaleString()}</p></div>
                          </div>
                        ))}
                      </div>
                      <div className="bg-[#FBFBFC] p-6 rounded-sm border border-gray flex flex-col justify-between">
                         <div className="space-y-6">
                            <div className="flex items-center gap-4">
                               <div className={`p-2 rounded-sm ${order.status === 'delivered' ? 'bg-green-500' : 'bg-primary'}`}>
                                  {order.status === 'delivered' ? <CheckCircle2 className="w-5 h-5 text-white" /> : <Clock className="w-5 h-5 text-white" />}
                               </div>
                               <div className="flex-grow">
                                  <p className="text-[9px] uppercase tracking-widest text-[#8D99AE]">Order Status</p>
                                  <p className="text-sm font-black uppercase text-[#15161D]">{order.status?.replace(/_/g, ' ')}</p>
                               </div>
                               {order.trackingId && (
                                 <div className="text-right">
                                    <p className="text-[9px] uppercase tracking-widest text-[#8D99AE]">Tracking</p>
                                    <p className="text-[10px] font-black text-primary uppercase">{order.trackingId}</p>
                                 </div>
                               )}
                            </div>
                             {order.expectedDeliveryDate && order.status !== 'delivered' && order.status !== 'cancelled' && (
                               <div className="flex items-center gap-4">
                                 <div className="p-2 bg-blue-50 rounded-sm border border-blue-100">
                                   <Clock className="w-5 h-5 text-blue-600" />
                                 </div>
                                 <div className="flex-grow">
                                   <p className="text-[9px] uppercase tracking-widest text-blue-500">Expected Delivery</p>
                                   <p className="text-sm font-black uppercase text-blue-900">{format(new Date(order.expectedDeliveryDate), 'MMM d, yyyy')}</p>
                                 </div>
                               </div>
                             )}
                            <div className="flex items-center gap-4">
                               <div className="p-2 bg-white rounded-sm border border-gray">
                                  <CreditCard className="w-5 h-5 text-[#15161D]" />
                               </div>
                               <div>
                                  <p className="text-[9px] uppercase tracking-widest text-[#8D99AE]">Payment Status</p>
                                  <p className="text-sm font-black uppercase text-[#15161D]">
                                     {order.paymentStatus || 'Processing'} ({order.paymentMethod})
                                  </p>
                               </div>
                            </div>
                         </div>
                         <div className="pt-6 border-t border-gray mt-6 flex justify-between items-end">
                           <span className="text-[10px] uppercase font-black text-[#8D99AE]">Total</span>
                           <span className="text-2xl font-black text-primary">Rs. {(order.totalAmount || order.total)?.toLocaleString()}</span>
                         </div>
                         
                         <div className="mt-6 p-4 bg-gray-50 border border-gray rounded-sm">
                             <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest mb-2 flex items-center gap-2">
                                <ShieldCheck className="w-3.5 h-3.5" /> Return Policy
                             </p>
                             <p className="text-[9px] text-gray-500 leading-relaxed uppercase tracking-widest leading-[1.6]">
                               {order.returnPolicy || "Policy: Change of mind is applicable, Any damage will not be considered, Only in-case if delivery get's late for 3 days without circumstances then return possible and 20% amount will be cutted including delivery in case of circumstances and 30% for change of mind. In case of change of mind user should must send the proper video on whatsapp for verification whether product is ok or not."}
                             </p>
                         </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
