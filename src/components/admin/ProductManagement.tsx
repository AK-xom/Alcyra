import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Image as ImageIcon, X, AlertCircle, Loader2, Video as VideoIcon } from 'lucide-react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { ImageUploader } from '../common/ImageUploader';
import { getOptimizedUrl } from '../../lib/cloudinary';

interface CloudinaryImage {
  url: string;
  publicId: string;
}

export function ProductManagement() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    shortDescription: '',
    price: 0,
    category: 'laptops',
    images: [] as CloudinaryImage[],
    videos: [] as string[],
    specs: '',
    isFeatured: false,
    isNewArrival: false,
    onSale: false,
    discountPercentage: 0,
    salePrice: 0,
    stock: 50,
    brand: 'Alcyra',
    sku: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let parsedSpecs: Record<string, string> | string = formData.specs;
      if (typeof formData.specs === 'string' && formData.specs.trim() !== '') {
        try {
          parsedSpecs = JSON.parse(formData.specs);
        } catch {
          parsedSpecs = {};
          formData.specs.split('\n').forEach(line => {
             const [key, ...vals] = line.split(':');
             if (key && vals.length) {
               (parsedSpecs as Record<string, string>)[key.trim()] = vals.join(':').trim();
             }
          });
        }
      }

      const data = { 
        ...formData, 
        specs: parsedSpecs,
        imageUrl: formData.images[0]?.url || '', 
        imagePublicId: formData.images[0]?.publicId || '',
        videoUrl: formData.videos[0] || '', 
        images: formData.images, 
        updatedAt: serverTimestamp() 
      };
      if (editingId) await updateDoc(doc(db, 'products', editingId), data);
      else await addDoc(collection(db, 'products'), { ...data, createdAt: serverTimestamp(), sku: `ALC-${Math.random().toString(36).substr(2, 6).toUpperCase()}` });
      setShowForm(false);
      resetForm();
      fetchProducts();
    } catch (err) { setError("Database write failed."); } finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try {
      const snapshot = await getDocs(query(collection(db, 'products'), orderBy('brand', 'asc')));
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (err) { setError("Failed to fetch vault data."); } finally { setLoading(false); }
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', shortDescription: '', price: 0, category: 'laptops', images: [], videos: [], specs: '', isFeatured: false, isNewArrival: false, onSale: false, discountPercentage: 0, salePrice: 0, stock: 50, brand: 'Alcyra', sku: '' });
    setEditingId(null);
  };

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div><h2 className="text-3xl font-black text-white uppercase tracking-tighter">Inventory Control</h2><p className="text-[#8D99AE] text-[10px] font-bold uppercase tracking-[0.4em]">Managing {products.length} cataloged assets</p></div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="bg-primary text-white px-10 py-5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3">
          <Plus className="w-5 h-5" /> Catalog New Asset
        </button>
      </div>

      {error && <div className="bg-red-500/10 border-l-4 border-red-500 p-6 text-red-500 font-black uppercase text-xs tracking-widest">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map(p => (
          <motion.div layout key={p.id} className="bg-[#1E1F29] border border-[#2B2D42] p-8 rounded-sm hover:border-primary transition-all group">
            <div className="flex gap-6">
              <div className="w-24 h-24 bg-black rounded-sm overflow-hidden flex-shrink-0">
                {p.imageUrl ? (
                  <img src={getOptimizedUrl(p.imageUrl, { width: 200, height: 200 })} alt="" className="w-full h-full object-contain p-2" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><ImageIcon className="w-8 h-8 text-[#2B2D42]" /></div>
                )}
              </div>
              <div className="flex-1">
                 <div className="flex justify-between"><p className="text-[9px] uppercase font-bold text-primary tracking-widest">{p.category}</p><div className="flex gap-2"><button onClick={() => {
                        setFormData({
                          ...formData,
                          ...p,
                          images: p.images || (p.imageUrl ? [{ url: p.imageUrl, publicId: p.imagePublicId || '' }] : []),
                          videos: p.videos || []
                        });
                        setEditingId(p.id);
                        setShowForm(true);
                      }} className="text-[#8D99AE] hover:text-white"><Edit2 className="w-4 h-4" /></button><button onClick={async () => { if(confirm('Purge asset?')) { await deleteDoc(doc(db, 'products', p.id)); fetchProducts(); } }} className="text-red-500 hover:text-white"><Trash2 className="w-4 h-4" /></button></div></div>
                 <h4 className="text-sm font-black text-white uppercase tracking-wider mt-1 line-clamp-1">{p.name}</h4>
                 <p className="text-lg font-black text-white mt-4">Rs. {p.price.toLocaleString()}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowForm(false)} className="absolute inset-0 bg-black/90 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative w-full max-w-4xl bg-[#15161D] border border-[#2B2D42] p-8 rounded-sm overflow-y-auto max-h-[90vh]">
               <div className="flex justify-between mb-8"><h3 className="text-2xl font-black text-white uppercase tracking-widest">Asset Initiation</h3><button onClick={() => setShowForm(false)}><X className="text-white w-8 h-8" /></button></div>
               <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2"><label className="text-[10px] uppercase font-black text-[#8D99AE]">Name</label><input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black border border-[#2B2D42] p-4 text-xs text-white" /></div>
                    <div className="space-y-2">
                       <label className="text-[10px] uppercase font-black text-[#8D99AE]">Classification</label>
                       <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-black border border-[#2B2D42] p-4 text-xs text-white uppercase">
                          <option value="laptops">Laptops</option><option value="smartphones">Smartphones</option><option value="cameras">Cameras</option><option value="accessories">Accessories</option><option value="jewelry">Fine Jewelry</option>
                       </select>
                    </div>
                    <div className="space-y-2"><label className="text-[10px] uppercase font-black text-[#8D99AE]">Price (PKR)</label><input type="number" required value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="w-full bg-black border border-[#2B2D42] p-4 text-xs text-white" /></div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2"><label className="text-[10px] uppercase font-black text-[#8D99AE]">Stock</label><input type="number" required value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} className="w-full bg-black border border-[#2B2D42] p-4 text-xs text-white" /></div>
                       <div className="space-y-2"><label className="text-[10px] uppercase font-black text-[#8D99AE]">SKU</label><input value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value.toUpperCase()})} className="w-full bg-black border border-[#2B2D42] p-4 text-xs text-white" placeholder="ALC-001" /></div>
                    </div>
                  </div>
                  <div className="space-y-4">
                     <div className="space-y-2"><label className="text-[10px] uppercase font-black text-[#8D99AE]">Short Description</label><textarea rows={2} value={formData.shortDescription || ''} onChange={e => setFormData({...formData, shortDescription: e.target.value})} className="w-full bg-black border border-[#2B2D42] p-4 text-xs text-white" /></div>
                     <div className="space-y-2"><label className="text-[10px] uppercase font-black text-[#8D99AE]">Full Description</label><textarea rows={6} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-black border border-[#2B2D42] p-4 text-xs text-white" /></div>
                  </div>
                  <div className="space-y-2"><label className="text-[10px] uppercase font-black text-[#8D99AE]">Technical Specs (One per line e.g. Processor: Intel)</label><textarea rows={4} value={typeof formData.specs === 'object' ? Object.entries(formData.specs).map(([k,v]) => `${k}: ${v}`).join('\n') : formData.specs} onChange={e => setFormData({...formData, specs: e.target.value})} className="w-full bg-black border border-[#2B2D42] p-4 text-xs text-white" /></div>
                  <div className="space-y-6">
                    <ImageUploader 
                      label="Product Media Assets"
                      initialImages={formData.images}
                      onImagesChange={(images) => setFormData(prev => ({ ...prev, images }))}
                      maxImages={15}
                    />

                    {/* Videos Section */}
                    <div className="space-y-4">
                      <p className="text-[9px] uppercase font-bold text-white tracking-widest">Videos ({formData.videos.length}/5)</p>
                      <div className="grid grid-cols-5 gap-2">
                         {formData.videos.map((url, i) => (
                           <div key={i} className="relative aspect-square border border-[#2B2D42] rounded-sm group flex items-center justify-center bg-black">
                             <VideoIcon className="w-4 h-4 text-primary" />
                             <button type="button" onClick={() => setFormData(prev => ({ ...prev, videos: prev.videos.filter((_, idx) => idx !== i) }))} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-3 h-3" /></button>
                           </div>
                         ))}
                      </div>
                      <div className="flex gap-2">
                        <input id="vidUrlInput" className="flex-1 bg-black border border-[#2B2D42] p-3 text-[10px] text-white" placeholder="Add Video URL..." />
                        <button type="button" onClick={() => { 
                          const input = document.getElementById('vidUrlInput') as HTMLInputElement;
                          if(input.value) { setFormData(prev => ({ ...prev, videos: [...prev.videos, input.value] })); input.value = ''; }
                        }} className="bg-[#1E1F29] text-white px-4 text-[10px] uppercase font-black">Add</button>
                      </div>
                    </div>
                    
                    <div className="bg-[#1E1F29] p-6 space-y-4 rounded-sm border border-[#2B2D42]">
                      <div className="grid grid-cols-2 gap-6">
                        <label className="flex items-center gap-3 cursor-pointer group">
                          <input type="checkbox" checked={formData.isFeatured} onChange={e=>setFormData({...formData, isFeatured: e.target.checked})} className="w-5 h-5 accent-primary rounded-sm bg-black border-[#2B2D42]" />
                          <span className="text-[10px] font-black uppercase text-white group-hover:text-primary transition-colors">Featured Asset</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer group">
                          <input type="checkbox" checked={formData.isNewArrival} onChange={e=>setFormData({...formData, isNewArrival: e.target.checked})} className="w-5 h-5 accent-primary rounded-sm bg-black border-[#2B2D42]" />
                          <span className="text-[10px] font-black uppercase text-white group-hover:text-primary transition-colors">New Arrival</span>
                        </label>
                      </div>
                    </div>
                  </div>
                  <button type="submit" disabled={loading} className="w-full bg-primary text-white py-6 rounded-full text-xs font-black uppercase tracking-widest">{loading ? 'Processing...' : 'Confirm Action'}</button>
               </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
