import React from 'react';
import { motion } from 'motion/react';

interface RotatingModelProps {
  image: string;
  name: string;
  price: string;
  category: string;
  className?: string;
}

export function RotatingModel({ image, name, price, category, className = "" }: RotatingModelProps) {
  return (
    <div className={`group relative perspective-1000 ${className}`}>
      {/* Decorative background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-gold-400/20 rounded-full blur-[80px] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
      
      <div className="relative preserve-3d w-full aspect-square flex items-center justify-center bg-luxury-900 rounded-[32px] border border-luxury-800 shadow-sm overflow-hidden mb-10 transition-all duration-700 group-hover:shadow-[0_20px_60px_rgba(0,0,0,0.1)] group-hover:border-gold-400/30">
        {/* Animated Background Lines */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-gold-400 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-gold-400 to-transparent" />
        </div>

        {/* The Continuous 3D Core */}
        <motion.div
          animate={{ rotateY: 360 }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="w-full h-full preserve-3d flex items-center justify-center p-12"
        >
          <img 
            src={image} 
            alt={name} 
            className="max-w-full max-h-full object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.4)]" 
            referrerPolicy="no-referrer"
          />
        </motion.div>
        
        {/* Floating "Specs" Overlay */}
        <div className="absolute bottom-6 left-6 right-6 flex justify-between items-center opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-500 delay-100">
           <span className="text-[8px] bg-black text-white px-3 py-1 font-bold uppercase tracking-widest rounded-full">Pro Edition</span>
           <div className="flex gap-2">
              <div className="w-2 h-2 rounded-full bg-gold-400" />
              <div className="w-2 h-2 rounded-full bg-black/20" />
           </div>
        </div>
      </div>

      {/* Product Content */}
      <div className="text-center px-4">
        <span className="text-[9px] text-gold-600 uppercase tracking-[0.4em] font-bold mb-3 block">{category}</span>
        <h3 className="text-2xl font-serif text-luxury-100 mb-3 group-hover:text-gold-600 transition-colors uppercase tracking-widest">{name}</h3>
        <p className="text-base text-luxury-950 font-bold tracking-tight mb-4">Rs. {price}</p>
        
        <div className="flex justify-center items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
           <div className="w-1 h-1 rounded-full bg-gold-400 animate-pulse" />
           <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-luxury-400">Masterpiece in orbit</span>
        </div>
      </div>
    </div>
  );
}
