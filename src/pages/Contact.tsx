import React from 'react';
import { motion } from 'motion/react';
import { Phone, Mail, MapPin, Send, MessageCircle } from 'lucide-react';

export function Contact() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate contact form submission
    alert('Thank you for contacting Alcyra Support. Our concierge team will reach out shortly.');
  };

  return (
    <div className="min-h-screen pt-32 pb-24 bg-white font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="text-center space-y-4 mb-20">
          <h1 className="text-5xl md:text-6xl font-black uppercase tracking-tighter text-[#2B2D42]">Get In Touch</h1>
          <div className="w-20 h-1 bg-primary mx-auto"></div>
          <p className="text-[#8D99AE] font-bold uppercase tracking-widest text-xs">Direct Support from the QuadCore Team</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Contact Methods */}
          <div className="space-y-8">
            <div className="bg-[#FBFBFC] border border-gray p-8 rounded-sm space-y-6">
              <h2 className="text-xl font-bold text-[#2B2D42] uppercase tracking-tight">Contact Information</h2>
              
              <a href="https://wa.me/923301547862" className="flex items-center gap-4 group">
                <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center group-hover:bg-green-600 group-hover:text-white transition-all">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] text-[#8D99AE] uppercase font-bold tracking-widest">WhatsApp Assist</p>
                  <p className="font-bold text-[#2B2D42]">+92 330 1547862</p>
                </div>
              </a>

              <a href="mailto:support@alcyra.tech" className="flex items-center gap-4 group">
                <div className="w-12 h-12 bg-primary/5 text-primary rounded-full flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] text-[#8D99AE] uppercase font-bold tracking-widest">Email Support</p>
                  <p className="font-bold text-[#2B2D42]">support@alcyra.tech</p>
                </div>
              </a>

              <div className="flex items-center gap-4 group">
                <div className="w-12 h-12 bg-slate-50 text-slate-600 rounded-full flex items-center justify-center">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] text-[#8D99AE] uppercase font-bold tracking-widest">Headquarters</p>
                  <p className="font-bold text-[#2B2D42]">By QuadCore Team</p>
                </div>
              </div>
            </div>

            <div className="bg-primary p-8 rounded-sm text-white">
              <h3 className="text-lg font-bold uppercase mb-4">Elite Concierge</h3>
              <p className="text-sm text-white/80 leading-relaxed">
                Our support team operates 24/7 for high-priority acquisitions and technical assistance. Reach out to the QuadCore team for custom jewelry requirements.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2 bg-white border border-gray p-8 md:p-12 rounded-sm shadow-xl">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#8D99AE]">Full Name</label>
                  <input required type="text" className="w-full border-b-2 border-gray focus:border-primary outline-none py-2 text-[#2B2D42] font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#8D99AE]">Email Address</label>
                  <input required type="email" className="w-full border-b-2 border-gray focus:border-primary outline-none py-2 text-[#2B2D42] font-bold" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#8D99AE]">Subject</label>
                <input required type="text" className="w-full border-b-2 border-gray focus:border-primary outline-none py-2 text-[#2B2D42] font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#8D99AE]">Your Message</label>
                <textarea required rows={4} className="w-full border-b-2 border-gray focus:border-primary outline-none py-2 text-[#2B2D42] font-bold resize-none"></textarea>
              </div>
              <button type="submit" className="bg-primary text-white px-12 py-5 rounded-full uppercase text-[12px] font-bold tracking-widest hover:bg-black transition-all flex items-center gap-4 shadow-lg group">
                <Send className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
