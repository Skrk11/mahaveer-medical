
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-teal-950 text-white pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-16 mb-20">
          <div className="md:col-span-5">
            <div className="flex items-center space-x-4 mb-8">
              <div className="w-14 h-14 bg-teal-500 rounded-[20px] flex items-center justify-center shadow-lg shadow-teal-900/40">
                <i className="fas fa-plus text-white text-2xl"></i>
              </div>
              <div>
                <h3 className="text-2xl font-black tracking-tight">Mahaveer Medical Stores</h3>
                <p className="text-teal-400 font-bold uppercase tracking-[0.2em] text-xs">महावीर मेडिकल स्टोर्स</p>
              </div>
            </div>
            <p className="text-teal-100/60 text-lg leading-relaxed mb-8 max-w-md">
              Your trusted partner in health, serving the Pratapgarh community with integrity, quality medicines, and expert care since years.
            </p>
            <div className="flex space-x-5">
              {[
                { icon: 'fa-facebook-f', color: 'hover:bg-blue-600' },
                { icon: 'fa-instagram', color: 'hover:bg-pink-600' },
                { icon: 'fa-whatsapp', color: 'hover:bg-teal-600' }
              ].map((social, i) => (
                <a key={i} href="#" className={`w-12 h-12 rounded-2xl bg-teal-900/50 flex items-center justify-center border border-teal-800 transition-all ${social.color}`}>
                  <i className={`fab ${social.icon}`}></i>
                </a>
              ))}
            </div>
          </div>
          
          <div className="md:col-span-3">
            <h4 className="font-black text-xl mb-10 text-white tracking-tight">Quick Links</h4>
            <ul className="space-y-6">
              <li><a href="#home" className="text-teal-300 hover:text-teal-400 transition-all font-medium flex items-center"><i className="fas fa-chevron-right text-[10px] mr-3 opacity-50"></i> Home</a></li>
              <li><a href="#services" className="text-teal-300 hover:text-teal-400 transition-all font-medium flex items-center"><i className="fas fa-chevron-right text-[10px] mr-3 opacity-50"></i> Services</a></li>
              <li><a href="#contact" className="text-teal-300 hover:text-teal-400 transition-all font-medium flex items-center"><i className="fas fa-chevron-right text-[10px] mr-3 opacity-50"></i> Contact Us</a></li>
            </ul>
          </div>
          
          <div className="md:col-span-4">
            <h4 className="font-black text-xl mb-10 text-white tracking-tight">Location</h4>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <i className="fas fa-map-marker-alt text-teal-500 mt-1"></i>
                <p className="text-teal-200 font-medium">Gandhi Choraha, Jhandagali,<br/>Pratapgarh, Rajasthan 312605</p>
              </div>
              <div className="flex items-center space-x-4">
                <i className="fas fa-phone-alt text-teal-500"></i>
                <a href="tel:09351665165" className="text-2xl font-black hover:text-teal-400 transition-all tracking-tight">093516 65165</a>
              </div>
              <div className="bg-teal-900/50 p-6 rounded-3xl border border-teal-800">
                <p className="text-teal-400 font-bold mb-1">Serving Pratapgarh, Rajasthan</p>
                <p className="text-xs text-teal-400/50 uppercase tracking-widest font-bold">100% Genuine Health Partner</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="pt-10 border-t border-teal-900 flex flex-col md:row justify-between items-center text-sm font-bold text-teal-400/50">
          <p>© {new Date().getFullYear()} Mahaveer Medical Stores. All Rights Reserved.</p>
          <div className="mt-4 md:mt-0 flex space-x-6">
            <a href="#" className="hover:text-white transition-all">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-all">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
