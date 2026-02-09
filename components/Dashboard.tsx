
import React, { useEffect, useState } from 'react';
import { AuthService } from '../services/authService';
import { User, Order, Prescription, CartItem } from '../types';
import { SITE_CONFIG } from '../config/siteConfig';

interface DashboardProps {
  user: User;
  onClose: () => void;
  initialTab?: 'overview' | 'orders' | 'rx' | 'profile' | 'cart';
}

const Dashboard: React.FC<DashboardProps> = ({ user: initialUser, onClose, initialTab = 'overview' }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'rx' | 'profile' | 'cart'>(initialTab);
  const [currentUser, setCurrentUser] = useState<User>(initialUser);
  const [orders, setOrders] = useState<Order[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success'>('idle');
  const [accountMeta, setAccountMeta] = useState<{createdAt?: string, lastSignIn?: string}>({});

  const [editData, setEditData] = useState({
    fullName: initialUser.fullName,
    phone: initialUser.phone
  });

  useEffect(() => {
    const loadUserData = async () => {
      setCart(AuthService.getCart(currentUser.id));
      // Fix: getAccountMetadata expects 0 arguments. Corrected to resolve "Expected 0 arguments, but got 1" error.
      const meta = await AuthService.getAccountMetadata();
      setAccountMeta(meta);

      if (activeTab === 'orders' || activeTab === 'overview') {
        const fetchedOrders = await AuthService.getOrders(currentUser.id);
        setOrders(fetchedOrders);
      }
      if (activeTab === 'rx') {
        const fetchedRx = await AuthService.getPrescriptions(currentUser.id);
        setPrescriptions(fetchedRx);
      }
    };
    loadUserData();
  }, [currentUser.id, activeTab]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus('saving');
    try {
      // Fix: AuthService now properly defines the updateProfile method.
      const updatedUser = await AuthService.updateProfile(currentUser.id, editData);
      setCurrentUser(updatedUser);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err) {
      alert('Update failed.');
      setSaveStatus('idle');
    }
  };

  const handleLogout = async () => {
    await AuthService.logout();
    window.location.reload();
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0 || isProcessing) return;
    setIsProcessing(true);
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemNames = cart.map(item => `${item.name} (x${item.quantity})`);
    
    try {
      const orderId = await AuthService.addOrder(currentUser.id, itemNames, total);
      await fetch('https://formspree.io/f/xnjbnvlj', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submission_type: 'Order Confirmed',
          orderId,
          customerName: currentUser.fullName,
          total: `₹${total}`,
          items: itemNames.join(', ')
        })
      });
      AuthService.clearCart(currentUser.id);
      window.open(`${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(`Order Confirmation: ${orderId}\nTotal: ₹${total}`)}`, '_blank');
      setActiveTab('orders');
    } catch (error) {
      alert('Order sync failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-teal-50/50 flex flex-col animate-in fade-in duration-500 overflow-hidden font-sans">
      <header className="bg-white border-b border-teal-50 px-8 py-5 flex justify-between items-center shadow-sm z-10 shrink-0">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-teal-950 rounded-2xl flex items-center justify-center shadow-2xl">
            <i className="fas fa-user-shield text-white text-xl"></i>
          </div>
          <div>
            <h1 className="text-2xl font-black text-teal-950 tracking-tighter leading-none mb-1">Patient Portal</h1>
            <p className="text-[10px] text-teal-500 font-black uppercase tracking-[0.2em]">Verified Login: {currentUser.email}</p>
          </div>
        </div>
        <button onClick={onClose} className="w-12 h-12 rounded-full bg-teal-50/50 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-all text-teal-300">
          <i className="fas fa-times text-lg"></i>
        </button>
      </header>

      <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
        <aside className="w-full md:w-80 bg-white border-r border-teal-50 p-8 flex flex-col space-y-3 shrink-0 overflow-y-auto">
          {[
            { id: 'overview', icon: 'fa-grid-2', label: 'Member Hub' },
            { id: 'cart', icon: 'fa-laptop-medical', label: 'Medicine Dashboard' },
            { id: 'rx', icon: 'fa-vault', label: 'Clinical Vault' },
            { id: 'orders', icon: 'fa-receipt', label: 'Billing History' },
            { id: 'profile', icon: 'fa-user-gear', label: 'Your Profile' }
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full text-left p-6 rounded-[32px] transition-all flex items-center space-x-5 group ${
                activeTab === tab.id ? 'bg-teal-950 text-white shadow-2xl' : 'text-teal-400 hover:bg-teal-50/80'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                activeTab === tab.id ? 'bg-teal-600 text-white' : 'bg-teal-50 text-teal-200 group-hover:bg-white'
              }`}>
                <i className={`fas ${tab.icon} text-lg`}></i>
              </div>
              <p className="font-black text-xs uppercase tracking-tight leading-none">{tab.label}</p>
            </button>
          ))}
          
          <div className="mt-auto pt-8 border-t border-teal-50">
            <button onClick={handleLogout} className="w-full p-6 rounded-[32px] bg-red-50 text-red-500 font-black text-xs uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all flex items-center justify-center space-x-4">
              <i className="fas fa-sign-out-alt"></i>
              <span>Sign Out Account</span>
            </button>
          </div>
        </aside>

        <main className="flex-grow overflow-y-auto bg-teal-50/10 p-8 md:p-16 scrollbar-hide">
          <div className="max-w-6xl mx-auto pb-32">
            {activeTab === 'overview' && (
              <div className="space-y-12 animate-in fade-in duration-700">
                <div className="bg-teal-950 rounded-[56px] p-12 md:p-20 text-white relative overflow-hidden shadow-2xl border border-teal-900">
                  <div className="relative z-10">
                    <span className="text-teal-400 font-black text-[10px] uppercase tracking-[0.4em] mb-6 block">Member Since {accountMeta.createdAt ? new Date(accountMeta.createdAt).getFullYear() : '2024'}</span>
                    <h2 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter leading-none">Namaste, <br/><span className="text-teal-400">{currentUser.fullName.split(' ')[0]}</span></h2>
                    <p className="text-teal-100/40 font-medium text-lg max-w-md">Your clinical account is active and synced with our central database.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white rounded-[48px] p-10 border border-teal-50 shadow-sm">
                    <h3 className="text-xl font-black text-teal-950 mb-6 flex items-center space-x-4">
                      <i className="fas fa-clock-rotate-left text-teal-500"></i>
                      <span>Recent Activity</span>
                    </h3>
                    <div className="space-y-6">
                      {orders.length > 0 ? orders.slice(0, 3).map(o => (
                        <div key={o.id} className="flex items-center justify-between border-b border-teal-50 pb-4 last:border-0">
                          <div>
                            <p className="text-xs font-black text-teal-950">Ordered {o.items[0]}</p>
                            <p className="text-[10px] text-teal-300 font-bold uppercase">{o.date}</p>
                          </div>
                          <span className="text-[10px] font-black text-teal-500 bg-teal-50 px-3 py-1 rounded-full uppercase">₹{o.total}</span>
                        </div>
                      )) : <p className="text-teal-300 italic text-sm">No recent activity found.</p>}
                    </div>
                  </div>

                  <div className="bg-white rounded-[48px] p-10 border border-teal-50 shadow-sm border-l-8 border-l-teal-600">
                    <h3 className="text-xl font-black text-teal-950 mb-4">Security Status</h3>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-4 text-sm font-bold text-teal-600">
                        <i className="fas fa-check-circle"></i>
                        <span>Supabase RLS Active</span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm font-bold text-teal-600">
                        <i className="fas fa-check-circle"></i>
                        <span>Encrypted Session Management</span>
                      </div>
                      <p className="text-[10px] text-teal-300 leading-relaxed font-bold uppercase tracking-widest mt-4">Your passwords and personal health records are strictly private and accessible only via your verified login.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'profile' && (
              <div className="space-y-12 animate-in fade-in duration-700">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div>
                    <span className="text-teal-500 font-black text-[10px] uppercase tracking-[0.3em] mb-4 block">Personal Identity</span>
                    <h2 className="text-5xl font-black text-teal-950 tracking-tighter">Your Clinical Profile</h2>
                  </div>
                  <div className="bg-white px-6 py-3 rounded-2xl border border-teal-50 shadow-sm">
                    <p className="text-[9px] font-black text-teal-300 uppercase tracking-widest leading-none mb-1">Account ID</p>
                    <p className="text-xs font-bold text-teal-950 font-mono tracking-tight">{currentUser.id}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-white rounded-[48px] p-10 md:p-14 border border-teal-50 shadow-sm">
                    <form onSubmit={handleUpdateProfile} className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="flex flex-col">
                          <label className="text-[10px] font-black text-teal-300 uppercase tracking-widest mb-2">Full Legal Name</label>
                          <input type="text" value={editData.fullName} onChange={e => setEditData({...editData, fullName: e.target.value})} className="bg-teal-50/50 border-none rounded-2xl px-6 py-4 text-lg font-bold text-teal-950 focus:ring-2 focus:ring-teal-500 transition-all" />
                        </div>
                        <div className="flex flex-col">
                          <label className="text-[10px] font-black text-teal-300 uppercase tracking-widest mb-2">Phone Number</label>
                          <input type="tel" value={editData.phone} onChange={e => setEditData({...editData, phone: e.target.value})} className="bg-teal-50/50 border-none rounded-2xl px-6 py-4 text-lg font-bold text-teal-950 focus:ring-2 focus:ring-teal-500 transition-all" />
                        </div>
                      </div>
                      <div className="flex flex-col">
                        <label className="text-[10px] font-black text-teal-300 uppercase tracking-widest mb-2">Verified Email (Linked to Account)</label>
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-lg font-bold text-slate-400 flex items-center justify-between">
                          <span>{currentUser.email}</span>
                          <i className="fas fa-lock text-xs opacity-50"></i>
                        </div>
                        <p className="text-[9px] text-teal-300 font-bold mt-3 uppercase tracking-widest italic">Email cannot be changed manually for security reasons.</p>
                      </div>
                      <button type="submit" disabled={saveStatus === 'saving'} className={`w-full py-5 rounded-3xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl ${saveStatus === 'success' ? 'bg-green-600 text-white' : 'bg-teal-950 text-white hover:bg-teal-600'}`}>
                        {saveStatus === 'saving' ? 'Processing...' : saveStatus === 'success' ? 'Changes Saved Successfully' : 'Update Clinical Record'}
                      </button>
                    </form>
                  </div>

                  <div className="bg-teal-950 text-white rounded-[48px] p-10 flex flex-col justify-between shadow-2xl">
                    <div>
                      <h3 className="text-xl font-black mb-8 border-b border-white/10 pb-4">Login Metadata</h3>
                      <div className="space-y-6">
                        <div>
                          <p className="text-[10px] font-black text-teal-400 uppercase tracking-widest mb-1">Last Sign-In</p>
                          <p className="text-sm font-bold">{accountMeta.lastSignIn ? new Date(accountMeta.lastSignIn).toLocaleString() : 'Recent'}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-teal-400 uppercase tracking-widest mb-1">Created At</p>
                          <p className="text-sm font-bold">{accountMeta.createdAt ? new Date(accountMeta.createdAt).toLocaleDateString() : '2024'}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-teal-400 uppercase tracking-widest mb-1">Provider</p>
                          <p className="text-sm font-bold flex items-center space-x-2">
                            <i className="fas fa-shield-halved text-xs"></i>
                            <span>Supabase Secure Auth</span>
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white/5 p-6 rounded-3xl mt-12">
                      <p className="text-[9px] font-black text-teal-400 uppercase tracking-widest leading-relaxed">Your data is stored in a decentralized clinical database with end-to-end encryption.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'cart' && (
              <div className="space-y-8 animate-in fade-in duration-700">
                <h2 className="text-5xl font-black text-teal-950 tracking-tighter mb-12">Medicine Dashboard</h2>
                {cart.length > 0 ? (
                  <div className="bg-white rounded-[48px] p-10 border border-teal-50 shadow-sm">
                    {cart.map(item => (
                      <div key={item.medicineId} className="flex justify-between items-center p-8 rounded-[32px] bg-teal-50/20 border border-teal-50 mb-4">
                        <h3 className="text-xl font-black text-teal-950">{item.name}</h3>
                        <p className="text-lg font-black text-teal-600">₹{item.price * item.quantity}</p>
                      </div>
                    ))}
                    <div className="mt-12 pt-12 border-t border-teal-50 flex justify-between items-center">
                      <p className="text-4xl font-black text-teal-950">Total: ₹{cart.reduce((s, i) => s + (i.price * i.quantity), 0)}</p>
                      <button onClick={handlePlaceOrder} className="bg-teal-950 text-white px-12 py-6 rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-teal-600 shadow-xl">Order on WhatsApp</button>
                    </div>
                  </div>
                ) : <p className="text-center py-20 text-teal-400 italic">Medicine kit is currently empty.</p>}
              </div>
            )}
            
            {(activeTab === 'orders' || activeTab === 'rx') && (
              <div className="space-y-8 animate-in fade-in duration-700">
                <h2 className="text-5xl font-black text-teal-950 tracking-tighter mb-12">{activeTab === 'orders' ? 'Billing History' : 'Clinical Vault'}</h2>
                {(activeTab === 'orders' ? orders : prescriptions).length > 0 ? (
                  (activeTab === 'orders' ? orders : prescriptions).map((item: any) => (
                    <div key={item.id} className="bg-white p-10 rounded-[40px] shadow-sm border border-teal-50 mb-4">
                      <p className="text-[10px] font-black text-teal-300 uppercase">{item.id || 'RX-RECORD'} • {item.date}</p>
                      <h3 className="text-xl font-black text-teal-950">{activeTab === 'orders' ? item.items.join(', ') : item.analysis}</h3>
                    </div>
                  ))
                ) : <p className="text-center py-20 text-teal-400 italic">No records found in database.</p>}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
