
import React, { useState } from 'react';
import { AuthService } from '../services/authService';
import { User } from '../types';

interface AuthProps {
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onClose, onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [showVerificationPending, setShowVerificationPending] = useState(false);
  const [resendStatus, setResendStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const user = await AuthService.login(formData.email, formData.password);
        setIsRedirecting(true);
        setTimeout(() => onAuthSuccess(user), 1500);
      } else {
        const result = await AuthService.signup(formData.fullName, formData.email, formData.phone, formData.password);
        
        if (result.needsVerification) {
           setShowVerificationPending(true);
           setLoading(false);
        } else if (result.user) {
           setIsRedirecting(true);
           setTimeout(() => onAuthSuccess(result.user!), 1500);
        }
      }
    } catch (err: any) {
      if (err.message === 'VERIFICATION_REQUIRED') {
        setShowVerificationPending(true);
      } else {
        setError(err.message || 'Authentication failed. Please check credentials.');
      }
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResendStatus('sending');
    try {
      await AuthService.resendVerification(formData.email);
      setResendStatus('sent');
      setTimeout(() => setResendStatus('idle'), 3000);
    } catch (err) {
      setError('Resend failed. Email might be invalid.');
      setResendStatus('idle');
    }
  };

  if (showVerificationPending) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-teal-950 p-4 animate-in fade-in duration-500">
        <div className="bg-white w-full max-w-md rounded-[48px] p-10 md:p-14 text-center shadow-2xl animate-in zoom-in-95">
          <div className="w-24 h-24 bg-teal-50 text-teal-600 rounded-[32px] flex items-center justify-center mx-auto mb-10 shadow-inner border border-teal-100">
            <i className="fas fa-envelope-open-text text-4xl animate-bounce"></i>
          </div>
          <h2 className="text-3xl font-black text-teal-950 mb-4 tracking-tighter uppercase">Activate Account</h2>
          <p className="text-teal-900/40 font-bold text-sm leading-relaxed mb-10">
            We sent a verification link to <br/>
            <span className="text-teal-600 font-black">{formData.email}</span>. <br/>
            Click it in your inbox to login directly.
          </p>
          
          <div className="space-y-4">
            <div className="bg-teal-50 p-6 rounded-3xl text-left border border-teal-100">
              <p className="text-[10px] font-black text-teal-400 uppercase tracking-widest mb-2">Next Steps</p>
              <ul className="text-xs font-bold text-teal-900 space-y-2">
                <li className="flex items-center space-x-2"><i className="fas fa-check text-green-500"></i> <span>Open your email app</span></li>
                <li className="flex items-center space-x-2"><i className="fas fa-check text-green-500"></i> <span>Click "Confirm Email"</span></li>
                <li className="flex items-center space-x-2"><i className="fas fa-check text-green-500"></i> <span>App will log you in automatically</span></li>
              </ul>
            </div>

            <button 
              onClick={handleResend}
              disabled={resendStatus !== 'idle'}
              className="w-full bg-teal-950 text-white py-5 rounded-3xl font-black text-[10px] uppercase tracking-widest hover:bg-teal-600 transition-all shadow-xl disabled:opacity-50"
            >
              {resendStatus === 'sending' ? 'Sending...' : resendStatus === 'sent' ? 'Link Resent' : 'Resend Email'}
            </button>
            <button 
              onClick={() => { setShowVerificationPending(false); setIsLogin(true); }}
              className="w-full py-4 text-teal-400 font-black text-[10px] uppercase tracking-widest hover:text-teal-950 transition-all"
            >
              Back to Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isRedirecting) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-teal-950 animate-in fade-in duration-500">
        <div className="text-center px-6">
          <div className="w-24 h-24 bg-teal-500 rounded-[32px] flex items-center justify-center mx-auto mb-10 shadow-2xl animate-bounce">
            <i className="fas fa-lock text-white text-4xl"></i>
          </div>
          <h2 className="text-3xl font-black text-white mb-4 tracking-tight uppercase">Direct Login</h2>
          <p className="text-teal-300/60 font-medium tracking-widest text-[10px] uppercase">Securing Clinical Portal Session</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-teal-950/80 backdrop-blur-md p-4 animate-in fade-in duration-300 overflow-y-auto">
      <div className="bg-white w-full max-w-md rounded-[48px] shadow-2xl overflow-hidden relative border border-teal-50 animate-in zoom-in-95 duration-300 my-8">
        <button 
          onClick={onClose}
          className="absolute top-8 right-8 text-teal-200 hover:text-teal-600 transition-colors z-10 w-12 h-12 bg-teal-50 rounded-full flex items-center justify-center"
        >
          <i className="fas fa-times text-lg"></i>
        </button>

        <div className="p-10 md:p-12 pb-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-teal-950 rounded-[22px] flex items-center justify-center shadow-xl mx-auto mb-6">
              <i className="fas fa-user-lock text-white text-2xl"></i>
            </div>
            <h2 className="text-3xl font-black text-teal-950 mb-2 tracking-tighter uppercase leading-none">
              {isLogin ? 'Member Login' : 'Create Account'}
            </h2>
            <p className="text-teal-400 font-bold text-[10px] uppercase tracking-widest">
              Direct Access to Clinical Dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-[11px] font-bold border border-red-100 animate-in shake duration-300 mb-2">
                <i className="fas fa-circle-exclamation mr-2"></i>
                {error}
              </div>
            )}

            {!isLogin && (
              <input 
                type="text" required placeholder="Full Name"
                className="w-full bg-teal-50/50 border-none rounded-2xl px-6 py-4.5 focus:ring-2 focus:ring-teal-500 transition-all font-bold text-teal-950 text-sm"
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
              />
            )}

            <input 
              type="email" required placeholder="Email Address"
              className="w-full bg-teal-50/50 border-none rounded-2xl px-6 py-4.5 focus:ring-2 focus:ring-teal-500 transition-all font-bold text-teal-950 text-sm"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />

            {!isLogin && (
              <input 
                type="tel" required placeholder="Phone Number"
                className="w-full bg-teal-50/50 border-none rounded-2xl px-6 py-4.5 focus:ring-2 focus:ring-teal-500 transition-all font-bold text-teal-950 text-sm"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            )}

            <input 
              type="password" required placeholder="Password"
              className="w-full bg-teal-50/50 border-none rounded-2xl px-6 py-4.5 focus:ring-2 focus:ring-teal-500 transition-all font-bold text-teal-950 text-sm"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />

            <button 
              type="submit" disabled={loading}
              className="w-full bg-teal-950 text-white py-5 rounded-[22px] font-black text-[11px] uppercase tracking-[0.3em] shadow-xl hover:bg-teal-600 transition-all disabled:opacity-50 mt-4 flex items-center justify-center space-x-4"
            >
              {loading ? (
                <>
                  <i className="fas fa-circle-notch fa-spin"></i>
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <i className={`fas ${isLogin ? 'fa-sign-in-alt' : 'fa-user-plus'}`}></i>
                  <span>{isLogin ? 'Sign In Directly' : 'Join Clinical Portal'}</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div className="bg-teal-50/30 border-t border-teal-50 py-8 px-10 text-center">
          <p className="text-teal-900/40 text-[10px] font-black uppercase tracking-widest mb-3">
            {isLogin ? "New to Mahaveer Medical?" : "Already a clinical member?"}
          </p>
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="w-full py-4 rounded-2xl bg-white border border-teal-100 text-teal-950 hover:bg-teal-950 hover:text-white transition-all text-sm font-black uppercase tracking-widest shadow-sm flex items-center justify-center space-x-3 group"
          >
            <span>{isLogin ? "Create New Account" : "Login to Your Portal"}</span>
            <i className={`fas ${isLogin ? 'fa-arrow-right' : 'fa-lock'} text-xs opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all`}></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
