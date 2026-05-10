import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Eye, ArrowRightLeft, Star, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { useWishlistStore } from '../../store/useWishlistStore';

interface ProductCardProps {
  product: any;
  key?: any;
}

export function ProductCard({ product }: ProductCardProps) {
  const addToCart = useCartStore(state => state.addItem);
  const { addItem: addToWishlist, isInWishlist } = useWishlistStore();

  const productImageUrl = product.imageUrl || (product.images && product.images.length > 0 ? (typeof product.images[0] === 'string' ? product.images[0] : product.images[0].url) : '');

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.onSale ? product.salePrice : product.price,
      imageUrl: productImageUrl,
      sku: product.sku,
      stock: product.stock
    });
  };

  return (
    <div className="group relative bg-white border border-gray rounded-sm overflow-hidden p-4 flex flex-col hover:border-primary transition-all duration-300 shadow-sm hover:shadow-xl h-full font-sans">
      {/* Product Badges */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        {product.isNewArrival && (
          <span className="bg-white text-primary border border-primary px-2 py-0.5 text-[10px] font-bold uppercase">
            NEW
          </span>
        )}
        {product.onSale && (
          <span className="bg-primary text-white px-2 py-0.5 text-[10px] font-bold uppercase">
            -{product.discountPercentage}%
          </span>
        )}
      </div>

      {/* Product Image */}
      <div className="aspect-square relative mb-6 overflow-hidden">
        {productImageUrl ? (
          <img 
            src={productImageUrl} 
            className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700" 
            alt={product.name} 
          />
        ) : (
          <div className="w-full h-full bg-[#FBFBFC] flex items-center justify-center">
            <ShoppingBag className="w-12 h-12 text-gray/30" />
          </div>
        )}
        
        {/* Hover Actions Bar */}
        <div className="absolute inset-0 bg-primary/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4 translate-y-full group-hover:translate-y-0 transition-transform">
           <button 
            onClick={(e) => {
              e.preventDefault();
              addToWishlist({
                productId: product.id,
                name: product.name,
                price: product.onSale ? product.salePrice : product.price,
                imageUrl: productImageUrl
              });
            }}
            className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-black hover:text-white transition-colors shadow-lg" title="Add to Wishlist"
           >
             <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-primary text-primary' : ''}`} />
           </button>
           <Link to={`/products/${product.id}`} className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-black hover:text-white transition-colors shadow-lg" title="Quick View">
             <Eye className="w-4 h-4" />
           </Link>
        </div>
      </div>

      <div className="text-center space-y-2 flex-grow flex flex-col pt-2">
        <p className="text-[10px] uppercase text-[#8D99AE] font-bold tracking-widest">{product.category}</p>
        <Link to={`/products/${product.id}`} className="block text-[14px] font-bold text-[#2B2D42] uppercase hover:text-primary transition-colors line-clamp-2 h-10 overflow-hidden">
          {product.name}
        </Link>
        <div className="flex items-center justify-center gap-2">
           <span className="text-lg font-bold text-primary">Rs. {(product.onSale ? product.salePrice : product.price).toLocaleString()}</span>
           {product.onSale && <span className="text-[12px] text-[#8D99AE] line-through">Rs. {product.price.toLocaleString()}</span>}
        </div>

        {/* Stars - Start at 100% (5 stars) */}
        <div className="flex justify-center gap-0.5 py-2">
           {[...Array(5)].map((_, i) => (
             <Star key={i} className={`w-3 h-3 fill-primary text-primary`} />
           ))}
        </div>

        {/* Add to Cart button */}
        <div className="mt-auto pt-4">
          <button 
            onClick={handleAddToCart}
            className="w-full bg-primary text-white py-3 rounded-full text-[12px] font-bold uppercase tracking-wide hover:bg-black transition-all transform active:scale-95 shadow-lg flex items-center justify-center gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
          >
             <ShoppingCart className="w-4 h-4" /> Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
