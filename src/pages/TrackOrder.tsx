import React, { useState } from 'react';
import { Search, Package, Truck, CheckCircle, Clock, MapPin, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { format } from 'date-fns';

export function TrackOrder() {
  const [orderId, setOrderId] = useState('');
  const [loading, setLoading] = useState(false);
  const [trackingData, setTrackingData] = useState<any>(null);
  const [error, setError] = useState('');

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId) return;
    setLoading(true);
    setError('');
    setTrackingData(null);
    
    try {
      // Direct doc lookup (assuming ID entered is the document ID)
      // Users usually enter the last part of ID or a short code, 
      // but for production refinement, we support the full ID.
      const docRef = doc(db, 'orders', orderId.trim());
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        setError('No such manifest found in the master registry.');
        return;
      }

      const data = docSnap.data();
      
      // Determine steps based on real status
      const statusOrder = ['pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered'];
      const currentIndex = statusOrder.indexOf(data.status);

      const steps = [
        { label: 'Order Filed', status: 'pending', time: data.createdAt?.toDate(), done: currentIndex >= 0 },
        { label: 'Authenticating', status: 'confirmed', time: null, done: currentIndex >= 1 },
        { label: 'In Transit', status: 'shipped', time: null, done: currentIndex >= 3 },
        { label: 'Arrival Finalization', status: 'delivered', time: null, done: currentIndex >= 5 },
      ];

      setTrackingData({
        id: docSnap.id,
        currentStatus: data.status,
        updatedAt: data.updatedAt?.toDate() || data.createdAt?.toDate(),
        city: data.shippingAddress?.city,
        steps
      });

    } catch (err) {
      setError('Telemetry connection failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white pt-32 pb-24 selection:bg-gold-500 selection:text-black">
      <div className="max-w-2xl mx-auto px-4 sm:px-8 text-center">
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-16"
        >
           <div className="w-20 h-20 bg-luxury-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
              <Package className="w-8 h-8 text-gold-500" />
           </div>
           <h1 className="text-4xl md:text-5xl font-serif text-luxury-950 uppercase tracking-tighter">Telemetery</h1>
           <p className="text-luxury-500 text-[10px] uppercase tracking-[0.4em] mt-4 font-black">Sync with your sovereign acquisition</p>
        </motion.div>

        <form onSubmit={handleTrack} className="mb-12">
           <div className="relative group">
              <input 
                type="text" 
                placeholder="MANIFEST IDENTIFIER" 
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full bg-[#fafafa] border border-luxury-100 rounded-full py-6 px-10 text-xs font-black tracking-[0.3em] outline-none focus:border-gold-500 focus:bg-white transition-all shadow-sm text-center"
              />
              <button 
                disabled={loading}
                className="absolute right-3 top-3 bottom-3 px-8 bg-black text-white rounded-full text-[10px] uppercase tracking-widest font-black hover:bg-gold-500 hover:text-black transition-all disabled:opacity-50"
              >
                {loading ? 'Polling...' : 'Sync'}
              </button>
           </div>
        </form>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-red-50 border border-red-100 p-6 rounded-[32px] flex items-center justify-center gap-4 text-red-600 text-[10px] font-black uppercase tracking-widest"
            >
               <AlertCircle className="w-4 h-4" /> {error}
            </motion.div>
          )}

          {trackingData && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-[#fafafa] border border-luxury-50 rounded-[40px] p-10 sm:p-14 shadow-2xl text-left"
            >
              <div className="flex flex-wrap items-center justify-between gap-8 mb-14 border-b border-luxury-100 pb-10">
                 <div>
                    <span className="text-[10px] text-luxury-400 uppercase tracking-widest block mb-1 font-black">Ref Manifest</span>
                    <span className="text-sm font-black text-luxury-950 uppercase">#{trackingData.id.slice(-12)}</span>
                 </div>
                 <div className="text-right">
                    <span className="text-[10px] text-luxury-400 uppercase tracking-widest block mb-1 font-black">Status Phase</span>
                    <span className="text-sm font-black text-gold-600 uppercase italic animate-pulse">{trackingData.currentStatus.replace(/_/g, ' ')}</span>
                 </div>
              </div>

              <div className="space-y-12 relative">
                 <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-luxury-100" />
                 {trackingData.steps.map((step: any, i: number) => (
                   <div key={i} className="flex gap-8 relative">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 transition-all duration-700 ${
                        step.done ? 'bg-gold-500 text-black shadow-[0_0_15px_rgba(212,175,55,0.4)]' : 'bg-white border-2 border-luxury-100 text-luxury-200'
                      }`}>
                         {step.done ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3 opacity-30" />}
                      </div>
                      <div className="pt-0.5">
                         <h4 className={`text-[11px] font-black uppercase tracking-widest mb-1 ${step.done ? 'text-luxury-950' : 'text-luxury-300'}`}>
                           {step.label}
                         </h4>
                         {step.time && (
                           <p className="text-[9px] text-luxury-400 font-mono tracking-tighter">
                             {format(step.time, 'MMM dd, HH:mm')}
                           </p>
                         )}
                      </div>
                   </div>
                 ))}
              </div>

              <div className="mt-14 p-8 bg-black rounded-[30px] flex items-center gap-6 shadow-xl">
                 <div className="w-12 h-12 bg-gold-500 rounded-full flex items-center justify-center text-black shadow-lg">
                    <MapPin className="w-6 h-6" />
                 </div>
                 <div>
                    <span className="text-[9px] text-gold-500 uppercase tracking-[0.3em] font-black block mb-1">Transit Endpoint</span>
                    <span className="text-white text-[11px] font-black uppercase tracking-widest">{trackingData.city} HUB</span>
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-12 text-luxury-300 text-[9px] uppercase tracking-widest leading-loose">
           Order Manifests are updated every 6 hours across all Alcyra global logistics channels.<br/>
           Need immediate intervention? Contact for <a href="https://wa.me/923165696709" className="text-gold-500 hover:underline">Elite Support</a>.
        </p>
      </div>
    </div>
  );
}
