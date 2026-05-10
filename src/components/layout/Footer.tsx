import React from 'react';
import { Mail, Instagram, Facebook, Twitter, Phone, MapPin, CreditCard, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-[#15161D] text-white pt-20 pb-10 border-t-2 border-primary mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          
          {/* About Us */}
          <div className="space-y-6">
            <h4 className="text-lg font-bold uppercase tracking-wider">About Us</h4>
            <p className="text-[#8D99AE] text-sm leading-relaxed">
              Alcyra is your premier destination for elite technology and fine jewelry. We engineer tomorrow's legends through curated precision and unmatched quality.
            </p>
            <div className="space-y-3 text-sm text-[#8D99AE]">
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-primary" />
                <span>By QuadCore Team</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary" />
                <span>+92 330 1547862</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-primary" />
                <a href="mailto:support@alcyra.tech" className="hover:text-primary transition-colors">support@alcyra.tech</a>
              </div>
            </div>
          </div>
          
          {/* Categories */}
          <div>
            <h4 className="text-lg font-bold uppercase tracking-wider mb-8">Categories</h4>
            <ul className="space-y-4 text-[#8D99AE] text-sm">
              <li><Link to="/products?category=laptops" className="hover:text-primary transition">Laptops</Link></li>
              <li><Link to="/products?category=smartphones" className="hover:text-primary transition">Smartphones</Link></li>
              <li><Link to="/products?category=cameras" className="hover:text-primary transition">Cameras</Link></li>
              <li><Link to="/products?category=jewelry" className="hover:text-primary transition">Fine Jewelry</Link></li>
              <li><Link to="/products?category=accessories" className="hover:text-primary transition">Accessories</Link></li>
            </ul>
          </div>

          {/* Information */}
          <div>
            <h4 className="text-lg font-bold uppercase tracking-wider mb-8">Information</h4>
            <ul className="space-y-4 text-[#8D99AE] text-sm">
              <li><Link to="/about" className="hover:text-primary transition">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-primary transition">Contact Us</Link></li>
              <li><Link to="/privacy" className="hover:text-primary transition">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-primary transition">Terms & Conditions</Link></li>
            </ul>
          </div>
          
          {/* Service */}
          <div>
            <h4 className="text-lg font-bold uppercase tracking-wider mb-8">Service</h4>
            <ul className="space-y-4 text-[#8D99AE] text-sm">
              <li><Link to="/profile" className="hover:text-primary transition">My Account</Link></li>
              <li><Link to="/cart" className="hover:text-primary transition">View Cart</Link></li>
              <li><Link to="/wishlist" className="hover:text-primary transition">Wishlist</Link></li>
              <li><button onClick={() => window.location.href='/profile'} className="hover:text-primary transition">Track My Order</button></li>
            </ul>
          </div>
        </div>
        
        {/* Bottom Bar */}
        <div className="border-t border-[#333] mt-16 pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex gap-4">
            <a href="#" className="p-2 bg-[#1E1F29] border border-[#333] rounded hover:border-primary text-[#8D99AE] hover:text-primary transition-all"><Facebook className="w-5 h-5" /></a>
            <a href="#" className="p-2 bg-[#1E1F29] border border-[#333] rounded hover:border-primary text-[#8D99AE] hover:text-primary transition-all"><Instagram className="w-5 h-5" /></a>
            <a href="https://www.daraz.pk/shop/uhvaavwu?path=index.htm&lang=en&pageTypeId=1" target="_blank" rel="noopener noreferrer" className="p-2 bg-[#1E1F29] border border-[#333] rounded hover:border-primary text-[#8D99AE] hover:text-primary transition-all flex items-center justify-center gap-2 group">
              <ShoppingBag className="w-5 h-5" />
              <span className="text-[10px] uppercase font-black tracking-widest hidden md:block">Daraz</span>
            </a>
          </div>

          <div className="flex items-center gap-4 text-[#8D99AE] text-xs">
            <span>&copy; {new Date().getFullYear()} All Rights Reserved | Alcyra.</span>
          </div>

          <div className="flex gap-2 text-2xl text-[#8D99AE]">
            <div className="flex gap-1 text-[8px] font-bold uppercase tracking-tighter opacity-50">
               <span className="border border-[#8D99AE] px-1 h-5 flex items-center">Cash On Delivery</span>
               <span className="border border-[#8D99AE] px-1 h-5 flex items-center">EasyPaisa</span>
               <span className="border border-[#8D99AE] px-1 h-5 flex items-center">Bank Transfer</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
