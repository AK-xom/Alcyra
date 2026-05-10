import React from 'react';
import { Shield, Lock, Eye, FileText } from 'lucide-react';
import { motion } from 'motion/react';

export function Privacy() {
  return (
    <div className="min-h-screen pt-32 pb-24 bg-white font-sans">
      <div className="max-w-4xl mx-auto px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-12"
        >
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-[#2B2D42]">Privacy Policy</h1>
            <div className="w-20 h-1 bg-primary mx-auto"></div>
            <p className="text-[#8D99AE] font-bold uppercase tracking-widest text-xs">Last Updated: May 9, 2026</p>
          </div>

          <section className="space-y-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-primary/10 rounded-xl text-primary">
                <Shield className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-[#2B2D42] uppercase">Introduction</h2>
            </div>
            <p className="text-[#2B2D42] leading-relaxed">
              At Alcyra, we take your privacy seriously. This Policy explains how we collect, use, and protect your personal information when you visit our store or use our services. By using Alcyra, you agree to the terms outlined here.
            </p>
          </section>

          <section className="space-y-6 bg-[#FBFBFC] p-8 border border-gray rounded-sm">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-primary/10 rounded-xl text-primary">
                <Eye className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-[#2B2D42] uppercase">Information We Collect</h2>
            </div>
            <ul className="list-disc pl-6 space-y-3 text-[#2B2D42]">
              <li><strong>Personal Data:</strong> Name, email address, shipping address, and phone number provided during checkout.</li>
              <li><strong>Payment Info:</strong> We use secure payment processors. Your full credit card details are never stored on our servers.</li>
              <li><strong>Device Info:</strong> IP address, browser type, and usage patterns to improve our technical performance.</li>
            </ul>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-[#2B2D42] uppercase">How We Use Your Data</h2>
            <p className="text-[#2B2D42] leading-relaxed">
              We primarily use your data to fulfill orders, provide customer support, and send infrequent updates about our elite collections. We do not sell your personal data to third parties.
            </p>
          </section>

          <section className="space-y-6 border-t border-gray pt-12">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-primary/10 rounded-xl text-primary">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-[#2B2D42] uppercase">Security Measures</h2>
            </div>
            <p className="text-[#2B2D42] leading-relaxed">
              Our website uses SSL encryption for all data transfers. We conduct regular security audits to ensure your "vaulted" information remains safe from unauthorized access.
            </p>
          </section>
        </motion.div>
      </div>
    </div>
  );
}
