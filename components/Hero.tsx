
import React from 'react';

interface HeroProps {
  onOpenMedicines: () => void;
}

const Hero: React.FC<HeroProps> = ({ onOpenMedicines }) => {
  return (
    <section className="relative pt-28 pb-20 md:pt-40 md:pb-40 overflow-hidden bg-white">
      {/* Sophisticated Background Elements */}
      <div className="absolute top-0 right-0 w-[55%] h-full bg-slate-50/50 -skew-x-12 transform origin-top-right z-0"></div>
      <div className="absolute top-1/4 right-[10%] w-96 h-96 bg-emerald-100 rounded-full blur-[120px] opacity-20 animate-pulse"></div>
      <div className="absolute bottom-1/4 left-[5%] w-64 h-64 bg-blue-50 rounded-full blur-[100px] opacity-30"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center space-x-3 bg-white/80 backdrop-blur-md border border-emerald-100 text-emerald-600 px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-10 shadow-sm">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>Pratapgarh's Trusted Wellness Hub</span>
            </div>
            
            <div className="mb-8">
              <h2 className="serif-text text-4xl text-emerald-600 mb-4 opacity-90">महावीर मेडिकल स्टोर्स</h2>
              <h1 className="text-6xl md:text-8xl font-black text-slate-900 leading-[1] mb-8 tracking-tighter">
                Smart Care <br/>
                <span className="text-emerald-500">Genuine Medicine.</span>
              </h1>
            </div>
            
            <p className="text-lg md:text-xl text-slate-600 mb-12 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
              We combine traditional pharmacy trust with modern AI-powered clinical guidance. A benchmark for pharmaceutical excellence in Rajasthan.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
              <button 
                onClick={onOpenMedicines}
                className="bg-slate-900 text-white px-10 py-6 rounded-[24px] font-black text-xs uppercase tracking-[0.2em] hover:bg-emerald-600 transition-all flex items-center justify-center space-x-4 shadow-2xl shadow-slate-200 active:scale-95 group"
              >
                <i className="fas fa-pills text-lg"></i>
                <span>Our Medicines</span>
              </button>
            </div>
            
            <div className="mt-16 pt-10 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-10">
              <div className="flex items-center -space-x-4">
                {[1, 2, 3, 4].map((i) => (
                  <img key={i} src={`https://i.pravatar.cc/100?u=${i+10}`} className="w-14 h-14 rounded-full border-[6px] border-white shadow-lg" alt="User" />
                ))}
                <div className="w-14 h-14 rounded-full border-[6px] border-white bg-slate-900 flex items-center justify-center text-white text-[10px] font-black shadow-lg">+1k</div>
              </div>
              <div className="text-left">
                <div className="flex items-center space-x-1.5 mb-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <i key={s} className="fas fa-star text-amber-400 text-xs"></i>
                  ))}
                  <span className="font-black text-slate-900 text-sm ml-2">4.9/5.0</span>
                </div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Local Patient Satisfaction</p>
              </div>
            </div>
          </div>
          
          <div className="relative">
            <div className="relative rounded-[4rem] overflow-hidden shadow-[0_48px_80px_-20px_rgba(15,23,42,0.15)] border-[16px] border-white animate-float transform hover:scale-[1.02] transition-transform duration-700">
              <img 
                src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1000&auto=format&fit=crop" 
                alt="Modern Healthcare" 
                className="w-full aspect-[4/5] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent"></div>
              
              <div className="absolute bottom-8 left-8 right-8 glass p-6 rounded-[32px] flex items-center justify-between border border-white/60">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-100">
                    <i className="fas fa-shield-heart"></i>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Status</p>
                    <p className="text-sm font-black text-slate-900">100% Genuine Lab</p>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full border-2 border-emerald-500 flex items-center justify-center text-emerald-500">
                  <i className="fas fa-check text-xs"></i>
                </div>
              </div>
            </div>

            <div className="absolute -top-12 -left-12 bg-white p-6 rounded-[32px] shadow-2xl border border-slate-100 hidden xl:block animate-float" style={{ animationDelay: '-2s' }}>
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                   <i className="fas fa-bolt-lightning"></i>
                </div>
                <div>
                   <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Expert AI</p>
                   <p className="text-xs font-black text-slate-900">Rapid Analysis</p>
                </div>
              </div>
            </div>

            <div className="absolute top-1/2 -right-16 bg-white p-6 rounded-[32px] shadow-2xl border border-slate-100 hidden xl:block animate-float" style={{ animationDelay: '-4s' }}>
               <div className="flex flex-col items-center text-center">
                  <p className="text-2xl font-black text-emerald-500">8AM</p>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Opening</p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
