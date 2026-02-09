
import React from 'react';

const Contact: React.FC = () => {
  return (
    <section className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-[40px] shadow-xl overflow-hidden border border-slate-100">
          <div className="flex flex-col lg:flex-row">
            <div className="lg:w-1/3 p-12 bg-azure-600 text-white">
              <h2 className="text-3xl font-bold mb-8">Get in Touch</h2>
              <div className="space-y-8">
                <div className="flex space-x-4">
                  <i className="fas fa-map-marker-alt text-2xl opacity-70"></i>
                  <div>
                    <h4 className="font-bold mb-1">Location</h4>
                    <p className="opacity-90">Gandhi Choraha, Jhandagali, Pratapgarh, Rajasthan 312605</p>
                  </div>
                </div>
                <div className="flex space-x-4">
                  <i className="fas fa-phone-alt text-2xl opacity-70"></i>
                  <div>
                    <h4 className="font-bold mb-1">Call Us</h4>
                    <p className="opacity-90">093516 65165</p>
                  </div>
                </div>
                <div className="flex space-x-4">
                  <i className="fas fa-clock text-2xl opacity-70"></i>
                  <div>
                    <h4 className="font-bold mb-1">Opening Hours</h4>
                    <p className="opacity-90">Open 7 Days a Week<br/>8:00 AM - 10:00 PM</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-12 flex space-x-4">
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all">
                  <i className="fab fa-facebook-f"></i>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all">
                  <i className="fab fa-whatsapp"></i>
                </a>
              </div>
            </div>
            
            <div className="lg:w-2/3 h-[500px] relative">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3644.0264506503934!2d74.780184!3d24.030147!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3968270054790001%3A0x6b445851412d0943!2sGandhi+Choraha%2C+Pratapgarh%2C+Rajasthan!5e0!3m2!1sen!2sin!4v1620000000000!5m2!1sen!2sin" 
                className="w-full h-full border-0" 
                allowFullScreen={true} 
                loading="lazy"
                title="Google Maps Location"
              ></iframe>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
