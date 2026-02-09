
import React from 'react';

const About: React.FC = () => {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-20 items-center">
          <div className="lg:w-1/2 relative">
             <div className="aspect-square rounded-[60px] overflow-hidden shadow-2xl relative">
               <img 
                 src="https://images.unsplash.com/photo-1514733670139-4d87a1941d55?q=80&w=1000&auto=format&fit=crop" 
                 className="w-full h-full object-cover"
                 alt="Medicinal Herbs and Natural Healing"
               />
               <div className="absolute inset-0 bg-gradient-to-t from-teal-950/40 to-transparent"></div>
             </div>
             <div className="absolute -bottom-8 -right-8 bg-teal-600 text-white p-10 rounded-3xl shadow-2xl z-20 hidden md:block">
               <div className="text-5xl font-extrabold mb-1">100%</div>
               <div className="text-sm font-semibold opacity-90 uppercase tracking-[0.2em]">Genuine Medicines</div>
             </div>
          </div>
          
          <div className="lg:w-1/2">
            <span className="text-teal-600 font-bold uppercase tracking-widest text-sm mb-4 block">Trusted Since Years</span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-teal-950 mb-8 leading-tight">Serving the Pratapgarh Community with Integrity</h2>
            <p className="text-teal-900/40 text-xl mb-10 leading-relaxed">
              Mahaveer Medical Stores (महावीर मेडिकल स्टोर्स) is more than just a pharmacy. Located at the heart of Gandhi Choraha, we are your reliable partner in health, providing expert guidance and high-quality care to every family in Pratapgarh.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {[
                { title: 'Prime Location', desc: 'At Jhandagali, Gandhi Choraha.' },
                { title: 'Expert Guidance', desc: 'Professional medicine reviews.' },
                { title: 'Quality Care', desc: 'Prioritizing your well-being.' },
                { title: 'Reliability', desc: 'Always stocked, always here.' }
              ].map((point, i) => (
                <div key={i} className="flex items-start space-x-4">
                  <div className="mt-1 w-6 h-6 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 flex-shrink-0">
                    <i className="fas fa-check text-[10px]"></i>
                  </div>
                  <div>
                    <h4 className="font-bold text-teal-950 text-lg">{point.title}</h4>
                    <p className="text-teal-300">{point.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
