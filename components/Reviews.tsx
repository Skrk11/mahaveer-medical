
import React from 'react';

const Reviews: React.FC = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col items-center">
          <div className="flex items-center space-x-1 mb-4">
            {[1, 2, 3, 4, 5].map((s) => (
              <i key={s} className="fas fa-star text-amber-400 text-2xl"></i>
            ))}
          </div>
          <h2 className="text-4xl font-extrabold text-indigo-950 mb-2">4.9 Star Rating</h2>
          <p className="text-indigo-300 font-medium mb-12">Trusted by the community of Pratapgarh</p>
          
          <div className="relative max-w-3xl w-full">
            <div className="absolute -top-6 -left-6 text-6xl text-cyan-100 italic font-serif">“</div>
            <div className="bg-cyan-50/30 rounded-[40px] p-10 md:p-16 text-center shadow-sm border border-cyan-100">
              <p className="text-2xl md:text-3xl font-medium text-indigo-950 leading-relaxed mb-8 italic serif-text">
                "Best clinical service in Pratapgarh. Located at a prime spot with high-tech AI help."
              </p>
              <div className="flex items-center justify-center space-x-4">
                <div className="w-12 h-12 bg-cyan-600 rounded-full flex items-center justify-center text-white font-bold">
                  S
                </div>
                <div className="text-left">
                  <h4 className="font-bold text-indigo-950">Satisfied Patient</h4>
                  <p className="text-sm text-cyan-600 font-black tracking-widest uppercase text-[10px]">Google Local Review</p>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-10 -right-6 text-6xl text-cyan-100 italic font-serif">”</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Reviews;
