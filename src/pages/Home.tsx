import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ArrowRight,
  ChevronRight,
  Star,
  Search,
  ChevronLeft,
  Heart,
  ShoppingCart,
  Eye,
  ArrowRightLeft
} from 'lucide-react';
import { collection, query, getDocs, limit, doc, getDoc, orderBy, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ProductCard } from '../components/products/ProductCard';

export function Home() {
  const [newProducts, setNewProducts] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [banners, setBanners] = useState<any[]>([]);
  const [flashSale, setFlashSale] = useState<any>(null);
  const [collNames, setCollNames] = useState({
    laptops: 'Laptops',
    smartphones: 'Smartphones',
    cameras: 'Cameras',
    accessories: 'Accessories',
    jewelry: 'Fine Jewelry'
  });
  
  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true);
      try {
        let q;
        if (activeCategory === 'all') {
          q = query(collection(db, 'products'), orderBy('createdAt', 'desc'), limit(8));
        } else {
          q = query(collection(db, 'products'), where('category', '==', activeCategory.toLowerCase()), orderBy('createdAt', 'desc'), limit(8));
        }
        const snapshot = await getDocs(q);
        setNewProducts(snapshot.docs.map(d => ({ id: d.id, ...(d.data() as any) })));
        
        const collSnap = await getDoc(doc(db, 'settings', 'collections'));
        if (collSnap.exists()) setCollNames(collSnap.data() as any);

        const bannerSnap = await getDoc(doc(db, 'settings', 'banners'));
        if (bannerSnap.exists()) setBanners(bannerSnap.data().items || []);

        const flashSnap = await getDoc(doc(db, 'settings', 'flashSale'));
        if (flashSnap.exists() && flashSnap.data().flashSaleActive) setFlashSale(flashSnap.data());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, [activeCategory]);

  const heroCategories = [
    { name: collNames.laptops, image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&auto=format&fit=crop', path: '/products?category=laptops' },
    { name: collNames.accessories, image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&auto=format&fit=crop', path: '/products?category=accessories' },
    { name: collNames.cameras, image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&auto=format&fit=crop', path: '/products?category=cameras' },
  ];

  return (
    <div className="bg-white min-h-screen font-sans">
      
      {/* Flash Sale Banner */}
      {flashSale && (
        <div className="bg-primary text-white py-3 px-4 text-center font-black uppercase tracking-[0.2em] text-[10px] animate-pulse">
          {flashSale.flashSaleTitle} is LIVE! Ends: {new Date(flashSale.flashSaleEndTime).toLocaleString()}
        </div>
      )}

      {/* Main Hero Slider */}
      {banners.length > 0 && (
        <section className="relative h-[400px] md:h-[600px] bg-black overflow-hidden">
          <div className="flex h-full animate-marquee">
            {banners.map((banner, idx) => (
              <div key={idx} className="min-w-full h-full relative">
                <img src={banner.url} className="w-full h-full object-cover opacity-80" alt="Special Offer" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                   <div className="text-center space-y-4 px-4">
                      <h2 className="text-4xl md:text-7xl font-black text-white uppercase tracking-tighter drop-shadow-xl">Premium Deals</h2>
                      <p className="text-primary font-bold uppercase tracking-[0.4em] text-xs">Exclusively at Alcyra</p>
                      <Link to="/products" className="inline-block mt-4 bg-white text-black px-10 py-4 rounded-full font-black uppercase text-[10px] tracking-widest hover:bg-primary hover:text-white transition-all">Shop Collection</Link>
                   </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 2. New Products Section */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b border-gray pb-4">
            <h2 className="text-xl font-bold uppercase tracking-tight text-[#2B2D42]">New Tech Arrivals</h2>
            <nav className="flex flex-wrap justify-center gap-6 mt-4 md:mt-0">
               {[
                 { id: 'all', label: 'All New' },
                 { id: 'laptops', label: collNames.laptops },
                 { id: 'smartphones', label: collNames.smartphones },
                 { id: 'cameras', label: collNames.cameras },
                 { id: 'accessories', label: collNames.accessories },
                 { id: 'jewelry', label: collNames.jewelry }
               ].map(cat => (
                 <button 
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`text-[12px] font-bold uppercase pb-1 border-b-2 transition-all ${activeCategory.toLowerCase() === cat.id ? 'text-primary border-primary' : 'text-[#8D99AE] border-transparent hover:text-primary'}`}
                 >
                   {cat.label}
                 </button>
               ))}
            </nav>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {newProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 2. Top Categories Section */}
      <section className="py-12 bg-[#F8F9FA]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10 space-y-3">
            <h2 className="text-3xl font-black text-[#15161D] uppercase tracking-tighter">Shop by Category</h2>
            <p className="text-[#8D99AE] text-xs font-bold uppercase tracking-widest">Find exactly what you need</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {heroCategories.map((cat, i) => (
              <Link 
                key={i} 
                to={cat.path}
                className="relative bg-white rounded-xl overflow-hidden group h-64 border border-gray shadow-sm hover:shadow-2xl transition-all"
              >
                <div className="absolute inset-0 z-10 transition-colors duration-500 bg-black/5 group-hover:bg-black/40" />
                
                <div className="relative z-20 p-8 h-full flex flex-col justify-start">
                   <h3 className="text-3xl font-black text-[#15161D] uppercase leading-[0.9] mb-4 tracking-tighter drop-shadow-sm group-hover:text-white transition-colors">
                     {cat.name.includes(' ') ? <>{cat.name.split(' ')[0]}<br/>{cat.name.split(' ')[1]}</> : cat.name}
                   </h3>
                   <div className="flex items-center gap-3 text-white font-bold text-[10px] uppercase transition-all bg-primary w-fit px-4 py-2 rounded-full border border-primary/20 group-hover:bg-white group-hover:text-primary">
                     Explore <ChevronRight className="w-4 h-4" />
                   </div>
                </div>

                <div className="absolute right-0 bottom-0 w-3/5 h-4/5 z-0 transition-all group-hover:scale-110 duration-700">
                  <img src={cat.image} className="w-full h-full object-contain object-right-bottom p-4 opacity-90 group-hover:opacity-100 mix-blend-multiply" alt={cat.name} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Favourites / Trending */}
      <section className="py-24 bg-white border-y border-gray overflow-hidden relative z-20">
        <div className="max-w-7xl mx-auto px-4 relative z-30">
           <div className="text-center mb-16 space-y-4">
              <span className="text-primary font-black uppercase tracking-[0.6em] text-[10px] bg-primary/5 px-4 py-1 rounded-full">Trending Now</span>
              <h2 className="text-4xl md:text-6xl font-black text-[#15161D] uppercase tracking-tighter">
                 Customer Favourites
              </h2>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="relative group overflow-hidden rounded-sm aspect-[4/5] bg-gray-100 border border-gray">
                 <img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop" className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-110" alt="Trending" />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                 <div className="absolute bottom-0 left-0 p-8 text-white">
                    <p className="text-primary font-black uppercase tracking-widest text-[10px] mb-2">Performance</p>
                    <h3 className="text-2xl font-bold uppercase tracking-tight mb-4">Elite Computing</h3>
                    <Link to="/products?category=laptops" className="inline-block bg-white text-black px-6 py-2 rounded-full font-black uppercase text-[9px] tracking-widest hover:bg-primary hover:text-white transition-all">View All</Link>
                 </div>
              </div>

              <div className="relative group overflow-hidden rounded-sm aspect-[4/5] bg-gray-100 border border-gray">
                 <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop" className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-110" alt="Trending" />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                 <div className="absolute bottom-0 left-0 p-8 text-white">
                    <p className="text-primary font-black uppercase tracking-widest text-[10px] mb-2">Tech Style</p>
                    <h3 className="text-2xl font-bold uppercase tracking-tight mb-4">Modern Essentials</h3>
                    <Link to="/products?category=accessories" className="inline-block bg-white text-black px-6 py-2 rounded-full font-black uppercase text-[9px] tracking-widest hover:bg-primary hover:text-white transition-all">View All</Link>
                 </div>
              </div>

              <div className="relative group overflow-hidden rounded-sm aspect-[4/5] bg-gray-100 border border-gray">
                 <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop" className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-110" alt="Trending" />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                 <div className="absolute bottom-0 left-0 p-8 text-white">
                    <p className="text-primary font-black uppercase tracking-widest text-[10px] mb-2">Immersive</p>
                    <h3 className="text-2xl font-bold uppercase tracking-tight mb-4">Precision Audio</h3>
                    <Link to="/products?category=accessories" className="inline-block bg-white text-black px-6 py-2 rounded-full font-black uppercase text-[9px] tracking-widest hover:bg-primary hover:text-white transition-all">View All</Link>
                 </div>
              </div>
           </div>
        </div>
      </section>

      {/* 3. Bottom value bar */}
      <section className="bg-[#15161D] py-12 text-white border-t-4 border-primary">
         <div className="max-w-7xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-black uppercase mb-4 tracking-tighter">Hot Deals This Week</h2>
            <p className="text-[#8D99AE] text-sm font-medium mb-8 uppercase tracking-[0.2em]">New Collection Up to 50% Off</p>
            <Link to="/products" className="inline-block bg-primary text-white px-10 py-4 rounded-full font-bold text-[14px] uppercase hover:bg-white hover:text-black transition-all">
               Shop Now
            </Link>
         </div>
      </section>
    </div>
  );
}
