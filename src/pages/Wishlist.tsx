import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlistStore } from '../store/useWishlistStore';
import { useCartStore } from '../store/useCartStore';
import { X, ShoppingBag, ArrowRight, Heart } from 'lucide-react';
import { motion } from 'motion/react';

export function Wishlist() {
  const { items, removeItem } = useWishlistStore();
  const addItem = useCartStore(state => state.addItem);

  return (
    <div className="min-h-screen bg-[#fcfcfc] pt-40 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="text-center mb-24">
           <div className="inline-flex items-center gap-3 bg-gold-500/10 px-6 py-2 rounded-full mb-8 border border-gold-500/20">
             <Heart className="w-4 h-4 text-gold-500 fill-gold-500" />
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gold-600">Curated Selection</span>
           </div>
           <h1 className="text-5xl md:text-8xl font-serif text-black tracking-tighter uppercase mb-6">The Alcyra Vault</h1>
           <p className="text-luxury-400 text-[11px] uppercase tracking-[0.5em] font-black max-w-lg mx-auto leading-loose">Your collection of future legends and precision-engineered masterpieces.</p>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-[60px] border-2 border-luxury-50 shadow-xl overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-20 opacity-[0.03] group-hover:opacity-10 transition-opacity">
               <Heart className="w-96 h-96 text-black" />
            </div>
            <p className="text-luxury-400 text-xs font-black uppercase tracking-[0.4em] mb-12 relative z-10">Your vault remains untouched.</p>
            <Link to="/products" className="inline-flex items-center gap-4 bg-black text-white px-16 py-6 rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] hover:bg-[#ca2c2c] transition-all relative z-10 shadow-2xl">
              Initiate Discovery <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 sm:gap-16">
            {items.map((item) => (
              <motion.div 
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                key={item.productId} 
                className="group relative"
              >
                <Link to={`/products/${item.productId}`}>
                  <div className="relative aspect-[4/5] overflow-hidden bg-luxury-900 rounded-[40px] border border-luxury-50 group-hover:shadow-[0_40px_100px_rgba(0,0,0,0.1)] transition-all mb-8">
                     <img 
                      src={item.imageUrl} 
                      alt={item.name} 
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                     />
                     
                     <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all" />
                     
                     <button 
                      onClick={(e) => {
                        e.preventDefault();
                        removeItem(item.productId);
                      }}
                      className="absolute top-6 right-6 p-4 bg-white/90 backdrop-blur-md rounded-2xl text-luxury-400 hover:text-red-500 transition-all shadow-lg hover:rotate-90"
                      aria-label="Remove from vault"
                     >
                       <X className="w-5 h-5" />
                     </button>

                     <div className="absolute bottom-6 left-6 right-6 flex items-center gap-3 transform translate-y-20 group-hover:translate-y-0 transition-all duration-500">
                        <button 
                          onClick={(e) => {
                            e.preventDefault();
                            addItem({ productId: item.productId, name: item.name, price: item.price, imageUrl: item.imageUrl });
                          }}
                          className="flex-1 bg-black text-white py-5 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] hover:bg-[#ca2c2c] transition-all shadow-xl flex items-center justify-center gap-3"
                        >
                           <ShoppingBag className="w-4 h-4" /> Finalize Acquisition
                        </button>
                     </div>
                  </div>

                  <div className="space-y-3 px-2">
                     <span className="text-[10px] text-luxury-400 font-bold uppercase tracking-widest">Alcyra Engineering</span>
                     <h3 className="text-2xl font-serif text-black group-hover:text-[#ca2c2c] transition-colors tracking-tight line-clamp-1 h-8">{item.name}</h3>
                     <p className="text-2xl font-black text-black">Rs. {item.price.toLocaleString()}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
