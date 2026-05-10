import React from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';

interface FloatingProductProps {
  image: string;
  name: string;
  price: string;
  category: string;
}

export function FloatingProduct({ image, name, price, category }: FloatingProductProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useTransform(y, [-100, 100], [30, -30]);
  const rotateY = useTransform(x, [-100, 100], [-30, 30]);

  function handleMouse(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    x.set(event.clientX - centerX);
    y.set(event.clientY - centerY);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <div 
      className="perspective-1000 group relative w-full aspect-[4/5] bg-luxury-900 border border-luxury-800 overflow-hidden"
      onMouseMove={handleMouse}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="w-full h-full p-8 flex flex-col items-center justify-center relative"
      >
        <div 
          className="absolute inset-0 bg-gradient-to-tr from-gold-400/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ transform: "translateZ(20px)" }}
        />
        
        <motion.img
          src={image}
          alt={name}
          className="w-full h-auto object-contain drop-shadow-2xl brightness-110"
          style={{ transform: "translateZ(80px)" }}
          referrerPolicy="no-referrer"
        />

        <div className="mt-8 text-center" style={{ transform: "translateZ(40px)" }}>
          <p className="text-[10px] text-gold-400 uppercase tracking-[0.2em] mb-2">{category}</p>
          <h3 className="text-xl font-serif text-white mb-2">{name}</h3>
          <p className="text-sm text-luxury-400 tracking-widest">{price}</p>
        </div>
      </motion.div>
    </div>
  );
}
