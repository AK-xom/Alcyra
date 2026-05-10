import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { collection, query, getDocs, where, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Search, SlidersHorizontal, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { ProductCard } from '../components/products/ProductCard';

export function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    setActiveCategory(searchParams.get('category') || 'all');
    setSearchQuery(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
  }, [activeCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      if (activeCategory !== 'all') {
        q = query(collection(db, 'products'), where('category', '==', activeCategory), orderBy('createdAt', 'desc'));
      }
      const snapshot = await getDocs(q);
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (cat: string) => {
    setSearchParams(cat === 'all' ? {} : { category: cat });
  };

  const filteredProducts = products.filter(p => {
    const searchLower = searchQuery.toLowerCase();
    return (
      (p.name || '').toLowerCase().includes(searchLower) ||
      (p.description || '').toLowerCase().includes(searchLower) ||
      (p.category || '').toLowerCase().includes(searchLower) ||
      (p.sku || '').toLowerCase().includes(searchLower)
    );
  }).sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    return 0; // newest is default from firestore
  });

  return (
    <div className="min-h-screen bg-[#fafafa] pt-32 pb-24">
      {/* Category Header */}
      <div className="bg-white border-b border-gray mb-12 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
           <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div>
                <nav className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#8D99AE] mb-4">
                  <Link to="/" className="hover:text-primary transition-colors">Home</Link>
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-[#2B2D42] font-bold">Products</span>
                </nav>
                <h1 className="text-4xl md:text-5xl font-bold text-[#2B2D42] uppercase tracking-tighter">
                  {activeCategory === 'tech' ? 'Laptops & Devices' : activeCategory === 'jewellery' ? 'Fine Masterpieces' : 'Electronic Catalog'}
                </h1>
              </div>
              <div className="flex flex-wrap gap-4">
                 {['all', 'laptops', 'smartphones', 'cameras', 'accessories', 'jewelry'].map((cat) => (
                   <button 
                    key={cat}
                    onClick={() => handleCategoryChange(cat)}
                    className={`px-8 py-3 text-[10px] uppercase tracking-widest font-bold border rounded-full transition-all ${
                      activeCategory === cat 
                      ? 'bg-primary text-white border-primary shadow-lg' 
                      : 'bg-transparent text-[#8D99AE] border-gray hover:border-primary hover:text-primary'
                    }`}
                   >
                     {cat}
                   </button>
                 ))}
              </div>
           </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Search & Stats */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-10 gap-6">
           <div className="relative w-full sm:w-96 flex-shrink-0">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8D99AE]" />
              <input 
                type="text" 
                placeholder="Search by name, category, or SKU..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-gray pl-12 pr-4 py-4 text-sm rounded-full outline-none focus:border-primary transition-colors shadow-sm text-black"
              />
           </div>
           <div className="flex items-center gap-4 w-full sm:w-auto">
             <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="bg-white border border-gray py-4 px-6 text-sm rounded-full outline-none focus:border-primary transition-colors shadow-sm cursor-pointer"
             >
                <option value="newest">Newest Arrivals</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
             </select>
             <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#8D99AE] whitespace-nowrap ml-2">
               Found {filteredProducts.length} Items
             </p>
           </div>
        </div>

        {/* Product Grid */}
        {loading ? (
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
             {[1,2,3,4,5,6,7,8].map(i => (
               <div key={i} className="animate-pulse">
                 <div className="aspect-square bg-gray rounded-sm mb-4" />
                 <div className="h-4 bg-gray rounded w-1/2 mb-2" />
                 <div className="h-4 bg-gray rounded w-1/4" />
               </div>
             ))}
           </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {!loading && filteredProducts.length === 0 && (
          <div className="text-center py-40">
             <div className="bg-white inline-block p-12 rounded-full mb-8 shadow-sm">
                <Search className="w-12 h-12 text-luxury-200" />
             </div>
             <h2 className="text-2xl font-serif text-luxury-950 mb-2">No masterpieces found</h2>
             <p className="text-luxury-400">Try adjusting your filters or search terms.</p>
          </div>
        )}
      </div>
    </div>
  );
}
