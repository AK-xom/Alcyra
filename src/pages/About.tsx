import React from 'react';
import { motion } from 'motion/react';
import { Target, Users, Zap, Award } from 'lucide-react';

export function About() {
  return (
    <div className="min-h-screen pt-32 pb-24 bg-white font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Hero Section */}
        <div className="text-center space-y-6 mb-24">
          <motion.h1 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-6xl md:text-8xl font-black uppercase tracking-tighter text-[#2B2D42]"
          >
            Alcyra<span className="text-primary">.</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-[#8D99AE] font-bold uppercase tracking-[0.4em] text-sm"
          >
            Engineering Tomorrow's Legends
          </motion.p>
          <div className="w-24 h-1 bg-primary mx-auto"></div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center mb-32">
          <div className="space-y-8">
            <h2 className="text-4xl font-bold text-[#2B2D42] uppercase tracking-tighter leading-none">
              Beyond Ordinary <br/>Retail Experiences
            </h2>
            <p className="text-[#2B2D42] text-lg leading-relaxed font-medium">
              Founded by the <span className="text-primary font-bold">QuadCore Team</span>, Alcyra was born from a vision to bridge the gap between high-performance technology and timeless luxury. 
            </p>
            <p className="text-[#8D99AE] leading-loose">
              We specialize in curated collections that serve the modern pioneer. From precision-engineered laptops to handcrafted masterpieces in our jewelry vault, every item at Alcyra is vetted for absolute excellence. We don't just sell products; we provide the tools for elite lifestyles.
            </p>
          </div>
          <div className="relative">
            <div className="aspect-[4/3] bg-[#FBFBFC] border border-gray rounded-sm overflow-hidden p-8 flex items-center justify-center">
              <div className="text-center">
                 <span className="text-9xl font-black text-primary/5 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">LEGEND</span>
                 <img 
                  src="https://images.unsplash.com/photo-1491933382434-500287f9b54b?q=80&w=1000&auto=format&fit=crop" 
                  alt="Craftsmanship" 
                  className="w-full h-full object-cover rounded-sm shadow-2xl relative z-10"
                 />
              </div>
            </div>
            <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-primary/10 rounded-full blur-3xl -z-10"></div>
          </div>
        </div>

        {/* Mission/Values */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {[
            { icon: Target, title: "Precision", desc: "Every spec and detail is measured against industrial-grade standards." },
            { icon: Award, title: "Excellence", desc: "We only catalog products that represent the pinnacle of their category." },
            { icon: Zap, title: "Innovation", desc: "Pushing the boundaries of what's possible in tech and design." },
            { icon: Users, title: "Community", desc: "Built by the QuadCore Team for a collective of forward-thinkers." }
          ].map((item, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="text-center space-y-4"
            >
              <div className="w-16 h-16 bg-[#FBFBFC] border border-gray rounded-2xl flex items-center justify-center mx-auto text-primary">
                <item.icon className="w-8 h-8" />
              </div>
              <h3 className="font-bold uppercase tracking-widest text-[#2B2D42]">{item.title}</h3>
              <p className="text-[#8D99AE] text-sm">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
