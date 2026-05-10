import React from 'react';
import { motion } from 'motion/react';

export function Terms() {
  return (
    <div className="min-h-screen pt-32 pb-24 bg-white font-sans">
      <div className="max-w-4xl mx-auto px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-12"
        >
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-[#2B2D42]">Terms of Service</h1>
            <div className="w-20 h-1 bg-primary mx-auto"></div>
            <p className="text-[#8D99AE] font-bold uppercase tracking-widest text-xs">Effective Date: May 9, 2026</p>
          </div>

          <div className="prose prose-slate max-w-none text-[#2B2D42] space-y-8">
            <section>
              <h2 className="text-2xl font-bold uppercase tracking-tight mb-4">1. Acceptance of Terms</h2>
              <p>By accessing and using the Alcyra platform, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you must refrain from using our services.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold uppercase tracking-tight mb-4">2. Product Authenticity</h2>
              <p>Alcyra guarantees the authenticity of all tech and jewelry products cataloged in our store. Products are inspected by the QuadCore Team for quality assurance before shipping.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold uppercase tracking-tight mb-4">3. Purchases and Pricing</h2>
              <p>All prices are listed in PKR (Pakistani Rupees). We reserve the right to modify prices at any time without prior notice. In the event of a pricing error, we reserve the right to cancel any orders placed at the incorrect price.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold uppercase tracking-tight mb-4">4. Shipping and Delivery</h2>
              <p>Delivery times are estimates and not guaranteed. Alcyra is not responsible for delays caused by logistics partners or customs clearance. Risk of loss passes to you upon delivery to the carrier.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold uppercase tracking-tight mb-4">5. Returns and Exchanges</h2>
              <p>Items can be returned within 14 days of receipt, provided they are in их original, "vaulted" condition with all seals intact. Custom jewelry items may be subject to non-refundable deposits.</p>
            </section>

            <section className="bg-primary/5 p-8 border-l-4 border-primary italic">
              "We strive for absolute perfection, but our liability is limited to the purchase price of the product acquired through our platform."
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
