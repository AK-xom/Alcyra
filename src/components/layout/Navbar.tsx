import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, User, Menu, X, Heart, LogOut, Phone, Mail, MapPin, ChevronDown } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useWishlistStore } from '../../store/useWishlistStore';
import { auth, db } from '../../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const toggleCart = useCartStore(state => state.toggleCart);
  const cartItemsCount = useCartStore(state => state.items.reduce((sum, i) => sum + i.quantity, 0));
  const wishlistCount = useWishlistStore(state => state.items.length);
  const { user, role, setUser } = useAuthStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('');
  const [collNames, setCollNames] = useState({
    laptops: 'Laptops',
    smartphones: 'Smartphones',
    cameras: 'Cameras',
    accessories: 'Accessories',
    jewelry: 'Fine Jewelry'
  });

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (searchQuery.trim() || activeCategory) {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append('search', searchQuery.trim());
      if (activeCategory) params.append('category', activeCategory);
      navigate(`/products?${params.toString()}`);
    }
  };

  useEffect(() => {
    async function fetchCollNames() {
      try {
        const collSnap = await getDoc(doc(db, 'settings', 'collections'));
        if (collSnap.exists()) setCollNames(collSnap.data() as any);
      } catch (e) {
        console.error(e);
      }
    }
    fetchCollNames();
  }, []);

  const handleLogout = async () => {
     await auth.signOut();
     setUser(null, 'user');
     navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Hot Deals', path: '/products?filter=hot' },
    { name: collNames.jewelry, path: '/products?category=jewelry' },
    { name: collNames.laptops, path: '/products?category=laptops' },
    { name: collNames.smartphones, path: '/products?category=smartphones' },
    { name: collNames.cameras, path: '/products?category=cameras' },
    { name: collNames.accessories, path: '/products?category=accessories' },
  ];

  return (
    <header className="w-full z-50 font-sans">
      {/* Top Bar */}
      <div className="bg-[#15161D] border-b border-[#2B2D42] py-2 text-[12px] text-white hidden md:block">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center font-medium">
          <div className="flex gap-6">
            <a href="https://wa.me/923301547862" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary transition-colors">
              <Phone className="w-3.5 h-3.5 text-primary" /> +92 330 1547862
            </a>
            <a href="mailto:support@alcyra.tech" className="flex items-center gap-2 hover:text-primary transition-colors">
              <Mail className="w-3.5 h-3.5 text-primary" /> support@alcyra.tech
            </a>
            <span className="flex items-center gap-2 opacity-60">
              By QuadCore Team
            </span>
          </div>
          <div className="flex gap-6">
            <Link to={user ? "/profile" : "/login"} className="flex items-center gap-2 hover:text-primary transition-colors uppercase font-bold tracking-widest text-[10px]">
              <User className="w-3.5 h-3.5 text-primary" /> {user ? user.displayName || 'My Account' : 'My Account'}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-[#15161D] py-6">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center gap-8 md:gap-12">
          
          <div className="flex w-full md:w-auto justify-between items-center">
            {/* Mobile Menu Toggle */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-white p-2"
            >
              <Menu className="w-7 h-7" />
            </button>

            {/* Logo */}
            <Link to="/" className="text-3xl font-black text-white flex items-center tracking-tighter">
              Alcyra<span className="text-primary text-4xl">.</span>
            </Link>

            {/* Mobile Cart/Wishlist/User */}
            <div className="md:hidden flex items-center gap-4 text-white">
               <Link to={user ? "/profile" : "/login"} className="relative group">
                 <User className="w-6 h-6 group-hover:text-primary transition-colors" />
               </Link>
               <Link to="/wishlist" className="relative group">
                <Heart className="w-6 h-6 group-hover:text-primary transition-colors" />
                {wishlistCount > 0 && <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold tracking-tighter">{wishlistCount}</span>}
              </Link>
               <button onClick={toggleCart} className="relative group">
                <ShoppingCart className="w-6 h-6 group-hover:text-primary transition-colors" />
                {cartItemsCount > 0 && <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold tracking-tighter">{cartItemsCount}</span>}
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 w-full relative">
            <form onSubmit={handleSearch} className="flex h-12">
              <div className="relative hidden lg:block">
                <select 
                  value={activeCategory}
                  onChange={(e) => setActiveCategory(e.target.value)}
                  className="h-full bg-white border-r border-gray px-6 rounded-l-full text-[11px] font-black uppercase outline-none cursor-pointer appearance-none pr-10"
                >
                  <option value="">Catalogue</option>
                  <option value="laptops">{collNames.laptops}</option>
                  <option value="smartphones">{collNames.smartphones}</option>
                  <option value="cameras">{collNames.cameras}</option>
                  <option value="jewelry">{collNames.jewelry}</option>
                  <option value="accessories">{collNames.accessories}</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
              <input 
                type="text" 
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-white px-8 md:rounded-l-none rounded-l-full text-[12px] font-medium text-black outline-none placeholder:text-gray-400"
              />
              <button type="submit" className="bg-primary text-white px-10 md:rounded-r-full rounded-r-full font-black text-[12px] uppercase tracking-widest hover:bg-[#A0001B] transition-colors shadow-lg">
                Search
              </button>
            </form>
          </div>

          {/* Actions Icons */}
          <div className="hidden md:flex items-center gap-10 text-white flex-shrink-0">
            <Link to="/wishlist" className="flex flex-col items-center gap-1 group relative">
              <div className="relative">
                <Heart className="w-5 h-5 group-hover:text-primary transition-colors" />
                <span className="absolute -top-2 -right-2 bg-primary text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-black border-2 border-[#15161D]">
                  {wishlistCount}
                </span>
              </div>
              <span className="text-[9px] font-black uppercase tracking-[0.2em] group-hover:text-primary transition-colors">Wishlist</span>
            </Link>

            <button onClick={toggleCart} className="flex flex-col items-center gap-1 group relative">
              <div className="relative">
                <ShoppingCart className="w-5 h-5 group-hover:text-primary transition-colors" />
                <span className="absolute -top-2 -right-2 bg-primary text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-black border-2 border-[#15161D]">
                  {cartItemsCount}
                </span>
              </div>
              <span className="text-[9px] font-black uppercase tracking-[0.2em] group-hover:text-primary transition-colors">My Cart</span>
            </button>
          </div>

        </div>
      </div>

      {/* Navigation Menu */}
      <div className="bg-[#FBFBFC] border-b-2 border-gray hidden md:block">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex items-center h-14">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path} 
                className={`px-6 h-full flex items-center text-[10px] font-black uppercase tracking-[0.2em] transition-all border-b-4 border-transparent hover:text-primary hover:border-primary ${
                  location.pathname === link.path ? 'text-primary border-primary' : 'text-[#8D99AE]'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: -300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -300 }}
            className="fixed inset-0 z-[60] md:hidden"
          >
            <div className="absolute inset-0 bg-black/60" onClick={() => setIsMobileMenuOpen(false)} />
            <div className="absolute top-0 left-0 w-[280px] h-full bg-[#15161D] p-6 shadow-2xl flex flex-col">
              <div className="flex justify-between items-center mb-8 pb-4 border-b border-[#2B2D42]">
                <span className="text-xl font-black text-white">MENU</span>
                <button onClick={() => setIsMobileMenuOpen(false)} className="text-white"><X className="w-6 h-6" /></button>
              </div>
              <nav className="flex flex-col gap-2 overflow-y-auto">
                {navLinks.map((link) => (
                  <Link 
                    key={link.name} 
                    to={link.path} 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-3 text-white font-bold text-[14px] uppercase hover:text-primary transition-colors border-b border-[#2B2D42]/30"
                  >
                    {link.name}
                  </Link>
                ))}
                
                {user ? (
                  <Link 
                    to="/profile" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-3 text-white font-bold text-[14px] uppercase hover:text-primary transition-colors border-b border-[#2B2D42]/30"
                  >
                    My Account
                  </Link>
                ) : (
                  <Link 
                    to="/login" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-3 text-primary font-bold text-[14px] uppercase hover:text-white transition-colors border-b border-[#2B2D42]/30"
                  >
                    Login / Register
                  </Link>
                )}

                {user && role === 'admin' && (
                  <Link to="/admin" className="py-3 text-primary font-bold text-[14px] uppercase border-b border-[#2B2D42]/30">Admin Dashboard</Link>
                )}
                {user && (
                   <button onClick={handleLogout} className="py-3 text-red-500 font-bold text-[14px] uppercase text-left">Logout</button>
                )}
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
