import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, AIContext } from '../types';
import { geminiService } from '../services/geminiService';
import { Send, X, Bot, Sparkles, Loader2, Mic, MicOff, Volume2, Globe, ExternalLink, ChevronDown, Trash2 } from 'lucide-react';

interface AIAssistantProps {
  context: AIContext;
  isOpen?: boolean;
  onClose?: () => void;
  onOpen?: () => void;
  mode?: 'widget' | 'page';
}

// Add type definition for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
    webkitAudioContext: any;
  }
}

// Audio Decode Helper Functions
function decode(base64: string) {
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

const STORAGE_KEY = 'edubridge_chat_history';
const DEFAULT_MESSAGE: ChatMessage = { 
  id: '1', 
  role: 'model', 
  text: 'Hi! I\'m EduBridge AI. How can I help you learn today?' 
};

const AIAssistant: React.FC<AIAssistantProps> = ({ context, isOpen, onClose, onOpen, mode = 'widget' }) => {
  // Initialize from localStorage or default
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error("Failed to parse chat history", e);
        }
      }
    }
    return [DEFAULT_MESSAGE];
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const hasInitializedChat = useRef(false);

  // Save to localStorage whenever messages change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  // Restore chat context to Gemini Service on open/init
  useEffect(() => {
    if ((mode === 'page' || (mode === 'widget' && isOpen)) && !hasInitializedChat.current) {
      // If we have messages other than default, sync them to the service history
      const historyToRestore = messages
        .filter(m => m.id !== '1') // Exclude the default welcome message
        .map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        }));

      if (historyToRestore.length > 0) {
        geminiService.setHistory(historyToRestore);
      } else {
        geminiService.resetChat();
      }
      
      hasInitializedChat.current = true;
    }
  }, [mode, isOpen, messages]); // messages dependency ensures we have the loaded ones, but logic runs once due to ref

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
    // Autofocus only if open (widget) or page mode
    if ((mode === 'page' || (mode === 'widget' && isOpen)) && !isListening) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [messages, isOpen, isListening, mode]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev + (prev ? ' ' : '') + transcript);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const handleClearChat = () => {
    if (window.confirm("Are you sure you want to clear the chat history?")) {
      setMessages([DEFAULT_MESSAGE]);
      localStorage.removeItem(STORAGE_KEY);
      geminiService.resetChat();
    }
  };

  const handlePlayAudio = async (text: string, messageId: string) => {
    // Stop current playback if any
    if (currentSourceRef.current) {
      currentSourceRef.current.stop();
      currentSourceRef.current = null;
      setPlayingMessageId(null);
      
      // If clicking same message, just stop
      if (playingMessageId === messageId) return;
    }

    setPlayingMessageId(messageId);

    try {
      const base64Audio = await geminiService.generateSpeech(text);
      if (!base64Audio) return;

      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
      }
      
      const audioCtx = audioContextRef.current;
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      const audioBuffer = await decodeAudioData(
        decode(base64Audio),
        audioCtx,
        24000,
        1
      );

      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioCtx.destination);
      source.onended = () => setPlayingMessageId(null);
      source.start();
      currentSourceRef.current = source;

    } catch (e) {
      console.error("Audio Playback Error", e);
      setPlayingMessageId(null);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await geminiService.sendMessage(userMsg.text, context);
      
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        sources: response.sources
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "Sorry, I'm having trouble connecting right now."
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // WIDGET MODE: Closed state render (Floating Action Button)
  if (mode === 'widget' && !isOpen) {
    return (
      <button 
        onClick={onOpen}
        // Moved bottom position up to accommodate bottom nav (usually ~64px high)
        className="fixed bottom-20 right-4 w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full shadow-lg hover:shadow-xl transition-all active:scale-95 flex items-center justify-center text-white z-50 group"
        aria-label="Open AI Assistant"
      >
        <Sparkles className="w-6 h-6 group-hover:rotate-12 transition-transform" />
      </button>
    );
  }

  // Common inner content
  const renderContent = () => (
    <>
      {/* Header */}
      <div className={`p-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex justify-between items-center shadow-md shrink-0 ${mode === 'page' ? 'rounded-t-2xl md:rounded-t-none' : ''}`}>
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5" />
          <div>
            <h3 className="font-bold text-sm">EduBridge AI</h3>
            <p className="text-[10px] text-blue-100 flex items-center gap-1 opacity-90">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
              Gemini Live
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={handleClearChat} 
            className="p-1.5 hover:bg-white/20 rounded-full transition-colors text-white/80 hover:text-white"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          {mode === 'widget' && onClose && (
            <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
              <ChevronDown className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-slate-50 scrollbar-hide">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} w-full`}>
               <div 
                className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-sm relative group ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                }`}
              >
                <div className="whitespace-pre-wrap font-sans leading-relaxed">
                  {msg.text}
                </div>

                {/* TTS Button for Model Messages */}
                {msg.role === 'model' && (
                  <button 
                    onClick={() => handlePlayAudio(msg.text, msg.id)}
                    className={`absolute -right-8 top-1 p-1.5 rounded-full transition-colors opacity-100 ${
                      playingMessageId === msg.id ? 'text-blue-600 bg-blue-100' : 'text-slate-300 hover:text-blue-600'
                    }`}
                    title="Read Aloud"
                  >
                    {playingMessageId === msg.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>
            
            {/* Grounding Sources */}
            {msg.sources && msg.sources.length > 0 && (
              <div className="mt-1 ml-1 max-w-[85%]">
                <div className="flex flex-wrap gap-2">
                   {msg.sources.map((source, idx) => (
                     <a 
                       key={idx} 
                       href={source.uri} 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="flex items-center gap-1 text-[10px] bg-white border border-slate-200 px-2 py-1 rounded-md text-blue-600 hover:bg-blue-50 transition-colors shadow-sm"
                     >
                       <Globe size={10} /> {source.title.substring(0, 15)}...
                     </a>
                   ))}
                </div>
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-3 shadow-sm">
               <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 bg-white border-t border-slate-100">
        <div className="relative flex items-center gap-2">
           <button
            onClick={toggleListening}
            className={`p-2.5 rounded-full transition-colors shrink-0 ${
              isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 active:bg-slate-200'
            }`}
            title="Voice Input"
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isListening ? "Listening..." : "Message AI..."}
            className="w-full pl-4 pr-10 py-2.5 bg-slate-100 border-none rounded-full focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-1 p-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  );

  if (mode === 'page') {
    return (
      <div className="h-[calc(100vh-9rem)] flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in">
        {renderContent()}
      </div>
    );
  }

  // Widget Mode (Full screen overlay on mobile usually better, but keeping as bottom sheet style)
  return (
    <div className="fixed bottom-[4.5rem] right-2 left-2 sm:right-4 sm:left-auto sm:w-96 h-[60vh] sm:h-[600px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col z-50 animate-fade-in-up overflow-hidden">
      {renderContent()}
    </div>
  );
};

export default AIAssistant;