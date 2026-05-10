import React, { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp, collection, getDocs, deleteDoc } from 'firebase/firestore';
import { Save, Zap, Bell, Shield, Globe, Layout, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ImageUploader } from '../common/ImageUploader';
import { AdminManager } from './AdminManager';

export function SystemSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [banners, setBanners] = useState<any[]>([]);
  const [flashSale, setFlashSale] = useState({
    flashSaleActive: false,
    flashSaleEndTime: '',
    flashSaleTitle: 'Atomic clearance'
  });

  const [collections, setCollections] = useState({
    laptops: 'Laptops',
    smartphones: 'Smartphones',
    cameras: 'Cameras',
    accessories: 'Accessories',
    jewelry: 'Fine Jewelry'
  });

  useEffect(() => {
    async function fetchSettings() {
      const flashSnap = await getDoc(doc(db, 'settings', 'flashSale'));
      if (flashSnap.exists()) setFlashSale(flashSnap.data() as any);
      
      const collSnap = await getDoc(doc(db, 'settings', 'collections'));
      if (collSnap.exists()) setCollections(collSnap.data() as any);
      
      const bannerSnap = await getDoc(doc(db, 'settings', 'banners'));
      if (bannerSnap.exists()) setBanners(bannerSnap.data().items || []);
      
      setLoading(false);
    }
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'flashSale'), {
        ...flashSale,
        updatedAt: serverTimestamp()
      });
      await setDoc(doc(db, 'settings', 'collections'), {
        ...collections,
        updatedAt: serverTimestamp()
      });
      await setDoc(doc(db, 'settings', 'banners'), {
        items: banners,
        updatedAt: serverTimestamp()
      });
      alert("System protocols updated.");
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center py-20 animate-pulse text-primary uppercase tracking-widest text-[10px] font-black">Loading Settings...</div>;

  return (
    <div className="max-w-6xl space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Banner Management */}
        <div className="bg-white border border-gray p-8 rounded-sm shadow-xl space-y-8">
           <div className="flex items-center gap-3 pb-4 border-b border-gray">
              <Layout className="w-5 h-5 text-primary" />
              <h3 className="text-[10px] font-black text-[#15161D] uppercase tracking-[0.3em]">Home Banners</h3>
           </div>
           <div className="space-y-6">
              <ImageUploader 
                label="Homepage Banners"
                initialImages={banners}
                onImagesChange={setBanners}
                maxImages={5}
              />
              <p className="text-[9px] text-[#8D99AE] font-bold uppercase tracking-widest italic">* First image will be the primary header.</p>
           </div>
        </div>

        <div className="space-y-10">
          {/* Collection Names Module */}
          <div className="bg-white border border-gray p-8 rounded-sm shadow-xl space-y-8">
             <div className="flex items-center gap-3 pb-4 border-b border-gray">
                <Globe className="w-5 h-5 text-primary" />
                <h3 className="text-[10px] font-black text-[#15161D] uppercase tracking-[0.3em]">Collection Aliases</h3>
             </div>
             <div className="space-y-5">
                {Object.entries(collections).filter(([k]) => k !== 'updatedAt').map(([key, value]) => (
                  <div key={key}>
                     <label className="block text-[8px] uppercase tracking-widest text-[#8D99AE] mb-1.5 font-black">{key}</label>
                     <input 
                       value={value}
                       onChange={e => setCollections({...collections, [key]: e.target.value})}
                       className="w-full bg-[#f8f9fa] border border-gray rounded-sm p-3 text-[11px] font-black text-[#15161D] outline-none focus:border-primary transition-all"
                     />
                  </div>
                ))}
             </div>
          </div>

          {/* Flash Sale Module */}
          <div className="bg-white border border-gray p-8 rounded-sm shadow-xl relative overflow-hidden group">
             <div className="relative z-10 space-y-8">
                <div className="flex items-center justify-between pb-4 border-b border-gray">
                   <div className="flex items-center gap-3">
                      <Zap className="w-5 h-5 text-primary" />
                      <h3 className="text-[10px] font-black text-[#15161D] uppercase tracking-[0.3em]">Flash Sale Timer</h3>
                   </div>
                   <button 
                    onClick={() => setFlashSale({...flashSale, flashSaleActive: !flashSale.flashSaleActive})}
                    className={`w-12 h-6 rounded-full transition-all relative ${flashSale.flashSaleActive ? 'bg-primary' : 'bg-gray'}`}
                   >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${flashSale.flashSaleActive ? 'left-7' : 'left-1'}`} />
                   </button>
                </div>

                <div className="space-y-6">
                   <div>
                      <label className="block text-[8px] uppercase tracking-widest text-[#8D99AE] mb-1.5 font-black">Event Title</label>
                      <input 
                        value={flashSale.flashSaleTitle}
                        onChange={e => setFlashSale({...flashSale, flashSaleTitle: e.target.value})}
                        className="w-full bg-[#f8f9fa] border border-gray rounded-sm p-3 text-[11px] font-black text-[#15161D] outline-none focus:border-primary transition-all"
                      />
                   </div>
                   <div>
                      <label className="block text-[8px] uppercase tracking-widest text-[#8D99AE] mb-1.5 font-black">End Time</label>
                      <input 
                        type="datetime-local"
                        value={flashSale.flashSaleEndTime}
                        onChange={e => setFlashSale({...flashSale, flashSaleEndTime: e.target.value})}
                        className="w-full bg-[#f8f9fa] border border-gray rounded-sm p-3 text-[11px] font-black text-[#15161D] outline-none focus:border-primary transition-all"
                      />
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>

        {/* System Protocols */}
        <div className="bg-[#f8f9fa] border border-gray p-8 rounded-sm shadow-sm space-y-8 opacity-50">
           <div className="flex items-center gap-3 pb-4 border-b border-gray">
              <Shield className="w-5 h-5 text-[#8D99AE]" />
              <h3 className="text-[10px] font-black text-[#8D99AE] uppercase tracking-[0.3em]">Security Settings</h3>
           </div>
           <div className="space-y-4">
              {[
                { icon: Bell, label: 'Push Alerts', active: true },
                { icon: Shield, label: 'Maintenance Mode', active: false },
              ].map((p, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-white rounded-sm border border-gray">
                   <div className="flex items-center gap-3">
                      <p.icon className="w-4 h-4 text-[#8D99AE]" />
                      <span className="text-[9px] uppercase font-black text-[#8D99AE] tracking-widest">{p.label}</span>
                   </div>
                   <div className={`w-10 h-5 rounded-full ${p.active ? 'bg-primary/20' : 'bg-gray'} relative`}>
                      <div className={`absolute top-1 w-3 h-3 rounded-full bg-white ${p.active ? 'right-1' : 'left-1'}`} />
                   </div>
                </div>
              ))}
           </div>
        </div>

       <div className="pt-8">
           <AdminManager />
       </div>

       <div className="flex justify-end pt-8 border-t border-gray">
         <button 
           disabled={saving}
           onClick={handleSave}
           className="flex items-center gap-3 bg-[#15161D] text-white px-12 py-5 rounded-full text-[10px] font-black uppercase tracking-[0.4em] hover:bg-primary transition-all shadow-xl active:scale-95"
         >
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Settings'}
         </button>
      </div>
    </div>
  );
}
