import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Ticket, Calendar, TrendingDown, CheckCircle, XCircle } from 'lucide-react';
import { db } from '../../lib/firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, serverTimestamp } from 'firebase/firestore';
import { Coupon } from '../../types';

export function CouponManagement() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    code: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountAmount: '',
    minOrderAmount: '',
    expiryDate: '',
    usageLimit: '',
    isActive: true
  });

  useEffect(() => {
    const q = query(collection(db, 'coupons'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCoupons(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'coupons'), {
        ...formData,
        discountAmount: parseFloat(formData.discountAmount) || 0,
        minOrderAmount: parseFloat(formData.minOrderAmount) || 0,
        usageLimit: parseInt(formData.usageLimit) || 0,
        usedCount: 0,
        createdAt: serverTimestamp()
      });
      setShowForm(false);
      setFormData({
        code: '',
        discountType: 'percentage',
        discountAmount: '',
        minOrderAmount: '',
        expiryDate: '',
        usageLimit: '',
        isActive: true
      });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const toggleStatus = async (id: string, isActive: boolean) => {
    await updateDoc(doc(db, 'coupons', id), { isActive: !isActive });
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Void this elite concession?")) {
      await deleteDoc(doc(db, 'coupons', id));
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-serif text-white uppercase tracking-widest">Elite Concessions</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-gold-500 text-black px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white transition-all shadow-xl"
        >
          {showForm ? 'Close Engine' : <><Plus className="w-4 h-4" /> Mint Coupon</>}
        </button>
      </div>

      {showForm && (
        <div className="bg-luxury-900 border border-luxury-800 p-8 rounded-2xl shadow-2xl">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-[9px] uppercase tracking-widest text-luxury-400 mb-2 font-bold">Coupon Code</label>
              <input 
                type="text" required
                value={formData.code} onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})}
                className="w-full bg-black border border-luxury-800 rounded-xl p-4 text-xs tracking-widest text-white outline-none focus:border-gold-500"
                placeholder="E.G. ELITE25"
              />
            </div>
            <div>
              <label className="block text-[9px] uppercase tracking-widest text-luxury-400 mb-2 font-bold">Incentive Type</label>
              <select 
                value={formData.discountType} onChange={e => setFormData({...formData, discountType: e.target.value as any})}
                className="w-full bg-black border border-luxury-800 rounded-xl p-4 text-xs tracking-widest text-white outline-none focus:border-gold-500"
              >
                <option value="percentage">Percentage Reduction</option>
                <option value="fixed">Fixed Valuation Credit</option>
              </select>
            </div>
            <div>
              <label className="block text-[9px] uppercase tracking-widest text-luxury-400 mb-2 font-bold">Magnitude</label>
              <input 
                type="number" required
                value={formData.discountAmount} onChange={e => setFormData({...formData, discountAmount: e.target.value})}
                className="w-full bg-black border border-luxury-800 rounded-xl p-4 text-xs tracking-widest text-white outline-none focus:border-gold-500"
                placeholder={formData.discountType === 'percentage' ? '%' : 'Rs.'}
              />
            </div>
            <div className="md:col-span-3 pt-4 border-t border-luxury-800">
               <button type="submit" className="w-full bg-gold-500 text-black py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white transition-all shadow-2xl">
                  Deploy Incentive
               </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {coupons.map((coupon: any) => (
          <div key={coupon.id} className="bg-luxury-900 border border-luxury-800 p-6 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Ticket className="w-20 h-20 text-gold-500" />
            </div>
            
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-[9px] text-gold-500 font-black uppercase tracking-[0.3em] mb-1">Elite Identifier</p>
                <h3 className="text-2xl font-serif text-white tracking-widest">{coupon.code}</h3>
              </div>
              <div className="flex gap-2">
                <button onClick={() => toggleStatus(coupon.id, coupon.isActive)} className={`p-2 rounded-lg transition-colors border ${coupon.isActive ? 'border-green-500/20 text-green-500 bg-green-500/5' : 'border-red-500/20 text-red-500 bg-red-500/5'}`}>
                  {coupon.isActive ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                </button>
                <button onClick={() => handleDelete(coupon.id)} className="p-2 border border-luxury-800 text-luxury-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-end border-b border-luxury-800 pb-4">
                <div>
                  <p className="text-[9px] text-luxury-500 uppercase tracking-widest font-bold">Concession</p>
                  <p className="text-lg font-bold text-white">
                    {coupon.discountType === 'percentage' ? `${coupon.discountAmount}% Off` : 
                     `Rs. ${coupon.discountAmount?.toLocaleString()} Off`}
                  </p>
                </div>
                {coupon.usageLimit > 0 && (
                  <div className="text-right">
                    <p className="text-[9px] text-luxury-500 uppercase tracking-widest font-bold">Quota</p>
                    <p className="text-xs text-luxury-400 font-mono">{coupon.usedCount} / {coupon.usageLimit}</p>
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-2 text-luxury-500">
                <Calendar className="w-3 h-3" />
                <span className="text-[8px] uppercase tracking-widest font-bold">
                  {coupon.expiryDate ? `Expires: ${coupon.expiryDate}` : 'No Temporal Limit'}
                </span>
              </div>
            </div>
          </div>
        ))}
        {coupons.length === 0 && !loading && (
          <div className="col-span-full p-20 text-center border-2 border-dashed border-luxury-800 rounded-3xl">
             <Ticket className="w-10 h-10 text-luxury-800 mx-auto mb-4" />
             <p className="text-luxury-500 text-[10px] uppercase tracking-[0.4em]">The incentive vault is currently empty.</p>
          </div>
        )}
      </div>
    </div>
  );
}
