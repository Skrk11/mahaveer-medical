
import React, { useState, useRef, useEffect } from 'react';
import { GeminiService, encodePCM, decodePCM, convertToAudioBuffer } from '../services/geminiService';
import { AuthService } from '../services/authService';
import { AI_TAB, ChatMessage, User } from '../types';

interface AIHubProps {
  currentUser: User | null;
  onOpenAuth: () => void;
}

const AIHub: React.FC<AIHubProps> = ({ currentUser, onOpenAuth }) => {
  const [activeTab, setActiveTab] = useState<AI_TAB>(AI_TAB.CHAT);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { role: 'model', text: '🎯 **DIRECT ANSWER**: I am your Clinical AI at Mahaveer Medical.\n📋 **QUALIFIED HIGHLIGHTS**:\n• Expert medicine verification\n• Prescription analysis\n• Scientific wellness guidance' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [generatedMedia, setGeneratedMedia] = useState<string | null>(null);
  const [lastScanAnalysis, setLastScanAnalysis] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const [isLiveActive, setIsLiveActive] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sessionRef = useRef<any>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  const [isTranscribing, setIsTranscribing] = useState(false);
  const transcriptionSessionRef = useRef<any>(null);
  const transcriptionAudioContextRef = useRef<AudioContext | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isLiveActive, isLoading]);

  const toggleTranscription = async () => {
    if (isTranscribing) { stopTranscription(); return; }
    try {
      setIsTranscribing(true);
      transcriptionAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = transcriptionAudioContextRef.current.createMediaStreamSource(stream);
      const scriptProcessor = transcriptionAudioContextRef.current.createScriptProcessor(4096, 1, 1);
      const sessionPromise = GeminiService.startTranscription({
        onTranscription: (text) => {
          setInput(prev => {
            const trimmed = prev.trim();
            return trimmed ? `${trimmed} ${text}` : text;
          });
        }
      });
      scriptProcessor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmBase64 = encodePCM(inputData);
        sessionPromise.then(session => {
          transcriptionSessionRef.current = session;
          session.sendRealtimeInput({ media: { data: pcmBase64, mimeType: 'audio/pcm;rate=16000' } });
        });
      };
      source.connect(scriptProcessor);
      scriptProcessor.connect(transcriptionAudioContextRef.current.destination);
    } catch (err) {
      console.error(err);
      setIsTranscribing(false);
    }
  };

  const stopTranscription = () => {
    setIsTranscribing(false);
    if (transcriptionSessionRef.current) { transcriptionSessionRef.current.close(); transcriptionSessionRef.current = null; }
    if (transcriptionAudioContextRef.current) { transcriptionAudioContextRef.current.close(); transcriptionAudioContextRef.current = null; }
  };

  const toggleLiveDoctor = async () => {
    if (isLiveActive) { stopLiveDoctor(); return; }
    try {
      setIsLiveActive(true);
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = audioContextRef.current.createMediaStreamSource(stream);
      const scriptProcessor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
      const sessionPromise = GeminiService.connectToDoctor({
        onAudioChunk: async (base64) => {
          if (!outputContextRef.current) return;
          const ctx = outputContextRef.current;
          nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
          const buffer = await convertToAudioBuffer(decodePCM(base64), ctx);
          const audioSource = ctx.createBufferSource();
          audioSource.buffer = buffer;
          audioSource.connect(ctx.destination);
          audioSource.start(nextStartTimeRef.current);
          nextStartTimeRef.current += buffer.duration;
          sourcesRef.current.add(audioSource);
          audioSource.onended = () => sourcesRef.current.delete(audioSource);
        },
        onInterrupted: () => {
          sourcesRef.current.forEach(s => s.stop());
          sourcesRef.current.clear();
          nextStartTimeRef.current = 0;
        },
        onTranscription: (text, isInput) => console.debug(text)
      });
      scriptProcessor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmBase64 = encodePCM(inputData);
        sessionPromise.then(session => {
          sessionRef.current = session;
          session.sendRealtimeInput({ media: { data: pcmBase64, mimeType: 'audio/pcm;rate=16000' } });
        });
      };
      source.connect(scriptProcessor);
      scriptProcessor.connect(audioContextRef.current.destination);
    } catch (err) {
      console.error(err);
      setIsLiveActive(false);
    }
  };

  const stopLiveDoctor = () => {
    setIsLiveActive(false);
    if (sessionRef.current) { sessionRef.current.close(); sessionRef.current = null; }
    if (audioContextRef.current) { audioContextRef.current.close(); audioContextRef.current = null; }
    if (outputContextRef.current) { outputContextRef.current.close(); outputContextRef.current = null; }
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
  };

  const handleSendMessage = async () => {
    if (!input.trim() && !imageFile) return;
    if (isTranscribing) stopTranscription();
    const userMsg = input;
    const currentImg = imageFile;
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg || (currentImg ? '[Analyzed Image]' : '') }]);
    setInput('');
    setIsLoading(true);
    setIsSaved(false);
    try {
      let result;
      if (currentImg) {
        const analysis = await GeminiService.analyzeImage(currentImg.split(',')[1], userMsg || "Identify this medicine and provide instructions.");
        result = { text: analysis };
        setLastScanAnalysis(analysis);
        setImageFile(null);
      } else {
        result = await GeminiService.conciergeChat(userMsg, chatHistory.map(h => ({ role: h.role, text: h.text })));
      }
      setChatHistory(prev => [...prev, { 
        role: 'model', 
        text: result.text || "Direct help unavailable.",
        groundingLinks: (result as any).links 
      }]);
    } catch (error) {
      setChatHistory(prev => [...prev, { role: 'model', text: "• Connection error.\n• Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePrescription = () => {
    if (!currentUser) { onOpenAuth(); return; }
    if (lastScanAnalysis && chatHistory.length > 0) {
      AuthService.savePrescription(currentUser.id, "https://picsum.photos/seed/rx/400/300", lastScanAnalysis);
      setIsSaved(true);
    }
  };

  const handleGenerate = async (type: 'image' | 'video') => {
    if (!input.trim()) return;
    setIsLoading(true);
    try {
      if (type === 'image') {
        const url = await GeminiService.generateImage(input);
        setGeneratedMedia(url);
      } else {
        if (typeof (window as any).aistudio !== 'undefined') {
          const hasKey = await (window as any).aistudio.hasSelectedApiKey();
          if (!hasKey) await (window as any).aistudio.openSelectKey();
        }
        const url = await GeminiService.generateVideo(input);
        setGeneratedMedia(url);
      }
    } catch (error) {
      alert("Media synthesis failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pb-12">
      <div className="text-center mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
        <span className="bg-teal-50 text-teal-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-3 inline-block border border-teal-100">
          Clinical Expert System
        </span>
        <h2 className="text-4xl md:text-5xl font-black text-teal-950 mb-2 tracking-tighter">Clinical Intelligence</h2>
        <p className="text-sm text-teal-600/60 font-medium">Qualified medical insights in minimal format.</p>
      </div>

      <div className="bg-white rounded-[40px] shadow-2xl overflow-hidden border border-teal-50 flex flex-col md:flex-row min-h-[500px] md:min-h-[550px] relative">
        
        {isLiveActive && (
          <div className="fixed inset-0 z-[150] bg-teal-950/98 backdrop-blur-3xl flex flex-col items-center justify-center text-white animate-in fade-in duration-500">
            <div className="w-32 h-32 bg-teal-500 rounded-full flex items-center justify-center pulse-medical mb-8">
              <i className="fas fa-bolt-lightning text-white text-4xl"></i>
            </div>
            <h3 className="text-3xl font-black mb-10 tracking-tighter">Live Clinical Voice</h3>
            <button onClick={stopLiveDoctor} className="bg-white text-teal-950 px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all active:scale-95">
              End Call
            </button>
          </div>
        )}

        <div className="md:w-60 bg-teal-50/40 border-r border-teal-50 p-6 flex flex-col space-y-2">
          {[
            { id: AI_TAB.CHAT, icon: 'fa-brain', label: 'Consult' },
            { id: AI_TAB.VISION, icon: 'fa-eye', label: 'Scanner' },
            { id: AI_TAB.CREATE, icon: 'fa-palette', label: 'Wellness Art' },
            { id: AI_TAB.VEO, icon: 'fa-video', label: 'Tutorials' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setGeneratedMedia(null); setLastScanAnalysis(null); setIsSaved(false); }}
              className={`text-left p-4 rounded-2xl transition-all duration-300 flex items-center space-x-4 ${
                activeTab === tab.id ? 'bg-white shadow-md text-teal-950 translate-x-1 border-l-4 border-teal-500' : 'text-teal-400 hover:bg-white/50'
              }`}
            >
              <i className={`fas ${tab.icon} text-sm`}></i>
              <p className="font-black text-[10px] uppercase tracking-widest">{tab.label}</p>
            </button>
          ))}
          <div className="mt-auto p-4 bg-white/50 rounded-2xl border border-teal-100">
            <p className="text-[9px] text-teal-600 font-black uppercase tracking-widest">Safe & Secured</p>
          </div>
        </div>

        <div className="flex-grow flex flex-col bg-white">
          {(activeTab === AI_TAB.CHAT || activeTab === AI_TAB.VISION) && (
            <div className="flex-grow flex flex-col p-6 md:p-8 h-full">
              <div ref={scrollRef} className="flex-grow overflow-y-auto space-y-4 mb-4 max-h-[300px] md:max-h-[350px] pr-2 scrollbar-hide">
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-[24px] px-5 py-4 border ${
                      msg.role === 'user' ? 'bg-teal-950 text-white border-teal-900' : 'bg-teal-50/50 text-teal-950 border-teal-100 shadow-sm'
                    }`}>
                      <div className="text-sm font-medium leading-relaxed whitespace-pre-wrap message-content">
                        {msg.text.split('\n').map((line, lidx) => (
                          <div key={lidx} className={line.startsWith('•') ? 'ml-2' : ''}>
                            {line}
                          </div>
                        ))}
                      </div>
                      
                      {msg.role === 'model' && msg.groundingLinks && (
                        <div className="mt-3 pt-3 border-t border-teal-100/50 flex flex-wrap gap-2">
                          {msg.groundingLinks.map((link, idx) => (
                            <a key={idx} href={link.web?.uri || link.maps?.uri} target="_blank" className="text-[8px] bg-white px-2 py-1 rounded-full text-teal-600 font-black uppercase border border-teal-100">
                              {link.web?.title || 'Ref'}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-teal-50/50 rounded-full px-4 py-2 flex space-x-1 animate-pulse">
                      <div className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-auto space-y-3">
                {activeTab === AI_TAB.CHAT && (
                  <button onClick={toggleLiveDoctor} className="w-full bg-teal-600 text-white py-3 rounded-2xl font-black text-[9px] uppercase tracking-widest shadow-lg flex items-center justify-center space-x-3 active:scale-95 transition-all">
                    <i className="fas fa-microphone-lines"></i>
                    <span>Start Voice Consultation</span>
                  </button>
                )}

                <div className="flex items-center space-x-2 bg-teal-50/50 p-1.5 rounded-2xl border border-teal-100">
                  <button onClick={toggleTranscription} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isTranscribing ? 'bg-red-500 text-white animate-pulse' : 'bg-teal-100 text-teal-600'}`}>
                    <i className={`fas ${isTranscribing ? 'fa-microphone-slash' : 'fa-microphone'}`}></i>
                  </button>
                  <input 
                    type="text" value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder={isTranscribing ? "Voice input active..." : "Clinical query (e.g., 'Pan-D usage')..."}
                    className="flex-grow bg-transparent border-none px-2 py-2 focus:ring-0 text-sm font-bold text-teal-950 placeholder:text-teal-300"
                  />
                  <button onClick={handleSendMessage} disabled={isLoading || (!input.trim() && !imageFile)} className="bg-teal-950 text-white w-10 h-10 rounded-xl hover:bg-teal-700 transition-all flex items-center justify-center disabled:opacity-20">
                    <i className="fas fa-paper-plane"></i>
                  </button>
                </div>
              </div>
            </div>
          )}

          {(activeTab === AI_TAB.CREATE || activeTab === AI_TAB.VEO) && (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-lab-grid">
              {!generatedMedia ? (
                <div className="max-w-sm w-full animate-in zoom-in-95 duration-500">
                  <h3 className="text-xl font-black text-teal-950 mb-4 tracking-tighter uppercase">{activeTab === AI_TAB.VEO ? 'Health Tutorial Gen' : 'Wellness Art'}</h3>
                  <textarea 
                    value={input} onChange={(e) => setInput(e.target.value)}
                    placeholder="Describe clinical visual (e.g., 'Stomach acid mechanism')..."
                    className="w-full bg-teal-50/50 border border-teal-100 rounded-2xl px-5 py-4 focus:ring-1 focus:ring-teal-500 h-28 resize-none font-bold text-teal-950 mb-4"
                  />
                  <button onClick={() => handleGenerate(activeTab === AI_TAB.VEO ? 'video' : 'image')} disabled={isLoading || !input.trim()} className="w-full bg-teal-950 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95 disabled:opacity-30 transition-all">
                    {isLoading ? 'Processing...' : 'Generate Clinical Visualization'}
                  </button>
                </div>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center animate-in fade-in duration-700">
                  <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-teal-50 w-full max-w-sm">
                    {activeTab === AI_TAB.CREATE ? <img src={generatedMedia} className="w-full" /> : <video src={generatedMedia} controls autoPlay className="w-full" />}
                  </div>
                  <button onClick={() => setGeneratedMedia(null)} className="mt-4 px-6 py-2 bg-teal-950 text-white rounded-full font-black text-[9px] uppercase tracking-widest">Create New</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIHub;
