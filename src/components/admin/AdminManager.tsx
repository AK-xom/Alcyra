import React, { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ShieldAlert, Trash2, Plus, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export function AdminManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [admins, setAdmins] = useState<string[]>([]);
  const [newEmail, setNewEmail] = useState('');
  const [error, setError] = useState('');
  
  const currentUser = useAuthStore(state => state.user);
  const isSuperAdmin = currentUser?.email === 'akahmed080@gmail.com';

  useEffect(() => {
    async function fetchAdmins() {
      try {
        const docSnap = await getDoc(doc(db, 'admins', 'config'));
        if (docSnap.exists() && docSnap.data().emails) {
          setAdmins(docSnap.data().emails);
        } else if (isSuperAdmin) {
          // Initialize with some defaults safely
          const defaults = ['akahmed080@gmail.com', 'sattiawais993@gmail.com', 'abzanhussain10@gmail.com'];
          await setDoc(doc(db, 'admins', 'config'), { emails: defaults });
          setAdmins(defaults);
        }
      } catch (err) {
        console.error("Error fetching admins:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAdmins();
  }, [isSuperAdmin]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    setError('');
    
    if (!newEmail.trim()) return;
    const emailToAdd = newEmail.trim().toLowerCase();
    
    if (admins.includes(emailToAdd)) {
      setError('Admin already exists.');
      return;
    }
    if (admins.length >= 6) {
      setError('Maximum 6 admins allowed.');
      return;
    }

    setSaving(true);
    const newAdmins = [...admins, emailToAdd];
    try {
      await setDoc(doc(db, 'admins', 'config'), { emails: newAdmins });
      setAdmins(newAdmins);
      setNewEmail('');
    } catch (err: any) {
      setError(err.message || 'Failed to add admin');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (emailToRemove: string) => {
    if (!isSuperAdmin) return;
    if (emailToRemove === 'akahmed080@gmail.com') {
      alert("Super Admin cannot be removed.");
      return;
    }
    
    if (confirm(`Are you sure you want to revoke admin rights for ${emailToRemove}?`)) {
      setSaving(true);
      const newAdmins = admins.filter(e => e !== emailToRemove);
      try {
        await setDoc(doc(db, 'admins', 'config'), { emails: newAdmins });
        setAdmins(newAdmins);
      } catch (err: any) {
        setError(err.message || 'Failed to remove admin');
      } finally {
        setSaving(false);
      }
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="bg-[#f8f9fa] border border-gray p-8 rounded-sm shadow-sm opacity-60">
        <div className="flex items-center gap-3">
           <ShieldAlert className="w-5 h-5 text-[#8D99AE]" />
           <h3 className="text-[10px] font-black text-[#8D99AE] uppercase tracking-[0.3em]">Access Management</h3>
        </div>
        <p className="mt-4 text-[10px] text-[#8D99AE] uppercase tracking-widest font-black">Restricted: Only Super Admin can manage access.</p>
      </div>
    );
  }

  if (loading) {
    return <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></div>;
  }

  return (
    <div className="bg-white border border-gray p-8 rounded-sm shadow-xl space-y-8">
       <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-gray gap-4">
          <div className="flex items-center gap-3">
             <ShieldAlert className="w-5 h-5 text-primary" />
             <h3 className="text-[10px] font-black text-[#15161D] uppercase tracking-[0.3em]">Admin Management</h3>
          </div>
          <div className="text-[9px] font-black uppercase text-[#8D99AE] tracking-widest">
            {admins.length} / 6 Admins Used
          </div>
       </div>
       
       {error && <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest">{error}</p>}

       <form onSubmit={handleAdd} className="flex gap-4">
         <input 
           type="email"
           required
           placeholder="Enter email to grant access..."
           value={newEmail}
           onChange={e => setNewEmail(e.target.value)}
           className="flex-1 bg-[#f8f9fa] border border-gray rounded-sm p-3 text-[11px] font-black text-[#15161D] outline-none focus:border-primary transition-all"
         />
         <button 
           type="submit" 
           disabled={saving || admins.length >= 6}
           className="bg-[#15161D] text-white px-6 rounded-sm text-[10px] font-black uppercase tracking-widest hover:bg-primary transition-all disabled:opacity-50 flex items-center justify-center gap-2"
         >
           {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4" /> Add</>}
         </button>
       </form>

       <div className="space-y-3">
          {admins.map(email => (
            <div key={email} className="flex items-center justify-between p-4 bg-[#f8f9fa] rounded-sm border border-gray">
               <span className="text-[11px] font-black text-[#15161D] truncate">{email} {email === 'akahmed080@gmail.com' && <span className="ml-2 text-[8px] uppercase tracking-widest text-primary bg-primary/10 px-2 py-1 rounded-sm">Super Admin</span>}</span>
               {email !== 'akahmed080@gmail.com' && (
                 <button 
                   onClick={() => handleRemove(email)}
                   disabled={saving}
                   className="text-red-500 hover:text-red-700 transition-colors disabled:opacity-50"
                 >
                   <Trash2 className="w-4 h-4" />
                 </button>
               )}
            </div>
          ))}
       </div>
    </div>
  );
}
