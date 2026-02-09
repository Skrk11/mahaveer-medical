
import React, { useState, useRef, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';
import { ChatMessage } from '../types';

const QUICK_QUERIES = [
  "Hours?",
  "Location?",
  "Medicine?",
  "Call Expert",
  "Delivery?"
];

const AutoAnswerWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Namaste! How can I help you with Mahaveer Medical Stores today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (text?: string) => {
    const userText = text || input;
    if (!userText.trim()) return;
    
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInput('');
    setIsTyping(true);

    try {
      const history = messages.map(m => ({ role: m.role, text: m.text }));
      const result = await GeminiService.conciergeChat(userText, history);
      
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: result.text || "Direct help: Call 093516 65165.",
        groundingLinks: result.links
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', text: "Service error. Please call 093516 65165." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-6 left-6 z-[60] font-sans">
      {/* Chat Window */}
      {isOpen && (
        <div className="absolute bottom-20 left-0 w-[340px] md:w-[380px] h-[550px] bg-white rounded-[32px] shadow-[0_40px_100px_-20px_rgba(4,47,46,0.2)] flex flex-col overflow-hidden border border-teal-50 animate-in slide-in-from-bottom-6 duration-500">
          {/* Header */}
          <div className="bg-teal-950 px-8 py-6 text-white flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center shadow-lg">
                <i className="fas fa-bolt-lightning text-sm"></i>
              </div>
              <div>
                <span className="font-black text-sm tracking-tight block">Clinical Concierge</span>
                <span className="text-[9px] text-teal-400 font-black uppercase tracking-widest">Instant Support</span>
              </div>
            </div>
          </div>

          {/* Quick Actions Bar */}
          <div className="bg-teal-50 border-b overflow-x-auto whitespace-nowrap px-6 py-4 scrollbar-hide flex space-x-3">
            {QUICK_QUERIES.map((q, i) => (
              <button 
                key={i} 
                onClick={() => handleSend(q)}
                className="bg-white text-teal-950 text-[10px] font-black uppercase tracking-widest px-5 py-2.5 rounded-full border border-teal-100 hover:border-teal-500 hover:text-teal-600 transition-all shadow-sm"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Chat area */}
          <div ref={scrollRef} className="flex-grow overflow-y-auto p-6 space-y-6 bg-white scrollbar-hide">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-[24px] px-6 py-4 text-sm font-medium ${
                  msg.role === 'user' 
                  ? 'bg-teal-600 text-white shadow-lg shadow-teal-100' 
                  : 'bg-teal-50 text-teal-950 border border-teal-100'
                }`}>
                  <p className="leading-relaxed">{msg.text}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="p-6 bg-teal-50 border-t border-teal-100">
            <div className="flex items-center space-x-3 bg-white rounded-2xl px-5 py-2 shadow-inner border border-teal-100">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask us anything..."
                className="flex-grow bg-transparent border-none py-3 focus:ring-0 text-sm font-bold text-teal-950 placeholder:text-teal-300"
              />
              <button 
                onClick={() => handleSend()}
                className="w-10 h-10 bg-teal-950 text-white rounded-xl flex items-center justify-center hover:bg-teal-600 transition-all shadow-md"
              >
                <i className="fas fa-arrow-up-long text-xs"></i>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-teal-950 text-white rounded-[24px] shadow-2xl flex items-center justify-center hover:bg-teal-600 hover:-translate-y-2 transition-all active:scale-95 group relative overflow-hidden"
      >
        <i className={`fas ${isOpen ? 'fa-chevron-down' : 'fa-bolt-lightning'} text-2xl relative z-10 transition-transform`}></i>
      </button>
    </div>
  );
};

export default AutoAnswerWidget;
