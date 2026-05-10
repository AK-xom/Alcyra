import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { CartSidebar } from './components/cart/CartSidebar';
import { AuthProvider } from './components/auth/AuthProvider';

import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/AdminDashboard';
import { Products } from './pages/Products';

import { ProductDetails } from './pages/ProductDetails';
import { Checkout } from './pages/Checkout';
import { Profile } from './pages/Profile';
import { Privacy } from './pages/Privacy';
import { About } from './pages/About';
import { Terms } from './pages/Terms';
import { Contact } from './pages/Contact';
import { Wishlist } from './pages/Wishlist';
import { TrackOrder } from './pages/TrackOrder';
import { WhatsAppButton } from './components/layout/WhatsAppButton';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="flex flex-col min-h-screen bg-white font-sans selection:bg-primary selection:text-white">
          <Navbar />
          <CartSidebar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/latest-tech" element={<Navigate to="/products?category=laptops" replace />} />
              <Route path="/fine-jewelry" element={<Navigate to="/products?category=jewelry" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:id" element={<ProductDetails />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/about" element={<About />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/track-order" element={<TrackOrder />} />
            </Routes>
          </main>
          <WhatsAppButton />
          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
}


