
import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Services from './components/Services';
import About from './components/About';
import AIHub from './components/AIHub';
import Reviews from './components/Reviews';
import Footer from './components/Footer';
import Contact from './components/Contact';
import AutoAnswerWidget from './components/AutoAnswerWidget';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import MedicineCatalog from './components/MedicineCatalog';
import { AuthService } from './services/authService';
import { GeminiService, decodePCM, convertToAudioBuffer } from './services/geminiService';
import { supabase } from './services/supabaseClient';
import { User } from './types';
import { SITE_CONFIG } from './config/siteConfig';

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [showMedicines, setShowMedicines] = useState(false);
  const [dashboardTab, setDashboardTab] = useState<'overview' | 'orders' | 'rx' | 'cart'>('overview');
  const [hasEntered, setHasEntered] = useState(false);
  const [cartUpdateTrigger, setCartUpdateTrigger] = useState(0);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // 1. Initial Check
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setCurrentUser(AuthService.mapSupabaseUser(user));
      }
    });

    // 2. Direct Auth State Listener
    // This will fire immediately when the user clicks their verification email
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      console.log('[Auth Event]', _event);
      if (session?.user) {
        setCurrentUser(AuthService.mapSupabaseUser(session.user));
        // If a user just got verified and we were showing the auth modal, show dashboard
        if (_event === 'SIGNED_IN') {
          setShowAuthModal(false);
          setShowDashboard(true);
        }
      } else {
        setCurrentUser(null);
      }
    });

    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') || 'home';
      setActiveSection(hash);
      const element = document.getElementById(hash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      subscription.unsubscribe();
    };
  }, []);

  const handleEnterStore = async () => {
    setHasEntered(true);
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const ctx = audioContextRef.current;
      const base64Audio = await GeminiService.generateSpeech(SITE_CONFIG.greetingText);
      if (base64Audio) {
        const buffer = await convertToAudioBuffer(decodePCM(base64Audio), ctx);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start();
      }
    } catch (err) {
      console.error("Audio greeting failed", err);
    }
  };

  const handleLogout = async () => {
    await AuthService.logout();
    setCurrentUser(null);
    setShowDashboard(false);
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setShowAuthModal(false);
    setDashboardTab('overview');
    setShowDashboard(true);
  };

  const handleOpenDashboard = (tab: 'overview' | 'orders' | 'rx' | 'cart') => {
    setDashboardTab(tab);
    setShowDashboard(true);
    setShowMedicines(false);
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-teal-100 selection:text-teal-900">
      {!hasEntered && (
        <div className="fixed inset-0 z-[200] bg-teal-950 flex items-center justify-center p-6 animate-in fade-in duration-1000">
          <div className="absolute inset-0 opacity-10">
            <img src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=2000&auto=format&fit=crop" className="w-full h-full object-cover grayscale brightness-50" alt="bg" />
          </div>
          <div className="relative text-center max-w-lg">
            <div className="w-24 h-24 bg-teal-500 rounded-[32px] flex items-center justify-center mx-auto mb-10 shadow-[0_0_50px_rgba(20,184,166,0.3)] animate-float">
              <i className="fas fa-hand-holding-heart text-white text-4xl"></i>
            </div>
            <p className="text-teal-400 font-bold uppercase tracking-[0.4em] text-xs mb-4 animate-pulse">Namaste & Welcome</p>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tight">{SITE_CONFIG.businessName.en}</h1>
            <p className="text-teal-100/50 font-bold text-lg mb-12">Pratapgarh's Premier Clinical Pharmacy</p>
            <button 
              onClick={handleEnterStore}
              className="bg-white text-teal-950 px-12 py-5 rounded-3xl font-black text-xl hover:bg-teal-500 hover:text-white transition-all shadow-2xl active:scale-95 group flex items-center space-x-4 mx-auto"
            >
              <span>Enter Pharmacy</span>
              <i className="fas fa-arrow-right group-hover:translate-x-2 transition-transform"></i>
            </button>
          </div>
        </div>
      )}

      <Header 
        activeSection={activeSection} 
        currentUser={currentUser}
        onOpenAuth={() => setShowAuthModal(true)}
        onLogout={handleLogout}
        onOpenDashboard={handleOpenDashboard}
      />
      
      {!showDashboard ? (
        <main className={`flex-grow animate-in fade-in duration-700 ${!hasEntered ? 'blur-sm' : ''}`}>
          <div id="home">
            <Hero onOpenMedicines={() => setShowMedicines(true)} />
          </div>

          <div id="ai-hub" className="bg-white pt-32 pb-16 scroll-mt-40">
            <AIHub currentUser={currentUser} onOpenAuth={() => setShowAuthModal(true)} />
          </div>

          <div id="services" className="scroll-mt-24">
            <Services />
          </div>
          <div id="reviews" className="scroll-mt-24">
            <Reviews />
          </div>
          <div id="about" className="scroll-mt-24">
            <About />
          </div>
          <div id="contact" className="scroll-mt-24">
            <Contact />
          </div>
        </main>
      ) : (
        <div className="flex-grow bg-teal-50/20 min-h-screen">
          {/* Dashboard is handled as overlay in this structure or absolute/fixed */}
        </div>
      )}

      {!showDashboard && <Footer />}
      
      {showAuthModal && (
        <Auth 
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={handleAuthSuccess}
        />
      )}

      {showDashboard && currentUser && (
        <Dashboard 
          user={currentUser} 
          onClose={() => setShowDashboard(false)} 
          initialTab={dashboardTab}
        />
      )}

      {showMedicines && (
        <MedicineCatalog 
          onClose={() => setShowMedicines(false)} 
          currentUser={currentUser}
          onOpenAuth={() => setShowAuthModal(true)}
          onCartUpdate={() => setCartUpdateTrigger(v => v + 1)}
          onOpenDashboard={() => handleOpenDashboard('cart')}
        />
      )}

      {!showDashboard && <AutoAnswerWidget />}

      {currentUser && !showDashboard && !showMedicines && (
        <button 
          onClick={() => handleOpenDashboard('cart')}
          className="fixed bottom-24 right-6 bg-teal-950 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all z-50 group border-4 border-white"
        >
          <i className="fas fa-kit-medical text-xl"></i>
          <span className="absolute -top-1 -right-1 bg-teal-500 text-white text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center border-2 border-white">
            {AuthService.getCart(currentUser.id).length}
          </span>
        </button>
      )}

      {!showDashboard && (
        <div className="fixed bottom-6 right-6 flex flex-col space-y-4 z-50">
          <a 
            href={SITE_CONFIG.contact.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#0f766e] text-white w-14 h-14 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all border-4 border-white"
          >
            <i className="fab fa-whatsapp text-2xl"></i>
          </a>
        </div>
      )}
    </div>
  );
};

export default App;
