
import React, { useEffect, useState, useMemo } from 'react';
import { AuthService } from '../services/authService';
import { User, Order, Prescription, CartItem, Medicine } from '../types';
import { SITE_CONFIG } from '../config/siteConfig';

interface DashboardProps {
  user: User;
  onClose: () => void;
  initialTab?: 'overview' | 'orders' | 'rx' | 'profile' | 'cart' | 'store';
}

const Dashboard: React.FC<DashboardProps> = ({ user: initialUser, onClose, initialTab = 'overview' }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'rx' | 'profile' | 'cart' | 'store'>(initialTab);
  const [currentUser, setCurrentUser] = useState<User>(initialUser);
  const [orders, setOrders] = useState<Order[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success'>('idle');
  const [accountMeta, setAccountMeta] = useState<{createdAt?: string, lastSignIn?: string}>({});
  
  // Store Tab State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const [editData, setEditData] = useState({
    fullName: initialUser.fullName,
    phone: initialUser.phone
  });

  useEffect(() => {
    const loadUserData = async () => {
      setCart(AuthService.getCart(currentUser.id));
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

  const handleAddToCart = (medicine: Medicine) => {
    AuthService.addToCart(currentUser.id, {
      medicineId: medicine.id,
      name: medicine.name,
      price: medicine.price,
      quantity: 1
    });
    setCart(AuthService.getCart(currentUser.id));
    setJustAddedId(medicine.id);
    setTimeout(() => setJustAddedId(null), 2000);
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
      setCart([]);
      setActiveTab('orders');
    } catch (error) {
      alert('Order sync failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const categories = useMemo(() => {
    return Array.from(new Set(SITE_CONFIG.medicines.map(m => m.category)));
  }, []);

  const filteredMedicines = useMemo(() => {
    return SITE_CONFIG.medicines.filter(m => {
      const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           m.composition.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory ? m.category === selectedCategory : true;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  return (
    <div className="fixed inset-0 z-[100] bg-teal-50/50 flex flex-col animate-in fade-in duration-500 overflow-hidden font-sans">
      <header className="bg-white border-b border-teal-50 px-8 py-5 flex justify-between items-center shadow-sm z-10 shrink-0">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-teal-950 rounded-2xl flex items-center justify-center shadow-2xl">
            <i className="fas fa-user-shield text-white text-xl"></i>
          </div>
          <div>
            <h1 className="text-2xl font-black text-teal-950 tracking-tighter leading-none mb-1">Patient Portal</h1>
            <p className="text-[10px] text-teal-500 font-black uppercase tracking-[0.2em]">Verified Session: {currentUser.fullName}</p>
          </div>
        </div>
        <button onClick={onClose} className="w-12 h-12 rounded-full bg-teal-50/50 flex items-center justify-center hover:bg-teal-950 hover:text-white transition-all text-teal-300">
          <i className="fas fa-home text-lg"></i>
        </button>
      </header>

      <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
        <aside className="w-full md:w-80 bg-white border-r border-teal-50 p-8 flex flex-col space-y-3 shrink-0 overflow-y-auto">
          {/* Back to Home Button at Top */}
          <button 
            onClick={onClose}
            className="w-full text-left p-6 rounded-[32px] transition-all flex items-center space-x-5 group border-2 border-dashed border-teal-100 mb-6 hover:border-teal-500 hover:bg-teal-50/50"
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-teal-50 text-teal-600 transition-all group-hover:bg-teal-950 group-hover:text-white">
              <i className="fas fa-arrow-left text-lg"></i>
            </div>
            <div>
              <p className="font-black text-xs uppercase tracking-tight leading-none text-teal-950">Exit Portal</p>
              <p className="text-[9px] text-teal-400 font-bold uppercase mt-1">Back to Website</p>
            </div>
          </button>

          {[
            { id: 'overview', icon: 'fa-grid-2', label: 'Dashboard' },
            { id: 'store', icon: 'fa-prescription-bottle-medical', label: 'Order Medicines' },
            { id: 'cart', icon: 'fa-laptop-medical', label: 'Medicine Kit' },
            { id: 'rx', icon: 'fa-vault', label: 'Clinical Vault' },
            { id: 'orders', icon: 'fa-receipt', label: 'History' },
            { id: 'profile', icon: 'fa-user-gear', label: 'Profile' }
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
              {tab.id === 'cart' && cart.length > 0 && (
                <span className="ml-auto bg-teal-500 text-white text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </button>
          ))}
          
          <div className="mt-auto pt-8 border-t border-teal-50">
            <button onClick={handleLogout} className="w-full p-6 rounded-[32px] bg-red-50 text-red-500 font-black text-xs uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all flex items-center justify-center space-x-4">
              <i className="fas fa-sign-out-alt"></i>
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        <main className="flex-grow overflow-y-auto bg-teal-50/10 p-8 md:p-16 scrollbar-hide">
          <div className="max-w-6xl mx-auto pb-32">
            
            {activeTab === 'store' && (
              <div className="space-y-12 animate-in fade-in duration-700">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div>
                    <span className="text-teal-500 font-black text-[10px] uppercase tracking-[0.3em] mb-4 block">Pharmacy Inventory</span>
                    <h2 className="text-5xl font-black text-teal-950 tracking-tighter">Clinical Store</h2>
                  </div>
                  <div className="flex-grow max-w-md">
                    <div className="relative">
                      <i className="fas fa-search absolute left-6 top-1/2 -translate-y-1/2 text-teal-200"></i>
                      <input 
                        type="text" 
                        placeholder="Search medicines..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white border border-teal-50 rounded-2xl py-4 pl-14 pr-6 text-sm font-bold text-teal-950 focus:ring-2 focus:ring-teal-500 shadow-sm transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 overflow-x-auto pb-4 scrollbar-hide">
                  <button 
                    onClick={() => setSelectedCategory(null)}
                    className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${
                      selectedCategory === null ? 'bg-teal-950 text-white' : 'bg-white text-teal-400 border border-teal-50'
                    }`}
                  >
                    All Medicines
                  </button>
                  {categories.map(cat => (
                    <button 
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${
                        selectedCategory === cat ? 'bg-teal-600 text-white' : 'bg-white text-teal-400 border border-teal-50'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredMedicines.map(med => (
                    <div key={med.id} className="bg-white rounded-[40px] p-8 border border-teal-50 shadow-sm flex flex-col group">
                      <div className="h-40 bg-teal-50 rounded-3xl overflow-hidden mb-6">
                        <img src={med.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={med.name} />
                      </div>
                      <h3 className="text-xl font-black text-teal-950 mb-1">{med.name}</h3>
                      <p className="text-[10px] text-teal-400 font-bold uppercase tracking-widest mb-6">{med.category}</p>
                      <p className="text-xs text-teal-900/50 font-medium mb-8 flex-grow">{med.uses}</p>
                      
                      <div className="flex items-center justify-between pt-6 border-t border-teal-50">
                        <p className="text-2xl font-black text-teal-950">₹{med.price}</p>
                        <button 
                          onClick={() => handleAddToCart(med)}
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all active:scale-90 ${
                            justAddedId === med.id ? 'bg-green-500 text-white' : 'bg-teal-950 text-white hover:bg-teal-600'
                          }`}
                        >
                          <i className={`fas ${justAddedId === med.id ? 'fa-check' : 'fa-plus'}`}></i>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'overview' && (
              <div className="space-y-12 animate-in fade-in duration-700">
                <div className="bg-teal-950 rounded-[56px] p-12 md:p-20 text-white relative overflow-hidden shadow-2xl border border-teal-900">
                  <div className="relative z-10">
                    <span className="text-teal-400 font-black text-[10px] uppercase tracking-[0.4em] mb-6 block">Member Since {accountMeta.createdAt ? new Date(accountMeta.createdAt).getFullYear() : '2024'}</span>
                    <h2 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter leading-none">Namaste, <br/><span className="text-teal-400">{currentUser.fullName.split(' ')[0]}</span></h2>
                    <p className="text-teal-100/40 font-medium text-lg max-w-md">Browse our clinical store or view your medical vault.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white rounded-[48px] p-10 border border-teal-50 shadow-sm flex flex-col">
                    <h3 className="text-xl font-black text-teal-950 mb-6 flex items-center space-x-4">
                      <i className="fas fa-clock-rotate-left text-teal-500"></i>
                      <span>Recent Activity</span>
                    </h3>
                    <div className="space-y-6 flex-grow">
                      {orders.length > 0 ? orders.slice(0, 3).map(o => (
                        <div key={o.id} className="flex items-center justify-between border-b border-teal-50 pb-4 last:border-0">
                          <div>
                            <p className="text-xs font-black text-teal-950">Order {o.id}</p>
                            <p className="text-[10px] text-teal-300 font-bold uppercase">{o.date}</p>
                          </div>
                          <span className="text-[10px] font-black text-teal-500 bg-teal-50 px-3 py-1 rounded-full uppercase">₹{o.total}</span>
                        </div>
                      )) : <p className="text-teal-300 italic text-sm">No recent orders.</p>}
                    </div>
                    <button onClick={() => setActiveTab('store')} className="mt-8 w-full bg-teal-50 text-teal-600 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-teal-600 hover:text-white transition-all">
                      Browse Full Catalog
                    </button>
                  </div>

                  <div className="bg-white rounded-[48px] p-10 border border-teal-50 shadow-sm border-l-8 border-l-teal-600">
                    <h3 className="text-xl font-black text-teal-950 mb-4">Clinical Support</h3>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-4 text-sm font-bold text-teal-600">
                        <i className="fas fa-check-circle"></i>
                        <span>AI Prescription Analysis Available</span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm font-bold text-teal-600">
                        <i className="fas fa-check-circle"></i>
                        <span>Direct WhatsApp Ordering Ready</span>
                      </div>
                      <div className="bg-teal-50 p-6 rounded-3xl mt-6">
                         <p className="text-[10px] text-teal-950 font-black uppercase tracking-widest mb-2">Pharmacy Contact</p>
                         <p className="text-lg font-black text-teal-600">093516 65165</p>
                      </div>
                      <button 
                        onClick={onClose}
                        className="mt-6 w-full flex items-center justify-center space-x-3 text-[10px] font-black uppercase tracking-[0.2em] text-teal-400 hover:text-teal-950 transition-all border border-teal-100 py-4 rounded-2xl"
                      >
                        <i className="fas fa-arrow-left"></i>
                        <span>Back to Home</span>
                      </button>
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
                    <h2 className="text-5xl font-black text-teal-950 tracking-tighter">Your Profile</h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-white rounded-[48px] p-10 md:p-14 border border-teal-50 shadow-sm">
                    <form onSubmit={handleUpdateProfile} className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="flex flex-col">
                          <label className="text-[10px] font-black text-teal-300 uppercase tracking-widest mb-2">Full Name</label>
                          <input type="text" value={editData.fullName} onChange={e => setEditData({...editData, fullName: e.target.value})} className="bg-teal-50/50 border-none rounded-2xl px-6 py-4 text-lg font-bold text-teal-950 focus:ring-2 focus:ring-teal-500 transition-all" />
                        </div>
                        <div className="flex flex-col">
                          <label className="text-[10px] font-black text-teal-300 uppercase tracking-widest mb-2">Phone</label>
                          <input type="tel" value={editData.phone} onChange={e => setEditData({...editData, phone: e.target.value})} className="bg-teal-50/50 border-none rounded-2xl px-6 py-4 text-lg font-bold text-teal-950 focus:ring-2 focus:ring-teal-500 transition-all" />
                        </div>
                      </div>
                      <div className="flex flex-col">
                        <label className="text-[10px] font-black text-teal-300 uppercase tracking-widest mb-2">Verified Email</label>
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-lg font-bold text-slate-400 flex items-center justify-between">
                          <span>{currentUser.email}</span>
                          <i className="fas fa-lock text-xs opacity-50"></i>
                        </div>
                      </div>
                      <button type="submit" disabled={saveStatus === 'saving'} className={`w-full py-5 rounded-3xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl ${saveStatus === 'success' ? 'bg-green-600 text-white' : 'bg-teal-950 text-white hover:bg-teal-600'}`}>
                        {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'success' ? 'Profile Updated' : 'Update Record'}
                      </button>
                    </form>
                  </div>

                  <div className="bg-teal-950 text-white rounded-[48px] p-10 flex flex-col justify-between shadow-2xl">
                    <div>
                      <h3 className="text-xl font-black mb-8 border-b border-white/10 pb-4">Session Data</h3>
                      <div className="space-y-6">
                        <div>
                          <p className="text-[10px] font-black text-teal-400 uppercase tracking-widest mb-1">Last Login</p>
                          <p className="text-sm font-bold">{accountMeta.lastSignIn ? new Date(accountMeta.lastSignIn).toLocaleString() : 'Recent'}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-teal-400 uppercase tracking-widest mb-1">Created</p>
                          <p className="text-sm font-bold">{accountMeta.createdAt ? new Date(accountMeta.createdAt).toLocaleDateString() : '2024'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'cart' && (
              <div className="space-y-12 animate-in fade-in duration-700">
                <div className="flex justify-between items-end">
                   <h2 className="text-5xl font-black text-teal-950 tracking-tighter">Medicine Kit</h2>
                   <button onClick={() => setActiveTab('store')} className="text-teal-600 font-black text-[10px] uppercase tracking-widest hover:underline">Add More Medicines</button>
                </div>
                
                {cart.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2 space-y-4">
                      {cart.map(item => (
                        <div key={item.medicineId} className="bg-white rounded-[32px] p-8 border border-teal-50 shadow-sm flex justify-between items-center group">
                          <div className="flex items-center space-x-6">
                             <div className="w-16 h-16 bg-teal-50 rounded-2xl flex items-center justify-center text-teal-600">
                                <i className="fas fa-capsules text-xl"></i>
                             </div>
                             <div>
                                <h3 className="text-xl font-black text-teal-950">{item.name}</h3>
                                <p className="text-[10px] text-teal-300 font-black uppercase tracking-widest">Qty: {item.quantity}</p>
                             </div>
                          </div>
                          <div className="text-right">
                             <p className="text-2xl font-black text-teal-950">₹{item.price * item.quantity}</p>
                             <button onClick={() => { AuthService.removeFromCart(currentUser.id, item.medicineId); setCart(AuthService.getCart(currentUser.id)); }} className="text-[10px] text-red-400 font-black uppercase tracking-widest hover:text-red-600">Remove</button>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="bg-teal-950 text-white rounded-[48px] p-10 h-fit sticky top-8">
                       <h3 className="text-xl font-black mb-8">Order Summary</h3>
                       <div className="space-y-4 mb-10 pb-10 border-b border-white/10">
                          <div className="flex justify-between text-teal-400 font-bold text-xs uppercase tracking-widest">
                             <span>Subtotal</span>
                             <span>₹{cart.reduce((s, i) => s + (i.price * i.quantity), 0)}</span>
                          </div>
                          <div className="flex justify-between text-teal-400 font-bold text-xs uppercase tracking-widest">
                             <span>Delivery</span>
                             <span>FREE</span>
                          </div>
                       </div>
                       <div className="flex justify-between items-end mb-12">
                          <span className="text-xs font-black uppercase tracking-widest opacity-50">Total</span>
                          <span className="text-5xl font-black tracking-tighter">₹{cart.reduce((s, i) => s + (i.price * i.quantity), 0)}</span>
                       </div>
                       <button 
                        onClick={handlePlaceOrder}
                        disabled={isProcessing}
                        className="w-full bg-teal-500 text-white py-6 rounded-3xl font-black text-[12px] uppercase tracking-widest hover:bg-white hover:text-teal-950 transition-all shadow-xl disabled:opacity-50"
                       >
                          {isProcessing ? 'Processing...' : 'Place Order on WhatsApp'}
                       </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-[48px] p-20 text-center border border-teal-50">
                    <div className="w-24 h-24 bg-teal-50 rounded-[32px] flex items-center justify-center mx-auto mb-10 text-teal-200">
                       <i className="fas fa-cart-plus text-4xl"></i>
                    </div>
                    <p className="text-teal-400 italic text-xl mb-10">Your clinical kit is empty.</p>
                    <button onClick={() => setActiveTab('store')} className="bg-teal-950 text-white px-12 py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:bg-teal-600 transition-all">Start Shopping</button>
                  </div>
                )}
              </div>
            )}
            
            {(activeTab === 'orders' || activeTab === 'rx') && (
              <div className="space-y-8 animate-in fade-in duration-700">
                <h2 className="text-5xl font-black text-teal-950 tracking-tighter mb-12">{activeTab === 'orders' ? 'Billing History' : 'Clinical Vault'}</h2>
                {(activeTab === 'orders' ? orders : prescriptions).length > 0 ? (
                  (activeTab === 'orders' ? orders : prescriptions).map((item: any) => (
                    <div key={item.id} className="bg-white p-10 rounded-[40px] shadow-sm border border-teal-50 mb-4 flex justify-between items-center group hover:border-teal-200 transition-all">
                      <div>
                        <p className="text-[10px] font-black text-teal-300 uppercase mb-2">{item.id || 'RX-RECORD'} • {item.date}</p>
                        <h3 className="text-xl font-black text-teal-950 group-hover:text-teal-600 transition-colors">{activeTab === 'orders' ? item.items.join(', ') : item.analysis}</h3>
                      </div>
                      {activeTab === 'orders' && <span className="text-xl font-black text-teal-950">₹{item.total}</span>}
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
