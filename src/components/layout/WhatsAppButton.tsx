import React from 'react';
import { MessageCircle } from 'lucide-react';

export function WhatsAppButton() {
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || '923301547862';
  const cleanNumber = whatsappNumber.replace(/\+/g, '').replace(/\s+/g, '');
  
  return (
    <a 
      href={`https://wa.me/${cleanNumber}`} 
      target="_blank" 
      rel="noreferrer"
      className="fixed bottom-6 right-6 z-[100] bg-[#25D366] text-white p-4 rounded-full shadow-2xl hover:bg-[#20ba56] transition-all hover:scale-110 duration-300 flex items-center justify-center group"
      aria-label="Contact us on WhatsApp"
    >
      <MessageCircle className="w-7 h-7" />
      <span className="absolute -top-1 -right-1 flex h-4 w-4">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
        <span className="relative inline-flex rounded-full h-4 w-4 bg-white border-2 border-[#25D366]"></span>
      </span>
      <div className="absolute right-full mr-4 bg-white text-[#15161D] px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-gray">
        Elite Support
      </div>
    </a>
  );
}
