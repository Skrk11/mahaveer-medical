
import React, { useState, useEffect, useMemo } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { Medicine, User } from '../types';
import { AuthService } from '../services/authService';

interface MedicineCatalogProps {
  onClose: () => void;
  currentUser: User | null;
  onOpenAuth: () => void;
  onCartUpdate: () => void;
  onOpenDashboard?: () => void;
}

const MedicineCatalog: React.FC<MedicineCatalogProps> = ({ onClose, currentUser, onOpenAuth, onCartUpdate, onOpenDashboard }) => {
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const [showNotification, setShowNotification] = useState<Medicine | null>(null);

  useEffect(() => {
    if (currentUser) {
      setCartCount(AuthService.getCart(currentUser.id).length);
    }
  }, [currentUser]);

  // Extract unique categories from medicine list
  const categories = useMemo(() => {
    const cats = new Set(SITE_CONFIG.medicines.map(m => m.category));
    return Array.from(cats);
  }, []);

  const filteredMedicines = SITE_CONFIG.medicines.filter(m => {
    const matchesSearch = 
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      m.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.composition.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory ? m.category === selectedCategory : true;
    
    return matchesSearch && matchesCategory;
  });

  const handleAddToKit = (medicine: Medicine) => {
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    AuthService.addToCart(currentUser.id, {
      medicineId: medicine.id,
      name: medicine.name,
      price: medicine.price,
      quantity: 1
    });
    setCartCount(AuthService.getCart(currentUser.id).length);
    onCartUpdate();
    
    setJustAdded(medicine.id);
    setShowNotification(medicine);
    
    setTimeout(() => {
      setJustAdded(null);
      setShowNotification(null);
    }, 4000);
  };

  return (
    <div className="fixed inset-0 z-[150] bg-teal-50/95 flex flex-col animate-in fade-in duration-500 overflow-hidden font-sans">
      <header className="bg-white border-b border-teal-50 px-8 py-5 flex justify-between items-center shadow-sm z-10 shrink-0">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 bg-teal-950 rounded-[20px] flex items-center justify-center shadow-2xl shadow-teal-100">
            <i className="fas fa-prescription-bottle-medical text-white text-xl"></i>
          </div>
          <div>
            <h1 className="text-2xl font-black text-teal-950 tracking-tighter leading-none mb-1">Clinical Catalog</h1>
            <p className="text-[10px] text-teal-500 font-black uppercase tracking-[0.2em]">Patient Inventory System</p>
          </div>
        </div>

        <div className="flex-grow max-w-xl mx-16 hidden lg:block">
          <div className="relative group">
            <i className="fas fa-search absolute left-6 top-1/2 -translate-y-1/2 text-teal-200 group-focus-within:text-teal-600 transition-colors text-lg"></i>
            <input 
              type="text" 
              placeholder="Search by name, composition, or class..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-teal-50/50 border-none rounded-[24px] py-5 pl-16 pr-8 text-sm focus:ring-2 focus:ring-teal-500 transition-all font-semibold text-teal-950 placeholder:text-teal-200"
            />
          </div>
        </div>

        <div className="flex items-center space-x-6">
          {currentUser && (
            <button 
              onClick={onOpenDashboard}
              className="flex items-center space-x-4 bg-teal-950 text-white px-8 py-3.5 rounded-full hover:bg-teal-600 transition-all shadow-xl group"
            >
              <i className="fas fa-laptop-medical group-hover:scale-125 transition-transform"></i>
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Medicine Dashboard ({cartCount})</span>
            </button>
          )}
          <button 
            onClick={onClose}
            className="w-14 h-14 rounded-full bg-teal-50/50 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-all text-teal-200 border border-transparent hover:border-red-100"
          >
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>
      </header>

      {/* Category Filter Bar */}
      <div className="bg-white px-8 py-4 border-b border-teal-50 flex items-center space-x-3 overflow-x-auto scrollbar-hide shrink-0">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
            selectedCategory === null 
            ? 'bg-teal-950 text-white shadow-lg' 
            : 'bg-teal-50 text-teal-400 hover:bg-teal-100'
          }`}
        >
          All Stock
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
              selectedCategory === cat 
              ? 'bg-teal-600 text-white shadow-lg' 
              : 'bg-teal-50 text-teal-400 hover:bg-teal-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <main className="flex-grow overflow-y-auto p-8 md:p-20 scrollbar-hide bg-lab-grid">
        <div className="max-w-7xl mx-auto pb-48">
          {filteredMedicines.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-12">
              {filteredMedicines.map(med => (
                <div 
                  key={med.id} 
                  className="bg-white rounded-[56px] overflow-hidden border border-teal-50 shadow-sm hover:shadow-2xl hover:-translate-y-3 transition-all duration-700 cursor-pointer group flex flex-col"
                  onClick={() => setSelectedMedicine(med)}
                >
                  <div className="h-64 bg-teal-50/20 relative overflow-hidden">
                    <img src={med.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt={med.name} />
                    <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md text-teal-950 text-[10px] font-black uppercase tracking-widest px-5 py-2.5 rounded-full shadow-lg border border-teal-50">
                      {med.category}
                    </div>
                  </div>
                  <div className="p-10 flex-grow flex flex-col">
                    <h3 className="text-2xl font-black text-teal-950 mb-3 group-hover:text-teal-600 transition-colors tracking-tighter leading-none">{med.name}</h3>
                    <p className="text-[10px] text-teal-300 font-black uppercase tracking-widest mb-8 leading-relaxed line-clamp-1">{med.composition}</p>
                    
                    <div className="mt-auto flex justify-between items-center pt-8 border-t border-teal-50">
                      <div>
                        <p className="text-[10px] font-black text-teal-200 uppercase tracking-widest leading-none mb-1.5">M.R.P</p>
                        <p className="text-3xl font-black text-teal-950 tracking-tighter leading-none">₹{med.price}</p>
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleAddToKit(med); }}
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-xl active:scale-90 ${
                          justAdded === med.id ? 'bg-green-500 text-white' : 'bg-teal-50 text-teal-300 group-hover:bg-teal-950 group-hover:text-white'
                        }`}
                      >
                        <i className={`fas ${justAdded === med.id ? 'fa-check-double' : 'fa-plus'} text-lg`}></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-40">
              <div className="w-24 h-24 bg-teal-50 rounded-[32px] flex items-center justify-center text-teal-200 mb-8 border border-teal-100 border-dashed">
                <i className="fas fa-box-open text-4xl"></i>
              </div>
              <h3 className="text-2xl font-black text-teal-950 mb-2">No Matching Medicine</h3>
              <p className="text-teal-400 font-medium italic">Adjust your search or category filter.</p>
            </div>
          )}
        </div>
      </main>

      {/* Success Notification Popup */}
      {showNotification && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[200] animate-in slide-in-from-bottom-10 fade-in duration-500">
          <div className="bg-teal-950 text-white px-10 py-6 rounded-[32px] shadow-2xl flex items-center space-x-8 border border-teal-800">
            <div className="w-12 h-12 bg-green-500 rounded-2xl flex items-center justify-center">
               <i className="fas fa-check-circle text-xl"></i>
            </div>
            <div>
              <p className="text-sm font-black tracking-tight leading-none mb-1">{showNotification.name} Added</p>
              <p className="text-[9px] text-teal-400 font-black uppercase tracking-widest">Added to Medicine Dashboard</p>
            </div>
            <button 
              onClick={() => { setShowNotification(null); onOpenDashboard?.(); }}
              className="bg-white text-teal-950 px-6 py-2.5 rounded-full text-[9px] font-black uppercase tracking-widest hover:bg-teal-400 transition-all"
            >
              View Dashboard
            </button>
          </div>
        </div>
      )}

      {selectedMedicine && (
        <div className="fixed inset-0 z-[160] bg-teal-950/95 backdrop-blur-2xl flex items-center justify-center p-6 md:p-12">
          <div className="bg-white w-full max-w-6xl max-h-[95vh] rounded-[64px] overflow-hidden flex flex-col lg:flex-row shadow-2xl animate-in zoom-in-95 duration-500 border border-teal-800/20">
            <div className="lg:w-[45%] bg-teal-50 h-80 lg:h-auto overflow-hidden">
              <img src={selectedMedicine.imageUrl} className="w-full h-full object-cover" alt={selectedMedicine.name} />
            </div>
            <div className="lg:w-[55%] p-12 md:p-20 flex flex-col overflow-y-auto bg-white">
              <div className="flex justify-between items-start mb-12">
                <div className="space-y-4">
                  <div className="inline-flex items-center space-x-3 bg-teal-50 text-teal-700 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-teal-100">
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
                    <span>{selectedMedicine.category}</span>
                  </div>
                  <h3 className="text-6xl font-black text-teal-950 tracking-tighter leading-none">{selectedMedicine.name}</h3>
                  <p className="text-sm font-black text-teal-300 uppercase tracking-[0.2em] leading-relaxed">{selectedMedicine.composition}</p>
                </div>
                <button onClick={() => setSelectedMedicine(null)} className="w-16 h-16 bg-teal-50 rounded-3xl flex items-center justify-center text-teal-300 hover:text-red-500 transition-all border border-teal-50 hover:border-red-50">
                  <i className="fas fa-times text-2xl"></i>
                </button>
              </div>

              <div className="space-y-12 flex-grow">
                <div className="p-10 bg-teal-50/30 rounded-[48px] border border-teal-50">
                  <h4 className="text-[11px] font-black text-teal-400 uppercase tracking-[0.3em] mb-6">Therapeutic Instructions</h4>
                  <p className="text-teal-950 leading-relaxed font-semibold text-lg italic serif-text">"{selectedMedicine.uses}"</p>
                </div>
              </div>

              <div className="mt-16 pt-12 border-t border-teal-50 flex flex-col sm:flex-row items-center justify-between gap-12">
                <div>
                  <p className="text-[10px] font-black text-teal-200 uppercase tracking-widest mb-2 leading-none">Clinical Unit Price</p>
                  <p className="text-7xl font-black text-teal-950 tracking-tighter leading-none">₹{selectedMedicine.price}</p>
                </div>
                <button 
                  onClick={() => handleAddToKit(selectedMedicine)}
                  className={`px-16 py-8 rounded-[32px] font-black text-[12px] uppercase tracking-[0.3em] transition-all shadow-2xl flex items-center justify-center space-x-6 active:scale-95 ${
                    justAdded === selectedMedicine.id ? 'bg-green-600 text-white' : 'bg-teal-950 text-white hover:bg-teal-600'
                  }`}
                >
                  <i className={`fas ${justAdded === selectedMedicine.id ? 'fa-check-double' : 'fa-laptop-medical'} text-xl`}></i>
                  <span>{justAdded === selectedMedicine.id ? 'Added to Medicine Dashboard' : 'Add to Medicine Kit'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicineCatalog;
