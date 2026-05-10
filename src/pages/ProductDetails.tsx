import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useCartStore } from '../store/useCartStore';
import { useWishlistStore } from '../store/useWishlistStore';
import { ProductReviews } from '../components/products/ProductReviews';
import { motion } from 'motion/react';
import { Truck, ShieldCheck, CornerUpLeft, ShoppingBag, CreditCard, ChevronRight, Heart, Star, MessageSquare, ArrowRightLeft, Facebook, Twitter, Instagram } from 'lucide-react';
import { collection, query, getDocs, limit, where } from 'firebase/firestore';
import { ProductCard } from '../components/products/ProductCard';

export function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const addItem = useCartStore(state => state.addItem);
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlistStore();

  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [activeMediaType, setActiveMediaType] = useState<'image' | 'video'>('image');

  const media = [
    ...(product?.images?.map((img: any) => ({ url: typeof img === 'string' ? img : img.url, type: 'image' })) || 
       (product?.imageUrl ? [{ url: product.imageUrl, type: 'image' }] : [])),
    ...(product?.videos?.map((url: string) => ({ url, type: 'video' })) || [])
  ].filter(m => m.url);

  const productImageUrl = product?.imageUrl || (product?.images && product?.images.length > 0 ? (typeof product.images[0] === 'string' ? product.images[0] : product.images[0].url) : '');

  const handleWishlist = () => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist({
        productId: product.id,
        name: product.name,
        price: product.price,
        imageUrl: productImageUrl
      });
    }
  };

  useEffect(() => {
    async function fetchProduct() {
      if (!id) return;
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const productData = { id: docSnap.id, ...docSnap.data() } as any;
          setProduct(productData);
          
          // Fetch Reviews for count
          const reviewsSnap = await getDocs(collection(db, 'products', id, 'reviews'));
          setReviews(reviewsSnap.docs.map(d => ({ id: d.id, ...d.data() })));

          // Fetch Related
          const q = query(
            collection(db, 'products'), 
            where('category', '==', productData.category),
            limit(4)
          );
          const relatedSnap = await getDocs(q);
          setRelatedProducts(relatedSnap.docs
            .map(doc => ({ id: doc.id, ...doc.data() }))
            .filter(p => p.id !== productData.id)
          );
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center bg-white">
        <div className="text-luxury-100 uppercase tracking-[0.4em] text-xs font-bold animate-pulse">Synchronizing Excellence...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center flex-col gap-8 bg-white">
        <h1 className="text-3xl font-bold text-[#2B2D42]">Product Not Found</h1>
        <Link to="/products" className="bg-primary text-white px-10 py-4 uppercase text-[10px] tracking-widest font-bold hover:bg-black transition-colors rounded-full">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pt-32 pb-24 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#8D99AE] mb-12 bg-[#FBFBFC] py-4 px-6 rounded-sm border border-gray">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link to="/products" className="hover:text-primary transition-colors">All Categories</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#2B2D42] font-bold">{product.category}</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-primary font-bold">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 mb-32">
          
          {/* Main Product Image & Gallery */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col gap-6"
          >
            <div className="bg-white border border-gray rounded-sm aspect-square flex items-center justify-center p-4 relative overflow-hidden group shadow-sm hover:shadow-md transition-shadow">
               {media[activeMediaIndex]?.type === 'video' ? (
                 <video 
                   src={media[activeMediaIndex]?.url || undefined} 
                   controls 
                   autoPlay 
                   className="w-full h-full object-contain"
                 />
               ) : media[activeMediaIndex]?.url ? (
                 <img 
                   src={media[activeMediaIndex]?.url} 
                   alt={product.name}
                   className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700"
                   referrerPolicy="no-referrer"
                 />
               ) : (
                 <ShoppingBag className="w-20 h-20 text-gray" />
               )}
              {product.onSale && (
                <div className="absolute top-6 left-6 bg-primary text-white text-[10px] font-bold uppercase px-4 py-1 shadow-lg">
                  -{product.discountPercentage}%
                </div>
              )}
            </div>
            
            {/* Gallery Thumbnails */}
            <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 gap-3">
               {media.map((item, i) => (
                 <button 
                  key={i} 
                  onClick={() => setActiveMediaIndex(i)}
                  className={`aspect-square border-2 rounded-sm overflow-hidden transition-all relative ${
                    activeMediaIndex === i ? 'border-primary scale-105 shadow-md' : 'border-gray hover:border-primary/50'
                  }`}
                 >
                   {item.type === 'video' ? (
                     <div className="w-full h-full flex items-center justify-center bg-black">
                        <ShoppingBag className="w-4 h-4 text-white" />
                     </div>
                   ) : item.url ? (
                     <img src={item.url} className="w-full h-full object-cover" alt={`thumb-${i}`} />
                   ) : (
                     <div className="w-full h-full bg-gray" />
                   )}
                   {item.type === 'video' && (
                     <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                        <ArrowRightLeft className="w-4 h-4 text-white/80" />
                     </div>
                   )}
                 </button>
               ))}
            </div>
          </motion.div>

          {/* Product Info */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col"
          >
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-[#2B2D42] uppercase mb-4 tracking-tight">
                  {product.name}
                </h1>
                
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3 h-3 ${i < 4 ? 'fill-primary text-primary' : 'text-gray'}`} />
                    ))}
                  </div>
                  <span className="text-[10px] text-[#8D99AE] font-bold tracking-widest uppercase">
                    {(reviews && reviews.length > 0) ? `${reviews.length} Review(s)` : 'No Reviews yet'} | Write a Review
                  </span>
                </div>

                <div className="flex items-center gap-4">
                   <span className="text-3xl font-bold text-primary">
                     Rs. {(product.onSale ? product.salePrice : product.price).toLocaleString()}
                   </span>
                   {product.onSale && (
                     <span className="text-xl text-[#8D99AE] line-through font-bold">
                       Rs. {product.price.toLocaleString()}
                     </span>
                   )}
                   <span className="text-[10px] text-green-600 font-bold uppercase tracking-widest ml-4 bg-green-50 px-2 py-1">In Stock</span>
                </div>
                {product.sku && (
                  <p className="text-[10px] text-luxury-400 font-black uppercase tracking-widest mt-2">SKU: {product.sku}</p>
                )}
              </div>
              
              {/* Product Stock Indicator */}
              <div className="flex items-center gap-2 mt-4">
                 <div className={`w-2 h-2 rounded-full ${product.stock > 0 ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                 <span className={`text-[10px] font-black uppercase tracking-widest ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {product.stock > 0 ? `In Stock (${product.stock} units)` : 'Out of Stock'}
                 </span>
              </div>

              <div className="text-[#8D99AE] text-sm leading-relaxed border-t border-gray pt-6">
                <p>{product.shortDescription || product.description?.slice(0, 150) + '...'}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-6 pt-6 border-t border-gray">
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-gray rounded-full overflow-hidden h-14">
                    <span className="px-6 text-[10px] font-bold uppercase text-[#8D99AE]">Qty</span>
                    <input 
                      type="number" 
                      id="qty-input"
                      defaultValue={1} 
                      min={1} 
                      max={product.stock}
                      className="w-16 border-l border-gray h-full text-center outline-none font-bold" 
                    />
                  </div>
                  
                  <button 
                    disabled={product.stock <= 0}
                    onClick={() => {
                      const qty = parseInt((document.getElementById('qty-input') as HTMLInputElement).value) || 1;
                      if (qty > product.stock) {
                        alert(`Only ${product.stock} units available in stock.`);
                        return;
                      }
                      const finalPrice = product.onSale ? product.salePrice : product.price;
                      addItem({ 
                        productId: product.id, 
                        name: product.name, 
                        price: finalPrice, 
                        imageUrl: productImageUrl,
                        sku: product.sku,
                        stock: product.stock
                      });
                    }}
                    className={`flex-1 ${product.stock > 0 ? 'bg-primary hover:bg-black' : 'bg-gray cursor-not-allowed'} text-white h-14 rounded-full uppercase tracking-widest text-[12px] font-bold transition-all flex items-center justify-center gap-4 shadow-lg sm:max-w-xs`}
                  >
                    <ShoppingBag className="w-5 h-5" />
                    {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <button onClick={handleWishlist} className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-[#2B2D42] hover:text-primary transition-colors">
                    <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-primary text-primary' : ''}`} />
                    Add to Wishlist
                  </button>
                  
                  <div className="flex items-center gap-4 text-[#8D99AE] text-[10px] font-bold uppercase tracking-widest">
                    <span>Share:</span>
                    <div className="flex gap-4">
                      <a href={`https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`} target="_blank" className="p-2 border border-gray rounded-full hover:bg-primary hover:text-white transition-all"><Facebook className="w-3 h-3" /></a>
                      <a href={`https://twitter.com/intent/tweet?url=${window.location.href}&text=Check out ${product.name} on Alcyra`} target="_blank" className="p-2 border border-gray rounded-full hover:bg-primary hover:text-white transition-all"><Twitter className="w-3 h-3" /></a>
                      <a href={`whatsapp://send?text=Check out ${product.name} on Alcyra: ${window.location.href}`} className="p-2 border border-gray rounded-full hover:bg-primary hover:text-white transition-all"><MessageSquare className="w-3 h-3" /></a>
                      <a href="https://www.daraz.pk/shop/uhvaavwu?path=index.htm&lang=en&pageTypeId=1" target="_blank" rel="noopener noreferrer" title="Shop on Daraz" className="p-2 border border-gray rounded-full hover:bg-primary hover:text-white transition-all"><ShoppingBag className="w-3 h-3" /></a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Product Meta */}
              <div className="space-y-2 pt-6 border-t border-gray text-[10px] uppercase font-bold tracking-widest">
                <p className="text-[#8D99AE]">Category: <span className="text-[#2B2D42] hover:text-primary cursor-pointer">{product.category}</span></p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Product Information Table below product */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-20 pt-20 border-t border-gray">
           <div className="space-y-8">
              <h3 className="text-xl font-bold uppercase tracking-tighter text-[#2B2D42] flex items-center gap-4">
                 <span className="w-12 h-[2px] bg-primary"></span> Description
              </h3>
              <p className="text-[#8D99AE] leading-loose text-sm whitespace-pre-wrap break-words">
                 {product.description}
              </p>
           </div>
           
           <div className="space-y-8">
              <h3 className="text-xl font-bold uppercase tracking-tighter text-[#2B2D42] flex items-center gap-4">
                 <span className="w-12 h-[2px] bg-primary"></span> Specifications
              </h3>
              <div className="grid grid-cols-1 gap-4">
                 {typeof product.specs === 'string' ? (
                   <p className="text-xs text-[#8D99AE] whitespace-pre-wrap">{product.specs}</p>
                 ) : product.specs && Object.keys(product.specs).length > 0 ? (
                   Object.entries(product.specs).map(([key, value], idx) => (
                    <div key={idx} className="flex justify-between items-center py-3 border-b border-gray">
                       <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#2B2D42]">{key}</span>
                       <span className="text-xs text-[#8D99AE]">{String(value)}</span>
                    </div>
                  ))
                 ) : (
                   <p className="text-xs text-[#8D99AE]">No detailed specifications provided for this unit.</p>
                 )}
              </div>
           </div>
        </div>

        {/* Product Tabs for Reviews */}
        <div className="mt-20 border-t border-gray">
           <div className="flex justify-center border-b border-gray">
              <button className="px-8 py-6 text-[12px] font-bold uppercase tracking-widest border-b-2 border-primary text-[#2B2D42]">
                 Reviews ({reviews.length})
              </button>
           </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-20">
          <ProductReviews productId={product.id} />
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-40">
             <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-[#2B2D42] uppercase tracking-tighter mb-4">Related Products</h2>
                <div className="w-20 h-1 bg-primary mx-auto"></div>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
