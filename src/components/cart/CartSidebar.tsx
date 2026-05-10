import React from 'react';
import { X, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { useNavigate } from 'react-router-dom';

export function CartSidebar() {
  const { items, isCartOpen, toggleCart, updateQuantity, removeItem, total } = useCartStore();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity"
        onClick={toggleCart}
      />
      
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white border-l border-gray z-50 flex flex-col transform transition-transform duration-300 shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#2B2D42] flex items-center gap-2">
            <ShoppingBag className="w-4 h-4" /> Your Bag
          </h2>
          <button onClick={toggleCart} className="p-2 text-[#8D99AE] hover:text-[#2B2D42] transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="text-center text-[#8D99AE] mt-12 text-sm uppercase tracking-widest font-bold">
              Your bag is empty
            </div>
          ) : (
            items.map(item => (
              <div key={item.productId} className="flex gap-4 border-b border-gray pb-6 group">
                <div className="w-24 h-24 bg-gray/10 rounded-sm border border-gray overflow-hidden shrink-0">
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-[#2B2D42] text-[11px] font-bold uppercase tracking-widest leading-tight mb-1">{item.name}</h3>
                    <p className="text-[#8D99AE] text-[10px] font-bold tracking-wider">Rs. {item.price.toLocaleString()}</p>
                    {item.sku && (
                      <p className="text-[10px] text-primary/70 font-bold uppercase tracking-[0.2em] mt-1">SKU: {item.sku}</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center border border-gray rounded-full bg-white">
                      <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="p-1 px-3 text-[#2B2D42] hover:text-primary transition-colors">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-[10px] font-bold text-[#2B2D42]">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="p-1 px-3 text-[#2B2D42] hover:text-primary transition-colors">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button onClick={() => removeItem(item.productId)} className="text-[10px] uppercase font-bold tracking-widest text-[#8D99AE] hover:text-red-500 transition-colors">
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-gray bg-white shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
            <div className="flex justify-between items-center mb-6">
              <span className="text-[#8D99AE] text-[11px] font-bold uppercase tracking-widest">Subtotal</span>
              <span className="text-xl font-bold text-[#2B2D42]">Rs. {total().toLocaleString()}</span>
            </div>
            <button 
              onClick={() => {
                toggleCart();
                navigate('/checkout');
              }}
              className="w-full bg-primary text-white hover:bg-black py-4 uppercase tracking-widest text-[11px] font-black transition-all shadow-xl shadow-primary/20 rounded-full"
            >
              Checkout
            </button>
          </div>
        )}
      </div>
    </>
  );
}
