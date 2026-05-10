import React from 'react';
import { motion } from 'motion/react';
import { Shield, Lock, Eye, FileText } from 'lucide-react';

export function PrivacyPolicy() {
  return (
    <div className="min-h-screen pt-32 pb-24 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl sm:text-5xl font-serif text-luxury-100 mb-6 uppercase tracking-widest">Privacy Policy</h1>
          <div className="w-20 h-1 bg-gold-400 mx-auto" />
          <p className="text-luxury-400 mt-8 text-sm uppercase tracking-widest italic">Last Updated: May 2026</p>
        </motion.div>

        <div className="space-y-12 text-luxury-300 leading-relaxed text-sm">
          <section>
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-5 h-5 text-gold-400" />
              <h2 className="text-xl font-serif text-luxury-100 uppercase tracking-widest">1. Introduction</h2>
            </div>
            <p>
              Welcome to Alcyra. We respect your privacy and are committed to protecting your personal data. This privacy policy will inform you about how we look after your personal data when you visit our website (regardless of where you visit it from) and tell you about your privacy rights and how the law protects you.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <Eye className="w-5 h-5 text-gold-400" />
              <h2 className="text-xl font-serif text-luxury-100 uppercase tracking-widest">2. The Data We Collect</h2>
            </div>
            <p>
              We may collect, use, store and transfer different kinds of personal data about you which we have grouped together as follows:
            </p>
            <ul className="list-disc pl-6 mt-4 space-y-2 text-luxury-400">
              <li><strong>Identity Data:</strong> includes first name, last name, username or similar identifier.</li>
              <li><strong>Contact Data:</strong> includes billing address, delivery address, email address and telephone numbers.</li>
              <li><strong>Financial Data:</strong> includes bank account and payment card details (processed securely via our partners).</li>
              <li><strong>Transaction Data:</strong> includes details about payments to and from you and other details of products and services you have purchased from us.</li>
              <li><strong>Technical Data:</strong> includes internet protocol (IP) address, your login data, browser type and version, time zone setting and location.</li>
            </ul>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-5 h-5 text-gold-400" />
              <h2 className="text-xl font-serif text-luxury-100 uppercase tracking-widest">3. How We Use Your Data</h2>
            </div>
            <p>
              We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:
            </p>
            <ul className="list-disc pl-6 mt-4 space-y-2 text-luxury-400">
              <li>To register you as a new customer.</li>
              <li>To process and deliver your order including: managing payments, fees and charges; collecting and recovering money owed to us.</li>
              <li>To manage our relationship with you which will include: notifying you about changes to our terms or privacy policy.</li>
              <li>To enable you to partake in a prize draw, competition or complete a survey.</li>
            </ul>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <FileText className="w-5 h-5 text-gold-400" />
              <h2 className="text-xl font-serif text-luxury-100 uppercase tracking-widest">4. Protection of Minority Information</h2>
            </div>
            <p>
              Alcyra takes the security of your data seriously. We use industry-standard encryption protocols (SSL/TLS) to protect your information during transmission. Our databases are secured with multi-factor authentication and strict access controls.
            </p>
          </section>

          <section className="bg-luxury-900 border border-luxury-800 p-8">
            <h2 className="text-xl font-serif text-luxury-100 uppercase tracking-widest mb-4">Contact Our DPO</h2>
            <p className="mb-4">
              If you have any questions about this privacy policy or our privacy practices, please contact our Data Protection Officer at:
            </p>
            <p className="text-gold-400 font-bold uppercase tracking-widest">
              Email: support@alcyra.com
            </p>
            <p className="text-luxury-500 text-xs mt-4 italic">
              *Please note that we may require you to verify your identity before responding to such requests.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
