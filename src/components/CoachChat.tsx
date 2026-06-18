import { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  User, 
  Send, 
  BookOpen,
  HelpCircle,
  TrendingDown
} from 'lucide-react';
import { ChatMessage, UserProfile } from '../types';

interface CoachChatProps {
  currentMonthlyFootprint: number;
  user: UserProfile;
}

export default function CoachChat({ currentMonthlyFootprint, user }: CoachChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'ai',
      text: `Hello ${user.name}! I am Coach Aero, your AI Sustainability Coach. 🌲\n\nYour current monthly carbon footprint stands around **${currentMonthlyFootprint} kg CO2/month**. \n\nI'm here to analyze your trends, answer your climate questions, and recommend realistic weekly missions to help lower that total.\n\nHow can I assist you with your carbon footprint goals today? Try one of the quick options below!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const presets = [
    { text: "Give me 3 transportation reduction tips.", label: "Car Reduction Tech" },
    { text: "Explain the carbon math behind vegan eating.", label: "Diet Physics" },
    { text: "Draft a custom monthly household energy goal.", label: "Home energy efficiency" },
  ];

  // Auto-scroll to bottom of chats
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].slice(-10), // send last 10 messages for context
          currentFootprint: currentMonthlyFootprint,
          username: user.name,
        }),
      });

      if (!response.ok) {
        throw new Error('Chat service encountered an error.');
      }

      const data = await response.json();
      
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      // Fallback response
      const fallbackMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'ai',
        text: "I experienced brief latency in my climate core, but remember: making small choices like doing laundry on cold wash saves substantial energy per load!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const formatText = (text: string) => {
    // Basic formatting helper for bold text and bullets
    return text.split('\n').map((line, idx) => {
      const content = line;
      const boldRegex = /\*\*(.*?)\*\*/g;
      const isBullet = content.trim().startsWith('•') || content.trim().startsWith('* ') || content.trim().startsWith('-');
      
      if (isBullet) {
        const itemText = content.replace(/^[•*\s-]+/, '').trim();
        return (
          <li key={idx} className="ml-4 list-disc text-xs text-gray-700 dark:text-zinc-300 leading-relaxed mb-1">
            <span dangerouslySetInnerHTML={{ __html: itemText.replace(boldRegex, '<strong>$1</strong>') }} />
          </li>
        );
      }
      
      return (
        <p key={idx} className="text-xs text-gray-750 dark:text-zinc-300 leading-relaxed mb-2 font-medium">
          <span dangerouslySetInnerHTML={{ __html: content.replace(boldRegex, '<strong>$1</strong>') }} />
        </p>
      );
    });
  };

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto flex flex-col h-[calc(100vh-120px)] lg:h-[calc(100vh-60px)]" id="coach-chat-view">
      {/* Header */}
      <div className="border-b border-gray-150 dark:border-zinc-800 pb-4 flex items-center justify-between flex-shrink-0 text-left">
        <div>
          <h2 className="text-3xl font-sans font-black tracking-tight text-gray-900 dark:text-white mb-1 flex items-center gap-2">
            <Bot className="w-8 h-8 text-emerald-605 dark:text-emerald-400" />
            Aero AI Climate Coach
          </h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400 font-medium">
            Intelligent sustainability consulting. Ask Aero about reduction formulas, home energy logs, or green food offsets.
          </p>
        </div>

        {/* Live indicators */}
        <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 px-3 py-1.5 rounded-xl text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          AERO ENGINE ONLINE
        </div>
      </div>

      {/* Main chat terminal */}
      <div className="flex-1 min-h-0 bg-white dark:bg-zinc-900/45 border border-gray-150 dark:border-zinc-800/85 rounded-3xl mt-6 flex flex-col overflow-hidden relative shadow-sm">
        
        {/* Background ambient lighting */}
        <div className="absolute -top-32 -right-32 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Scrollable messages arena */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg) => {
            const isAI = msg.sender === 'ai';
            return (
              <div 
                key={msg.id}
                className={`flex gap-3 max-w-3xl ${isAI ? 'mr-auto text-left' : 'ml-auto flex-row-reverse text-right'}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  isAI ? 'bg-gray-50 dark:bg-zinc-950 border border-gray-150 dark:border-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'bg-emerald-500 text-white'
                }`}>
                  {isAI ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                {/* Message Body */}
                <div className={`rounded-2xl p-4 border max-w-[90%] ${
                  isAI 
                    ? 'bg-gray-50 dark:bg-zinc-950/60 border-gray-100 dark:border-zinc-850 text-gray-800 dark:text-zinc-200 rounded-tl-none text-left' 
                    : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100/50 dark:border-emerald-900/30 text-emerald-950 dark:text-emerald-100 rounded-tr-none text-left'
                }`}>
                  <div className="flex items-center gap-2 mb-1.5 justify-between">
                    <span className="text-[10px] font-mono text-gray-400 dark:text-zinc-550 uppercase tracking-widest font-black">
                      {isAI ? 'Aero AI Coach' : user.name}
                    </span>
                    <span className="text-[9px] font-mono text-gray-400 dark:text-zinc-500">
                      {msg.timestamp}
                    </span>
                  </div>

                  {/* Scientific text format with bold tags and lists support */}
                  <div className="mt-2 space-y-1">
                    {formatText(msg.text)}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex gap-3 mr-auto text-left">
              <div className="w-8 h-8 rounded-xl bg-gray-50 dark:bg-zinc-950 border border-gray-150 dark:border-zinc-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm">
                <Bot className="w-4 h-4 animate-bounce" />
              </div>
              <div className="bg-gray-50 dark:bg-zinc-950/60 border border-gray-100 dark:border-zinc-850 rounded-2xl rounded-tl-none p-4 text-xs text-gray-500 dark:text-zinc-400 font-mono font-bold">
                Aero AI is mapping carbon coefficients...
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>

        {/* Suggestion presets tray */}
        <div className="bg-gray-50 dark:bg-zinc-950 border-t border-gray-100 dark:border-zinc-850 px-6 py-3 flex gap-2 overflow-x-auto select-none flex-shrink-0 scrollbar-none">
          {presets.map((preset, index) => (
            <button
              key={index}
              onClick={() => handleSendMessage(preset.text)}
              className="px-3 py-2 rounded-lg border border-gray-150 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-gray-700 dark:text-zinc-300 text-xs hover:border-emerald-500 hover:text-emerald-700 hover:bg-emerald-50/50 dark:hover:border-emerald-400 dark:hover:text-emerald-400 dark:hover:bg-emerald-950/20 transition-all font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {preset.label}
            </button>
          ))}
        </div>

        {/* Input Text Box Bar */}
        <div className="p-4 bg-gray-50 dark:bg-zinc-950 border-t border-gray-150 dark:border-zinc-855 flex-shrink-0 flex items-center gap-3">
          <input
            id="coach-chat-input"
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputVal)}
            placeholder="Ask Aero sustainable questions: 'how does electric vehicle efficiency scale?'..."
            className="flex-1 bg-white dark:bg-zinc-900 border border-gray-250 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-zinc-505 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-sans"
          />
          <button
            id="coach-chat-send-btn"
            disabled={!inputVal.trim() || isTyping}
            onClick={() => handleSendMessage(inputVal)}
            className="w-12 h-12 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center disabled:opacity-50 transition-all cursor-pointer shadow-sm hover:shadow-md"
          >
            <Send className="w-5 h-5 pointer-events-none" />
          </button>
        </div>

      </div>
    </div>
  );
}
