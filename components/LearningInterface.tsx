
import React, { useState, useEffect, useRef } from 'react';
import { Course, ChatMessage } from '../types';
import { getAIResponse, generateSpeech } from '../services/geminiService';

interface LearningInterfaceProps {
  course: Course;
  onExit: () => void;
}

function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const LearningInterface: React.FC<LearningInterfaceProps> = ({ course, onExit }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVoiceLoading, setIsVoiceLoading] = useState(false);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [autoPlay, setAutoPlay] = useState(true);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    const welcome = `Bonjour ! Je suis ${course.expertName}. Ravi de vous accompagner pour cette session sur "${course.title}". C'est une formation conçue pour être pratique et interactive. Êtes-vous prêt à commencer par une petite introduction ?`;
    setMessages([{ role: 'model', content: welcome }]);
    
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [course]);

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (autoPlay && lastMessage && lastMessage.role === 'model') {
      const timer = setTimeout(() => {
        speakMessage(lastMessage.content, messages.length - 1);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [messages.length, autoPlay]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isVoiceLoading]);

  const stopAudio = () => {
    if (currentSourceRef.current) {
      try {
        currentSourceRef.current.stop();
      } catch (e) {}
      currentSourceRef.current = null;
    }
    setPlayingIndex(null);
  };

  const speakMessage = async (text: string, index: number) => {
    if (playingIndex === index) {
      stopAudio();
      return;
    }

    stopAudio();
    setIsVoiceLoading(true);
    
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      const base64Audio = await generateSpeech(text);
      const audioData = decodeBase64(base64Audio);
      const audioBuffer = await decodeAudioData(audioData, audioContextRef.current, 24000, 1);
      
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      
      setIsVoiceLoading(false);
      setPlayingIndex(index);

      source.onended = () => {
        setPlayingIndex(null);
      };
      
      currentSourceRef.current = source;
      source.start();
    } catch (error) {
      console.error("Playback error:", error);
      setIsVoiceLoading(false);
      setPlayingIndex(null);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    stopAudio();

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const response = await getAIResponse(course, [...messages, { role: 'user', content: userMsg }], userMsg);
      setMessages(prev => [...prev, { role: 'model', content: response }]);
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-[#0a0f1a] flex flex-col">
      <header className="glass-card px-6 py-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-4">
          <button onClick={onExit} className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors text-white font-bold">✕</button>
          <div className="hidden sm:block">
            <h2 className="text-sm font-bold text-white">{course.title}</h2>
            <div className="flex items-center gap-2">
              <span className={`w-1.5 h-1.5 rounded-full ${playingIndex !== null ? 'bg-green-500 animate-ping' : 'bg-blue-500'}`}></span>
              <span className="text-[10px] uppercase font-bold text-slate-500">
                {playingIndex !== null ? 'Lecture en cours...' : 'Prêt pour l\'apprentissage'}
              </span>
            </div>
          </div>
        </div>

        <button 
          onClick={() => {
            const newAuto = !autoPlay;
            setAutoPlay(newAuto);
            if (!newAuto) stopAudio();
          }}
          className={`flex items-center gap-3 px-6 py-2.5 rounded-2xl border transition-all ${autoPlay ? 'bg-blue-600/20 border-blue-500/40 text-blue-400' : 'bg-slate-800 border-white/10 text-slate-500'}`}
        >
          <span className="text-xs font-black uppercase tracking-widest hidden xs:block">
            {autoPlay ? 'Audio Automatique' : 'Audio Désactivé'}
          </span>
          <span className="text-xl">{autoPlay ? '🔊' : '🔇'}</span>
        </button>
      </header>

      <div ref={scrollRef} className="flex-grow overflow-y-auto p-6 space-y-8 max-w-4xl mx-auto w-full scroll-smooth">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`relative group max-w-[85%] rounded-3xl p-6 shadow-2xl transition-all ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'glass-card border border-white/10 text-slate-200 rounded-tl-none'}`}>
              {msg.role === 'model' && (
                <button 
                  onClick={() => speakMessage(msg.content, idx)}
                  className={`absolute -right-14 top-2 w-10 h-10 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center transition-all ${playingIndex === idx ? 'text-blue-400 scale-125 shadow-lg shadow-blue-500/30' : 'text-slate-500 opacity-0 group-hover:opacity-100 hover:text-blue-300'}`}
                >
                  {playingIndex === idx ? (
                    <span className="flex gap-0.5">
                      <span className="w-0.5 h-3 bg-blue-400 animate-[bounce_0.6s_infinite]"></span>
                      <span className="w-0.5 h-4 bg-blue-400 animate-[bounce_0.8s_infinite]"></span>
                      <span className="w-0.5 h-2 bg-blue-400 animate-[bounce_1s_infinite]"></span>
                    </span>
                  ) : '🔈'}
                </button>
              )}
              <div className="prose prose-invert max-w-none text-base sm:text-lg leading-relaxed">
                {msg.content.split('\n').map((line, i) => (
                  <p key={i} className={i > 0 ? 'mt-4' : ''}>{line}</p>
                ))}
              </div>
            </div>
          </div>
        ))}
        
        {(isLoading || isVoiceLoading) && (
          <div className="flex justify-start">
            <div className="glass-card border border-white/10 p-5 rounded-3xl rounded-tl-none flex gap-3 items-center">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                {isLoading ? 'Votre mentor réfléchit...' : 'Génération de la voix...'}
              </span>
            </div>
          </div>
        )}
        <div className="h-10"></div>
      </div>

      <footer className="p-6 bg-[#0a0f1a] border-t border-white/10 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
        <div className="max-w-4xl mx-auto flex gap-4">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Échangez avec votre mentor IA..."
            className="flex-grow bg-slate-800/40 border border-slate-700/50 rounded-2xl px-6 py-5 text-base focus:outline-none focus:border-blue-500/50 focus:bg-slate-800/60 transition-all text-white placeholder:text-slate-600 shadow-inner"
          />
          <button 
            onClick={handleSend} 
            disabled={isLoading || !input.trim()} 
            className="px-10 py-5 nova-gradient-bg rounded-2xl font-black text-sm text-white hover:scale-105 transition-all active:scale-95 disabled:opacity-50 shadow-xl shadow-blue-500/20"
          >
            ENVOYER
          </button>
        </div>
      </footer>
    </div>
  );
};
