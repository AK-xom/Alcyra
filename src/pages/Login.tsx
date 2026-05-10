import React, { useState } from 'react';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendEmailVerification, 
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LogIn, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  Eye, 
  EyeOff, 
  Terminal,
  Zap,
  X,
  Globe
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || "/";
  const startAsSignUp = (location.state as any)?.isSignUp || false;

  const [isLogin, setIsLogin] = useState(!startAsSignUp);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const createUserDoc = async (user: any) => {
    const userDocRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);
    
    const adminEmails = ['akahmed080@gmail.com', 'sattiawais993@gmail.com', 'abzanhussain10@gmail.com'];
    const isActuallyAdmin = adminEmails.includes(user.email?.toLowerCase() || '');

    if (!userDoc.exists()) {
      await setDoc(userDocRef, {
        email: user.email,
        displayName: user.displayName || name,
        role: isActuallyAdmin ? 'admin' : 'user',
        createdAt: serverTimestamp(),
      });
    } else if (isActuallyAdmin && userDoc.data().role !== 'admin') {
      await setDoc(userDocRef, { role: 'admin' }, { merge: true });
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      await createUserDoc(result.user);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        if (!userCredential.user.emailVerified) {
          await sendEmailVerification(userCredential.user);
          await auth.signOut();
          throw new Error("Please verify your email before logging in. A new verification link has been sent. Please check your spam folder as well.");
        }
        await createUserDoc(userCredential.user);
        navigate(from, { replace: true });
      } else {
        if (password.length < 8) throw new Error("Password must be at least 8 characters.");
        if (password !== confirmPassword) throw new Error("Passwords do not match.");

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        await createUserDoc(userCredential.user);
        
        await sendEmailVerification(userCredential.user);
        await auth.signOut();
        
        setMessage("Account created! Please check your email (including spam folder) to verify your identity before logging in.");
        setIsLogin(true);
      }
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') {
        setError('Email already in use. If you previously joined with Google, please use the "Google Auth" button, or try logging in.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return setError("Please enter your email first.");
    setLoading(true);
    setError('');
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage("Vault recovery link sent! Check your secure inbox.");
      setShowForgot(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFC] flex items-center justify-center p-4 selection:bg-primary selection:text-white font-sans overflow-hidden relative">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-[0.03] select-none">
        <h1 className="text-[25rem] font-black text-[#15161D] whitespace-nowrap -translate-x-1/2">ALCYRA</h1>
      </div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[120px] animate-pulse"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[1000px] grid grid-cols-1 lg:grid-cols-2 rounded-sm overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.1)] border border-gray relative z-10"
      >
        {/* Left Side: Branding */}
        <div className="hidden lg:flex flex-col justify-between p-16 bg-[#15161D] relative overflow-hidden">
           <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
           <div className="relative z-10">
              <span className="text-primary text-[10px] font-black uppercase tracking-[0.5em] mb-6 block">Access Protocol v4.0</span>
              <h2 className="text-6xl font-black text-white uppercase tracking-tighter leading-none mb-4">Secure Vault Entry<span className="text-primary text-7xl">.</span></h2>
              <div className="w-16 h-1 bg-primary mt-8 mb-12"></div>
           </div>
           <div className="space-y-8 relative z-10 text-white/80">
              <div className="flex items-center gap-6"><ShieldCheck className="w-6 h-6 text-primary" /><span className="text-[11px] font-black uppercase tracking-widest">End-to-End Encryption</span></div>
              <div className="flex items-center gap-6"><Zap className="w-6 h-6 text-primary" /><span className="text-[11px] font-black uppercase tracking-widest">Instant Fulfillment</span></div>
              <div className="flex items-center gap-6"><Globe className="w-6 h-6 text-primary" /><span className="text-[11px] font-black uppercase tracking-widest">Global Logistics</span></div>
           </div>
           <div className="relative z-10 pt-12 border-t border-white/10 mt-12 text-white/40 text-[9px] uppercase font-bold tracking-[0.3em]">
              QuadCore Team Engineering
           </div>
        </div>

        {/* Right Side: Form */}
        <div className="bg-white p-8 sm:p-16 flex flex-col justify-center">
            <div className="mb-12 lg:hidden text-center">
               <h1 className="text-4xl font-black text-[#15161D] uppercase tracking-tighter">ALCYRA<span className="text-primary text-5xl">.</span></h1>
            </div>
            <div className="mb-12 text-center lg:text-left">
              <h3 className="text-3xl font-black text-[#15161D] uppercase tracking-tight mb-3">
                {showForgot ? 'Vault Recovery' : (isLogin ? 'Identity Sync' : 'Initialize Account')}
              </h3>
              <p className="text-[#8D99AE] text-sm font-bold uppercase tracking-widest text-[10px]">Enter command parameters to proceed</p>
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="mb-8 p-4 bg-red-50 border-l-4 border-red-500 rounded-sm flex items-center gap-4">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <span className="text-red-600 text-[11px] font-black uppercase tracking-tight">{error}</span>
                </motion.div>
              )}
              {message && (
                <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="mb-8 p-4 bg-green-50 border-l-4 border-green-500 rounded-sm flex items-center gap-4">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-green-600 text-[11px] font-black uppercase tracking-tight">{message}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {showForgot ? (
              <form onSubmit={handleForgotPassword} className="space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] uppercase font-black tracking-widest text-[#8D99AE] ml-1">Archive Email</label>
                  <div className="relative">
                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8D99AE]" />
                    <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-[#f8f9fa] border border-gray rounded-full pl-16 pr-6 py-5 text-sm font-black text-[#15161D] focus:border-primary outline-none transition-all" placeholder="archive@alcyra.tech" />
                  </div>
                </div>
                <button disabled={loading} className="w-full bg-primary text-white py-6 rounded-full text-xs font-black uppercase tracking-[0.4em] hover:bg-[#15161D] transition-all shadow-lg">Send Recovery Stream</button>
                <button type="button" onClick={() => setShowForgot(false)} className="w-full text-center text-[#8D99AE] text-[10px] font-black uppercase tracking-[0.3em] hover:text-primary transition-colors">Return to Terminal</button>
              </form>
            ) : (
              <form onSubmit={handleEmailAuth} className="space-y-6">
                {!isLogin && (
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-[#8D99AE] ml-1">Legal Name</label>
                    <div className="relative">
                      <User className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8D99AE]" />
                      <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-[#f8f9fa] border border-gray rounded-full pl-16 pr-6 py-5 text-sm font-black text-[#15161D] focus:border-primary outline-none transition-all" placeholder="John Doe" />
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-[#8D99AE] ml-1">Identity Endpoint</label>
                  <div className="relative">
                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8D99AE]" />
                    <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-[#f8f9fa] border border-gray rounded-full pl-16 pr-6 py-5 text-sm font-black text-[#15161D] focus:border-primary outline-none transition-all" placeholder="identity@alcyra.tech" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[10px] uppercase font-black tracking-widest text-[#8D99AE]">Access Code</label>
                    {isLogin && <button type="button" onClick={() => setShowForgot(true)} className="text-[9px] text-primary uppercase font-black tracking-widest">Forgotten?</button>}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8D99AE]" />
                    <input required type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-[#f8f9fa] border border-gray rounded-full pl-16 pr-14 py-5 text-sm font-black text-[#15161D] focus:border-primary outline-none transition-all" placeholder="••••••••" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-6 top-1/2 -translate-y-1/2 text-[#8D99AE] hover:text-primary">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                {!isLogin && (
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-[#8D99AE] ml-1">Verify Access Code</label>
                    <div className="relative">
                      <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8D99AE]" />
                      <input required type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full bg-[#f8f9fa] border border-gray rounded-full pl-16 pr-6 py-5 text-sm font-black text-[#15161D] focus:border-primary outline-none transition-all" placeholder="••••••••" />
                    </div>
                  </div>
                )}
                <button disabled={loading} className="w-full bg-[#15161D] text-white py-6 rounded-full text-xs font-black uppercase tracking-[0.4em] hover:bg-primary transition-all shadow-xl active:scale-95">
                  {loading ? 'Authorizing...' : isLogin ? 'Secure Entry' : 'Open Vault Profile'}
                </button>
                <div className="relative my-10">
                   <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray"></div></div>
                   <div className="relative flex justify-center text-[8px] font-black uppercase tracking-[0.4em]"><span className="bg-white px-6 text-[#8D99AE]">Third-Party Auth</span></div>
                </div>
                <button type="button" onClick={handleGoogleLogin} className="w-full border border-gray bg-white py-5 rounded-full text-[#15161D] text-[10px] font-black uppercase tracking-widest hover:border-primary flex items-center justify-center gap-4 shadow-sm hover:shadow-md transition-all">
                  <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4" /> Continue with Google
                </button>
                <div className="text-center mt-8"><button type="button" onClick={() => setIsLogin(!isLogin)} className="text-[10px] text-[#8D99AE] font-black uppercase tracking-[0.3em] hover:text-primary">{isLogin ? "Need Access? Initialize Account" : "Authenticated already? Login"}</button></div>
              </form>
            )}
        </div>
      </motion.div>
    </div>
  );
}
