import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { collection, addDoc, serverTimestamp, query, where, getDocs, doc, runTransaction, increment, updateDoc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, Truck, CreditCard, ChevronRight, CheckCircle2, 
  MapPin, Phone, User, Ticket, AlertCircle, ShoppingBag, Camera, Loader2, X,
  MessageCircle, Package, Clock
} from 'lucide-react';
import { uploadImage, getOptimizedUrl } from '../lib/cloudinary';

type CheckoutStep = 'details' | 'payment' | 'confirm';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

export function Checkout() {
  const { user } = useAuthStore();
  const { items, total, discountedTotal, clearCart, coupon, applyCoupon } = useCartStore();
  const navigate = useNavigate();

  const [step, setStep] = useState<CheckoutStep>('details');
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  
  // Form State
  const [customerName, setCustomerName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [phone, setPhone] = useState('');

  const [saveDetails, setSaveDetails] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('cod');

  const PAYMENT_DETAILS = {
    accountTitle: 'Ahmed',
    bankName: 'Bank Alfalah',
    easypaisaNumber: '03165696709',
    iban: 'PK92ALFH0402001010986574',
    whatsappNumber: '+92 330 1547862'
  };

  const fetchSavedDetails = async () => {
    if (!user) return;
    setCustomerName(user.displayName || '');
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        if (data.savedAddress) {
          setAddress(data.savedAddress.address || '');
          setCity(data.savedAddress.city || '');
          setProvince(data.savedAddress.province || '');
          setPostalCode(data.savedAddress.postalCode || '');
          setPhone(data.savedAddress.phone || '');
        }
      }
    } catch (err) {
      console.error("Failed to load saved details:", err);
    }
  };

  React.useEffect(() => {
    if (user) {
      fetchSavedDetails();
    }
  }, [user]);

  const handleFirestoreError = (error: unknown, operationType: OperationType, path: string | null) => {
    const errInfo: FirestoreErrorInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: user?.uid,
        email: user?.email,
        emailVerified: user?.emailVerified,
      },
      operationType,
      path
    }
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  }

  const calculateShipping = () => {
    let baseShipping = 250;
    const lowerCity = city.trim().toLowerCase();
    
    // City-based logic
    if (lowerCity.includes('islamabad') || lowerCity.includes('rawalpindi')) {
        baseShipping = 180;
    } else if (lowerCity.includes('lahore') || lowerCity.includes('faisalabad')) {
        baseShipping = 220;
    } else if (lowerCity.includes('karachi')) {
        baseShipping = 280;
    } else if (lowerCity !== '') {
        baseShipping = 350; // Remote or other cities
    }

    // Weight/Item based logic (simple approximation)
    const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
    if (totalQty > 1) {
        baseShipping += (totalQty - 1) * 50;
    }

    const sub = total();

    // Price-based logic
    if (sub > 15000) {
        return 0; // Free delivery
    } else if (sub > 5000) {
        return baseShipping > 300 ? 300 : baseShipping; // Cap around 300 for medium
    } else {
        // Customer friendly for low price products
        return baseShipping > 200 ? 200 : baseShipping; 
    }
  }

  const subtotal = total();
  const discount = subtotal - discountedTotal();
  const shipping = calculateShipping();
  const freeShippingThreshold = 15000;
  const remainingForFreeShipping = freeShippingThreshold - subtotal;
  const codFee = paymentMethod === 'cod' ? 50 : 0;
  const finalTotal = discountedTotal() + shipping + codFee;

  const handleApplyCoupon = async () => {
    setCouponError('');
    if (!couponCode) return;

    try {
      const q = query(collection(db, 'coupons'), where('code', '==', couponCode.toUpperCase()), where('isActive', '==', true));
      const snap = await getDocs(q).catch(err => {
        handleFirestoreError(err, OperationType.GET, 'coupons');
        return null;
      });
      
      if (!snap || snap.empty) {
        setCouponError('Invalid or expired incentive code.');
        return;
      }

      const data = snap.docs[0].data();
      applyCoupon({
        code: data.code,
        discountType: data.discountType,
        discountAmount: data.discountAmount
      });
      setCouponCode('');
    } catch (err) {
      setCouponError('Error validating incentive.');
    }
  };

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      // 1. Validate Stock and Decrement
      await runTransaction(db, async (transaction) => {
        for (const item of items) {
          const productRef = doc(db, 'products', item.productId);
          const productSnap = await transaction.get(productRef);
          
          if (!productSnap.exists()) {
            throw new Error(`Product ${item.name} not found.`);
          }
          
          const currentStock = productSnap.data().stock || 0;
          if (currentStock < item.quantity) {
            throw new Error(`Insufficient stock for ${item.name}. Available: ${currentStock}`);
          }
          
          transaction.update(productRef, {
            stock: increment(-item.quantity)
          });
        }
      });

      // 2. Save details if checked
      if (saveDetails) {
        await setDoc(doc(db, 'users', user.uid), {
          savedAddress: {
            address,
            city,
            province,
            postalCode,
            phone
          }
        }, { merge: true }).catch(err => console.error("Error saving address:", err));
      }

      // 3. Create Order
      const isManualPayment = paymentMethod === 'bank' || paymentMethod === 'easypaisa';
      
      const orderData = {
        userId: user.uid,
        customerName,
        customerEmail: user.email,
        customerPhone: phone,
        customerWhatsApp: phone,
        items: items.map(item => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          imageUrl: item.imageUrl || '',
          sku: item.sku || ''
        })),
        subtotal,
        discount,
        couponCode: coupon?.code || null,
        totalAmount: finalTotal,
        shippingCharges: shipping,
        paymentMethod,
        paymentStatus: isManualPayment ? 'Waiting for Screenshot' : 'COD Pending',
        adminVerificationStatus: isManualPayment ? 'pending' : 'verified',
        shippingAddress: {
          address,
          city,
          province,
          postalCode
        },
        status: isManualPayment ? 'awaiting_verification' : 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const orderRef = await addDoc(collection(db, 'orders'), orderData).catch(err => {
        handleFirestoreError(err, OperationType.CREATE, 'orders');
      });

      if (!orderRef) return;

      setOrderId(orderRef.id);
      
      const message = `AL-CYRA ORDER %23${orderRef.id.slice(-8).toUpperCase()}%0A%0AClient: ${customerName}%0AAddress: ${address}, ${city}%0ATotal: Rs. ${finalTotal.toLocaleString()}%0AMethod: ${paymentMethod.toUpperCase()}%0A%0AStatus: ${isManualPayment ? 'Awaiting Payment' : 'Confirmed'}`;
      
      clearCart();
      
      if (isManualPayment) {
        window.open(`https://wa.me/923301547862?text=I've placed order %23${orderRef.id.slice(-8).toUpperCase()}. Sending payment proof soon.`, '_blank');
      }

      setStep('confirm'); 
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Checkout failed. Please contact support.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      const timer = setTimeout(() => {
        navigate('/');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [orderId, navigate]);

  if (orderId) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden pointer-events-auto"
        >
           <button 
             onClick={() => navigate('/')} 
             className="absolute top-4 right-4 z-50 bg-black/10 hover:bg-black/20 text-white p-2 rounded-full transition-colors"
           >
              <X className="w-5 h-5" />
           </button>

           <div className="bg-primary p-12 text-center text-white relative overflow-hidden">
              <div className="relative z-10">
                 <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                    <CheckCircle2 className="w-10 h-10 text-primary" />
                 </div>
                 <h1 className="text-2xl font-black uppercase tracking-widest mb-2">Order Placed</h1>
                 <p className="text-blue-100 text-[10px] font-bold uppercase tracking-widest">Reference: #{orderId.slice(-8).toUpperCase()}</p>
                 <p className="text-xs text-white/80 mt-4 uppercase font-bold tracking-widest animate-pulse">Redirecting to homescreen...</p>
              </div>
           </div>
           
           <div className="p-8 space-y-6">
              <div className="text-center space-y-2">
                 <p className="text-gray-900 font-bold uppercase text-xs tracking-widest">Thank you, {customerName}</p>
                 <p className="text-gray-500 text-xs font-medium leading-relaxed">
                    Your order is being processed and will be delivered to <br/>
                    <span className="text-gray-900 font-bold">{address}, {city}</span>
                 </p>
              </div>

              {(paymentMethod === 'bank' || paymentMethod === 'easypaisa') && (
                <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 space-y-4">
                   <div className="flex items-center gap-4">
                      <div className="bg-blue-100 p-2 rounded-xl text-blue-700">
                         <MessageCircle className="w-4 h-4" />
                      </div>
                      <div className="flex-grow">
                         <p className="text-[10px] text-blue-900 font-black uppercase tracking-widest">Verify Payment</p>
                         <p className="text-[10px] text-blue-700 font-medium">
                           Please send payment screenshot to WhatsApp support.
                         </p>
                      </div>
                   </div>
                   
                   <a 
                    href={`https://wa.me/923301547862?text=Order%20%23${orderId.slice(-8).toUpperCase()}%20Payment%20Screenshot`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block w-full bg-primary text-white py-3 rounded-xl text-[10px] font-bold text-center uppercase tracking-widest hover:bg-black transition-all"
                   >
                     Send Proof on WhatsApp
                   </a>
                </div>
              )}
           </div>
        </motion.div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center justify-center gap-8 bg-white px-4">
        <div className="w-24 h-24 bg-luxury-50 rounded-full flex items-center justify-center animate-pulse">
           <ShoppingBag className="w-10 h-10 text-luxury-200" />
        </div>
        <h1 className="text-2xl font-serif text-luxury-950 uppercase tracking-widest">Inventory Void</h1>
        <button onClick={() => navigate('/products')} className="text-gold-600 font-bold uppercase tracking-[0.4em] text-[10px] hover:text-black transition-colors">
          Initialize Shopping
        </button>
      </div>
    );
  }

  const steps = [
    { id: 'details', label: 'Shipping', icon: User },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'confirm', label: 'Summary', icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen bg-white pt-32 pb-24 selection:bg-gold-500 selection:text-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        
        {/* Step Indicator */}
        <div className="flex items-center justify-center mb-16 gap-4 sm:gap-12">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                step === s.id ? 'bg-black text-white scale-110 shadow-xl' : 'bg-luxury-100 text-luxury-400'
              }`}>
                {i + 1}
              </div>
              <span className={`hidden sm:block text-[10px] font-black uppercase tracking-widest ${
                step === s.id ? 'text-black' : 'text-luxury-400'
              }`}>{s.label}</span>
              {i < steps.length - 1 && <div className="hidden sm:block w-12 h-[1px] bg-luxury-100" />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          {/* Main Flow */}
          <div className="lg:col-span-8">
             <AnimatePresence mode="wait">
               {step === 'details' && (
                 <motion.div 
                   key="details"
                   initial={{ opacity: 0, x: -20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, x: 20 }}
                   className="space-y-10"
                 >
                    <div className="bg-white p-6 sm:p-10 rounded-[40px] border border-luxury-100 shadow-sm">
                       <h2 className="text-xl font-bold text-luxury-950 mb-10 flex items-center gap-4 uppercase tracking-widest">
                          <MapPin className="text-gold-500" /> Shipping Details
                       </h2>
                       <div className="space-y-6">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                             <div>
                                <label className="block text-[10px] text-luxury-400 uppercase tracking-widest mb-3 font-black">Full Name</label>
                                <input 
                                  value={customerName}
                                  onChange={e => setCustomerName(e.target.value)}
                                  className="w-full bg-white border border-gray-200 p-5 rounded-2xl outline-none focus:border-primary text-gray-900 text-xs tracking-widest uppercase transition-all"
                                  placeholder="Recipient Name"
                                />
                             </div>
                             <div>
                                <label className="block text-[10px] text-luxury-400 uppercase tracking-widest mb-3 font-black">Phone Number</label>
                                <input 
                                  value={phone}
                                  onChange={e => setPhone(e.target.value)}
                                  className="w-full bg-white border border-gray-200 p-5 rounded-2xl outline-none focus:border-primary text-gray-900 text-xs tracking-widest font-mono transition-all"
                                  placeholder="03XX XXXXXXX"
                                />
                             </div>
                          </div>
                          <div>
                             <label className="block text-[10px] text-luxury-400 uppercase tracking-widest mb-3 font-black">Street Address</label>
                             <textarea 
                               value={address}
                               onChange={e => setAddress(e.target.value)}
                               className="w-full bg-white border border-gray-200 p-5 rounded-2xl outline-none focus:border-primary text-gray-900 text-xs tracking-widest uppercase h-32 transition-all"
                               placeholder="Street, Sector, House No."
                             />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                             <div>
                                <label className="block text-[10px] text-luxury-400 uppercase tracking-widest mb-3 font-black">Urban Center</label>
                                <input 
                                  value={city}
                                  onChange={e => setCity(e.target.value)}
                                  className="w-full bg-white border border-gray-200 p-5 rounded-2xl outline-none focus:border-primary text-gray-900 text-xs tracking-widest uppercase transition-all"
                                  placeholder="City Name"
                                />
                             </div>
                             <div>
                                <label className="block text-[10px] text-luxury-400 uppercase tracking-widest mb-3 font-black">Province / State</label>
                                <input 
                                  value={province}
                                  onChange={e => setProvince(e.target.value)}
                                  className="w-full bg-white border border-gray-200 p-5 rounded-2xl outline-none focus:border-primary text-gray-900 text-xs tracking-widest uppercase transition-all"
                                  placeholder="e.g. Punjab, Sindh"
                                />
                             </div>
                             <div>
                                <label className="block text-[10px] text-luxury-400 uppercase tracking-widest mb-3 font-black">Postal Code (Optional)</label>
                                <input 
                                  value={postalCode}
                                  onChange={e => setPostalCode(e.target.value)}
                                  className="w-full bg-white border border-gray-200 p-5 rounded-2xl outline-none focus:border-primary text-gray-900 text-xs tracking-widest font-mono transition-all"
                                  placeholder="XXXXX"
                                />
                             </div>
                          </div>
                          <div className="mt-8 flex items-center gap-3">
                             <input 
                               type="checkbox" 
                               id="save-details" 
                               checked={saveDetails}
                               onChange={(e) => setSaveDetails(e.target.checked)}
                               className="w-5 h-5 rounded border-luxury-200 text-gold-500 focus:ring-gold-500"
                             />
                             <label htmlFor="save-details" className="text-[10px] font-black uppercase tracking-widest text-luxury-600 cursor-pointer">Save these details for next time</label>
                          </div>
                       </div>
                    </div>
                    <button 
                      onClick={() => {
                        if (customerName && address && city && phone && province) setStep('payment');
                        else alert("Please fill in all mandatory fields (Name, Phone, Address, City, Province).");
                      }}
                      className="w-full bg-primary text-white mt-8 py-4 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-black transition-all shadow-lg flex items-center justify-center gap-2"
                    >
                      Continue to Payment <ChevronRight className="w-4 h-4" />
                    </button>
                 </motion.div>
               )}

               {step === 'payment' && (
                 <motion.div 
                   key="payment"
                   initial={{ opacity: 0, x: -20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, x: 20 }}
                   className="space-y-10"
                 >
                    <div className="bg-white p-6 sm:p-10 rounded-[40px] border border-luxury-100 shadow-sm">
                       <h2 className="text-xl font-bold text-luxury-950 mb-10 flex items-center gap-4 uppercase tracking-widest">
                          <CreditCard className="text-gold-500" /> Payment Selection
                       </h2>
                       <div className="space-y-4">
                          {[
                            { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when you receive your order', logo: 'https://cdn-icons-png.flaticon.com/512/1554/1554401.png' },
                            { id: 'bank', label: 'Bank Transfer', desc: 'Direct bank transfer to Alcyra', logo: 'https://cdn-icons-png.flaticon.com/512/2830/2830284.png' },
                            { id: 'easypaisa', label: 'EasyPaisa', desc: 'Secure mobile payment', logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR0Nn9Lw9jY99Xm9G9qB_B9i8f5L-5l5l5l5l&s' }
                          ].map(pm => (
                            <button 
                              key={pm.id}
                              onClick={() => setPaymentMethod(pm.id)}
                              className={`w-full text-left p-6 border-2 rounded-2xl transition-all flex items-center justify-between group ${
                                paymentMethod === pm.id ? 'bg-[#FBFBFC] border-primary shadow-sm' : 'bg-white border-gray-100 hover:border-gray-300'
                              }`}
                            >
                               <div className="flex items-center gap-6">
                                  <div className="w-14 h-14 rounded-xl bg-white border border-gray-100 flex items-center justify-center shadow-sm">
                                     <img src={pm.logo} alt="" className="w-8 h-8 object-contain" />
                                  </div>
                                  <div>
                                     <p className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-1">{pm.label}</p>
                                     <p className="text-xs text-gray-500 font-medium">{pm.desc}</p>
                                  </div>
                               </div>
                               <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                                 paymentMethod === pm.id ? 'border-primary' : 'border-gray-300'
                               }`}>
                                  {paymentMethod === pm.id && <div className="w-3 h-3 bg-primary rounded-full" />}
                               </div>
                            </button>
                          ))}
                       </div>

                       {(paymentMethod === 'bank' || paymentMethod === 'easypaisa') && (
                         <motion.div 
                           initial={{ opacity: 0, height: 0 }}
                           animate={{ opacity: 1, height: 'auto' }}
                           className="mt-6 p-6 sm:p-8 bg-blue-50 border border-blue-100 rounded-2xl space-y-6"
                         >
                            <div className="flex justify-between items-start">
                               <h3 className="text-sm font-bold text-blue-900 uppercase tracking-widest">Payment Instructions</h3>
                               <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">Manual Pay</div>
                            </div>
                            
                            <div className="bg-white p-6 rounded-xl border border-blue-100 space-y-4">
                               <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                                  <span className="text-xs text-gray-500 font-medium uppercase tracking-widest">Account Title:</span>
                                  <span className="text-sm text-gray-900 font-bold uppercase">{PAYMENT_DETAILS.accountTitle}</span>
                               </div>
                               {paymentMethod === 'bank' && (
                                 <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                                    <span className="text-xs text-gray-500 font-medium uppercase tracking-widest">Bank Name:</span>
                                    <span className="text-sm text-gray-900 font-bold uppercase">{PAYMENT_DETAILS.bankName}</span>
                                 </div>
                               )}
                               {paymentMethod === 'easypaisa' && (
                                 <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                                    <span className="text-xs text-gray-500 font-medium uppercase tracking-widest">EasyPaisa #:</span>
                                    <span className="text-sm text-gray-900 font-mono font-bold">{PAYMENT_DETAILS.easypaisaNumber}</span>
                                 </div>
                               )}
                               {paymentMethod === 'bank' && (
                                 <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                                    <span className="text-xs text-gray-500 font-medium uppercase tracking-widest">IBAN:</span>
                                    <span className="text-xs text-gray-900 font-mono font-bold truncate ml-4">{PAYMENT_DETAILS.iban}</span>
                                 </div>
                               )}
                            </div>

                            <div className="pt-4 flex items-start gap-4">
                               <div className="bg-green-100 p-3 rounded-xl text-green-700 mt-1">
                                  <MessageCircle className="w-5 h-5" />
                               </div>
                               <div>
                                  <p className="text-xs font-bold text-green-900 uppercase tracking-widest">WhatsApp Verification</p>
                                  <p className="text-xs text-green-800 mt-1 leading-relaxed">
                                     After completing your purchase, please send the payment screenshot to our WhatsApp support at <span className="font-bold">{PAYMENT_DETAILS.whatsappNumber}</span>.
                                  </p>
                               </div>
                            </div>
                         </motion.div>
                       )}
                    </div>
                    <div className="flex gap-4 pt-6">
                       <button onClick={() => setStep('details')} className="w-1/3 bg-white text-gray-500 border border-gray-300 py-4 rounded-xl text-xs font-bold uppercase tracking-widest hover:text-gray-900 hover:border-gray-500 transition-all">Back</button>
                       <button 
                        onClick={() => {
                          setStep('confirm');
                        }} 
                        className="flex-1 bg-primary text-white py-4 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-black transition-all shadow-lg"
                       >
                         Review Order
                       </button>
                    </div>
                 </motion.div>
               )}

               {step === 'confirm' && (
                 <motion.div 
                   key="confirm"
                   initial={{ opacity: 0, x: -20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, x: 20 }}
                   className="space-y-10"
                 >
                    <div className="bg-white p-8 rounded-[40px] border border-luxury-50 shadow-sm">
                       <h2 className="text-xl font-bold text-luxury-950 mb-10 flex items-center gap-4 uppercase tracking-widest">
                          <ShieldCheck className="text-gold-500" /> Final Confirmation
                       </h2>
                       <div className="space-y-6">
                          <div className="bg-luxury-50 p-6 rounded-[30px] border border-luxury-100 flex items-start gap-6">
                             <div className="bg-gold-500/10 p-4 rounded-2xl">
                                <MapPin className="w-6 h-6 text-gold-500" />
                             </div>
                             <div>
                                <p className="text-[10px] text-luxury-400 font-bold uppercase tracking-widest mb-2">Delivery Address</p>
                                <p className="text-xs text-luxury-900 font-bold uppercase">{customerName}</p>
                                <p className="text-xs text-luxury-600 mt-1 uppercase">{address}, {city}, {province} {postalCode}</p>
                             </div>
                          </div>
                          <div className="bg-[#FBFBFC] text-gray-900 p-6 rounded-[30px] border border-gray-100 flex items-start gap-6 shadow-sm">
                             <div className="bg-primary p-4 rounded-2xl text-white">
                                <CreditCard className="w-6 h-6" />
                             </div>
                             <div className="flex-grow">
                                <p className="text-xs text-gray-500 font-black uppercase tracking-widest mb-2">Payment Method</p>
                                <div className="flex items-center justify-between">
                                   <p className="text-sm text-gray-900 font-bold uppercase tracking-tight">{paymentMethod.replace(/_/g, ' ')}</p>
                                   <div className="flex items-center gap-2">
                                      {paymentMethod === 'easypaisa' && <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR0Nn9Lw9jY99Xm9G9qB_B9i8f5L-5l5l5l5l&s" alt="EasyPaisa" className="h-6 rounded bg-white p-0.5" />}
                                      {paymentMethod === 'bank' && <div className="bg-blue-600 text-white px-2 py-0.5 rounded text-[8px] font-black tracking-widest">ALFALAH</div>}
                                      {paymentMethod === 'cod' && <div className="bg-green-600 text-white px-2 py-0.5 rounded text-[8px] font-black tracking-widest uppercase">COD</div>}
                                   </div>
                                </div>
                                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                                   <p className="text-xs text-gray-500 uppercase font-black">Total Payable</p>
                                   <p className="text-lg text-primary font-bold">Rs. {finalTotal.toLocaleString()}</p>
                                </div>
                             </div>
                          </div>
                       </div>
                    </div>
                    <div className="flex gap-4 pt-6">
                       <button onClick={() => setStep('payment')} className="w-1/3 bg-white text-gray-500 border border-gray-300 py-4 rounded-xl text-xs font-bold uppercase tracking-widest hover:text-gray-900 hover:border-gray-500 transition-all">Back</button>
                       <button 
                         onClick={handleCheckout} 
                         disabled={loading}
                         className="flex-1 bg-primary text-white py-4 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-black transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                       >
                         {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Complete Purchase'}
                       </button>
                    </div>
                 </motion.div>
               )}
             </AnimatePresence>
          </div>

          {/* Sidebar - Summary */}
          <div className="lg:col-span-4">
             <div className="sticky top-32 space-y-8">
                <div className="bg-white rounded-[40px] border border-luxury-100 overflow-hidden shadow-sm">
                   <div className="p-8 border-b border-luxury-100 bg-[#fafafa]">
                      <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-luxury-950">Order Summary</h3>
                   </div>
                   <div className="p-8 space-y-6 max-h-[400px] overflow-y-auto thin-scrollbar bg-white">
                      {items.map(item => (
                        <div key={item.productId} className="flex gap-4 group">
                           <div className="w-16 h-16 rounded-2xl bg-white border border-luxury-100 overflow-hidden flex-shrink-0">
                              <img src={item.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                           </div>
                           <div className="flex-grow pt-1">
                              <p className="text-[10px] font-bold text-luxury-900 uppercase tracking-tight line-clamp-1">{item.name}</p>
                              <p className="text-[9px] text-luxury-400 mt-1 uppercase tracking-widest italic">{item.quantity} Units @ Rs. {item.price.toLocaleString()}</p>
                           </div>
                           <div className="pt-1 text-right">
                              <p className="text-[10px] font-black text-black">Rs. {(item.price * item.quantity).toLocaleString()}</p>
                           </div>
                        </div>
                      ))}
                   </div>
                   
                   <div className="p-8 bg-[#fafafa] border-t border-luxury-100 space-y-4">
                      {/* Coupon Section */}
                      {!coupon ? (
                        <div className="pb-4 border-b border-luxury-100">
                          <label className="block text-[8px] font-black uppercase tracking-[0.3em] text-luxury-400 mb-2">Discount Code</label>
                          <div className="flex gap-2">
                             <input 
                               value={couponCode}
                               onChange={e => setCouponCode(e.target.value)}
                               className="flex-grow bg-white border border-luxury-200 px-4 py-3 rounded-xl text-[10px] tracking-[0.2em] outline-none focus:border-gold-500 transition-all uppercase font-bold"
                               placeholder="CODE"
                             />
                             <button 
                               onClick={handleApplyCoupon}
                               className="bg-black text-white px-6 py-3 rounded-xl text-[8px] font-black uppercase tracking-widest hover:bg-gold-500 hover:text-black transition-all shadow-sm"
                             >
                               Apply
                             </button>
                          </div>
                          {couponError && <p className="text-[8px] text-red-500 mt-2 font-bold uppercase tracking-widest">{couponError}</p>}
                        </div>
                      ) : (
                        <div className="pb-4 border-b border-luxury-100 flex items-center justify-between">
                           <div>
                              <p className="text-[8px] font-black uppercase tracking-widest text-[#ca2c2c] animate-pulse">Coupon Active</p>
                              <p className="text-[10px] font-black text-black uppercase">{coupon.code}</p>
                           </div>
                           <button onClick={() => applyCoupon(null)} className="text-[8px] font-black uppercase tracking-widest text-luxury-400 hover:text-red-500 transition-colors">Remove</button>
                        </div>
                      )}

                      <div className="space-y-4 pt-4 border-t border-gray-100">
                         <div className="flex justify-between text-sm text-gray-500 font-medium tracking-wide">
                            <span>Products Total</span>
                            <span className="text-gray-900 font-bold">Rs. {subtotal.toLocaleString()}</span>
                         </div>
                         {discount > 0 && (
                           <div className="flex justify-between text-sm text-red-500 font-bold tracking-wide">
                              <span>Discount Applied</span>
                              <span>- Rs. {discount.toLocaleString()}</span>
                           </div>
                         )}
                         <div className="flex justify-between text-sm text-gray-500 font-medium tracking-wide">
                            <span>Shipping {shipping === 0 ? '(Free)' : ''}</span>
                            <span className="text-gray-900 font-bold">{shipping === 0 ? 'FREE' : `Rs. ${shipping.toLocaleString()}`}</span>
                         </div>
                         
                         {remainingForFreeShipping > 0 && remainingForFreeShipping <= 10000 && (
                            <div className="bg-primary/5 border border-primary/20 p-3 rounded-xl mt-2 flex items-center gap-2">
                               <Package className="w-4 h-4 text-primary" />
                               <p className="text-[10px] uppercase font-bold text-primary tracking-widest leading-relaxed">
                                  Only Rs. {remainingForFreeShipping.toLocaleString()} more for FREE delivery
                               </p>
                            </div>
                         )}

                         {city && shipping > 0 && (
                            <div className="bg-blue-50 border border-blue-100 p-3 rounded-xl mt-2 flex items-start gap-2">
                               <Clock className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                               <p className="text-[10px] uppercase font-bold text-blue-800 tracking-widest leading-relaxed">
                                  Est. Delivery: {city.toLowerCase().includes('islamabad') || city.toLowerCase().includes('rawalpindi') ? '1-2 Days' : '2-4 Days'}
                               </p>
                            </div>
                         )}
                         {codFee > 0 && (
                           <div className="flex justify-between text-sm text-gray-500 font-medium tracking-wide">
                              <span>COD Fee</span>
                              <span className="text-gray-900 font-bold">Rs. {codFee.toLocaleString()}</span>
                         </div>
                         )}
                         <div className="pt-4 mt-2 border-t border-gray-100 flex justify-between items-center">
                            <span className="text-xs font-bold uppercase tracking-widest text-gray-500">Total Purchase</span>
                            <span className="text-2xl font-bold text-primary tracking-tight">Rs. {finalTotal.toLocaleString()}</span>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex items-center gap-4 mt-6">
                   <ShieldCheck className="w-8 h-8 text-blue-600 flex-shrink-0" />
                   <div>
                      <p className="text-xs text-blue-900 font-bold uppercase tracking-widest mb-1">Encrypted Transaction</p>
                      <p className="text-xs text-blue-700 font-medium leading-relaxed">All transaction data is protected by industry standard security protocols.</p>
                   </div>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}
