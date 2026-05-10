import React, { useState, useEffect } from 'react';
import { Search, UserX, UserCheck, Shield, Mail, Phone, Calendar, ShoppingBag } from 'lucide-react';
import { db } from '../../lib/firebase';
import { collection, query, onSnapshot, doc, updateDoc, getDocs, where } from 'firebase/firestore';
import { UserProfile } from '../../types';
import { format } from 'date-fns';

export function CustomerManagement() {
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCustomers(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const toggleBan = async (uid: string, isBanned: boolean) => {
    if (window.confirm(`Are you sure you want to ${isBanned ? 'reinstate' : 'ban'} this client?`)) {
      await updateDoc(doc(db, 'users', uid), { isBanned: !isBanned });
    }
  };

  const filteredCustomers = customers.filter(c => 
    (c.email || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (c.displayName || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="relative w-full sm:w-96">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-500" />
        <input 
          type="text" 
          placeholder="Filter Elite Clientele..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full bg-luxury-900 border border-luxury-800 rounded-xl py-3 pl-12 pr-4 text-xs tracking-widest text-white outline-none focus:border-gold-500 transition-colors"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredCustomers.map(customer => (
          <div key={customer.uid} className={`bg-luxury-900 border ${customer.isBanned ? 'border-red-500/30 grayscale' : 'border-luxury-800'} p-6 rounded-2xl flex flex-col sm:flex-row gap-6 transition-all hover:bg-black`}>
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gold-500/20 bg-black flex-shrink-0">
              {customer.photoURL ? (
                <img src={customer.photoURL} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gold-500 font-serif text-2xl">
                  {customer.displayName?.charAt(0) || customer.email?.charAt(0).toUpperCase() || '?'}
                </div>
              )}
            </div>

            <div className="flex-grow space-y-4">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-tight">{customer.displayName || 'Anonymous Client'}</h3>
                  <div className="flex items-center gap-2 text-luxury-500">
                    <Mail className="w-3 h-3" />
                    <span className="text-[10px] lowercase tracking-normal font-mono">{customer.email}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                   <button 
                     onClick={() => toggleBan(customer.uid, customer.isBanned || false)}
                     className={`p-2 rounded-lg transition-colors border ${customer.isBanned ? 'border-green-500/20 text-green-500 hover:bg-green-500/10' : 'border-red-500/20 text-red-500 hover:bg-red-500/10'}`}
                     title={customer.isBanned ? 'Unban' : 'Ban'}
                   >
                     {customer.isBanned ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                   </button>
                   <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${customer.role === 'admin' ? 'bg-gold-500 text-black' : 'bg-luxury-800 text-luxury-400'}`}>
                      {customer.role}
                   </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-luxury-800">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-luxury-600" />
                  <div>
                    <p className="text-[8px] text-luxury-600 uppercase font-bold">Acquisition Since</p>
                    <p className="text-[10px] text-luxury-300">{format(customer.createdAt?.toDate() || new Date(), 'MMM dd, yyyy')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-luxury-600" />
                  <div>
                    <p className="text-[8px] text-luxury-600 uppercase font-bold">Encrypted Contact</p>
                    <p className="text-[10px] text-luxury-300 font-mono">{customer.phoneNumber || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
