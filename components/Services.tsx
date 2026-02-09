
import React from 'react';

const Services: React.FC = () => {
  const items = [
    { title: 'Prescription Experts', desc: 'Pharmacist-reviewed accurate dispensing of all complex medical prescriptions.', icon: 'fa-file-waveform', color: 'bg-teal-600' },
    { title: 'Batch Verified OTC', desc: 'Trustworthy over-the-counter range for all your essential family health needs.', icon: 'fa-capsules', color: 'bg-teal-500' },
    { title: 'Premium Wellness', desc: 'Curated supplements and vitamins specifically chosen for higher bioavailability.', icon: 'fa-vial-circle-check', color: 'bg-teal-700' },
    { title: 'Quality Assurance', desc: '100% original procurement directly from verified authorized distributors.', icon: 'fa-shield-halved', color: 'bg-teal-400' },
  ];

  return (
    <section className="py-32 bg-teal-50/20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
          <div className="max-w-2xl">
            <span className="text-teal-600 font-black text-[10px] uppercase tracking-[0.3em] mb-4 block">Our Expertise</span>
            <h2 className="text-5xl md:text-6xl font-black text-teal-950 mb-6 tracking-tighter leading-none uppercase">
              BEST CLINICAL SERVICES <br/> NEAR JUST IN YOUR HAND
            </h2>
            <p className="text-lg text-teal-900/40 font-medium leading-relaxed">Dedicated to setting the highest pharmaceutical standards in Rajasthan with precision and empathy.</p>
          </div>
          <div className="hidden lg:block">
            <div className="w-24 h-24 rounded-[32px] bg-white shadow-xl flex items-center justify-center text-teal-600 border border-teal-100">
               <i className="fas fa-mortar-pestle text-3xl"></i>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {items.map((item, i) => (
            <div key={i} className="bg-white p-10 rounded-[48px] shadow-sm hover:shadow-2xl hover:-translate-y-3 transition-all duration-500 border border-teal-50 group">
              <div className={`w-16 h-16 ${item.color} text-white rounded-[20px] flex items-center justify-center mb-10 shadow-lg group-hover:scale-110 transition-transform duration-500`}>
                <i className={`fas ${item.icon} text-2xl`}></i>
              </div>
              <h3 className="text-xl font-black text-teal-950 mb-4 tracking-tight">{item.title}</h3>
              <p className="text-teal-900/40 text-sm leading-relaxed font-medium">{item.desc}</p>
              
              <div className="mt-8 pt-6 border-t border-teal-50 flex items-center justify-between">
                 <span className="text-[9px] font-black text-teal-300 uppercase tracking-widest">Learn More</span>
                 <i className="fas fa-arrow-right text-teal-100 group-hover:text-teal-600 transition-colors"></i>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
