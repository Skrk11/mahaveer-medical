
import React, { useState, useEffect } from 'react';
import { User } from '../types';

interface HeaderProps {
  activeSection: string;
  currentUser: User | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenDashboard: (tab: 'overview' | 'orders' | 'rx') => void;
}

const Header: React.FC<HeaderProps> = ({ activeSection, currentUser, onOpenAuth, onLogout, onOpenDashboard }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'services', label: 'Services' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
      scrolled ? 'py-3 px-4 md:px-6' : 'py-5 px-4 md:px-8'
    }`}>
      <div className={`max-w-7xl mx-auto rounded-[32px] transition-all duration-500 ${
        scrolled ? 'glass shadow-2xl shadow-teal-100/50 px-6' : 'bg-white shadow-sm px-6'
      }`}>
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center space-x-3 group cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <div className="w-10 h-10 bg-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-teal-200 group-hover:scale-110 transition-transform">
              <i className="fas fa-plus text-white text-lg"></i>
            </div>
            <div>
              <h1 className="text-lg font-black text-teal-950 leading-tight tracking-tight">Mahaveer Medical</h1>
              <p className="text-[9px] text-teal-600 font-black uppercase tracking-[0.2em]">Quality Healthcare</p>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`text-xs font-black uppercase tracking-widest px-5 py-2 rounded-full transition-all ${
                  activeSection === item.id 
                  ? 'bg-teal-950 text-white' 
                  : 'text-teal-400 hover:text-teal-600 hover:bg-teal-50'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex items-center space-x-2 md:space-x-3">
            <a 
              href="#contact"
              className="flex items-center space-x-2 bg-teal-50 text-teal-950 px-4 md:px-5 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-teal-100 hover:bg-white hover:shadow-md transition-all active:scale-95 group"
            >
              <i className="fas fa-shop text-teal-600 group-hover:scale-110 transition-transform"></i>
              <span className="hidden xs:inline">Our Stores</span>
            </a>

            {currentUser ? (
              <button 
                onClick={() => onOpenDashboard('overview')}
                className="flex items-center space-x-3 bg-teal-50 border border-teal-100 p-1.5 pr-3 md:pr-4 rounded-full hover:bg-white hover:shadow-md transition-all"
              >
                <div className="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center text-white text-xs font-black">
                  {currentUser.fullName.charAt(0)}
                </div>
                <span className="hidden sm:inline text-[10px] font-black text-teal-950 uppercase tracking-widest">{currentUser.fullName.split(' ')[0]}</span>
              </button>
            ) : (
              <button 
                onClick={onOpenAuth}
                className="text-teal-950 hover:text-teal-600 font-black text-[10px] uppercase tracking-[0.2em] px-4 py-3 rounded-full hidden sm:block"
              >
                Sign In
              </button>
            )}
            
            <a 
              href="tel:09351665165"
              className="bg-teal-600 text-white px-5 md:px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-teal-700 shadow-xl transition-all flex items-center space-x-2 active:scale-95"
            >
              <i className="fas fa-phone-alt"></i>
              <span className="hidden md:inline">Consult</span>
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Header;
