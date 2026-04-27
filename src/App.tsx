/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCcw, 
  MessageSquare,
  Smile,
  Frown,
  Meh,
  Target
} from 'lucide-react';
import { getSnowResponse, Mood, type SimulationResponse } from './services/geminiService';

interface Message {
  role: 'user' | 'model';
  text: string;
  mood?: Mood;
  options?: string[];
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      mood: Mood.STRESSED,
      text: "Look, I’m doing the best I can. It’s been a crazy morning and the system just... it froze. If you’re here to complain about the wait, I really don't have time.",
      options: [
        "I understand it's busy, but I noticed a double charge.",
        "You seem stressed, how can I help clarify this?",
        "You charged me twice! Fix this immediately."
      ]
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [result, setResult] = useState<SimulationResponse | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading || isComplete) return;

    const userMessage: Message = { role: 'user', text };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    const history = messages.concat(userMessage).map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const response = await getSnowResponse(history);
    
    setMessages(prev => [...prev, {
      role: 'model',
      text: response.message,
      mood: response.mood,
      options: response.options
    }]);

    if (response.isSuccess) {
      setIsComplete(true);
      setResult(response);
    }
    
    setIsLoading(false);
  };

  const getMoodIcon = (mood?: Mood) => {
    switch (mood) {
      case Mood.APPRECIATIVE: return <Smile className="w-4 h-4 text-green-500" />;
      case Mood.GUARDED: return <Frown className="w-4 h-4 text-amber-500" />;
      default: return <Meh className="w-4 h-4 text-slate-400" />;
    }
  };

  const getMoodText = (mood?: Mood) => {
    switch (mood) {
      case Mood.APPRECIATIVE: return "Appreciative";
      case Mood.GUARDED: return "Guarded";
      default: return "Stressed";
    }
  };

  return (
    <div className="h-screen flex flex-col font-sans overflow-hidden bg-slate-50">
      {/* Header */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-sm">S</div>
          <h1 className="text-lg font-semibold tracking-tight">Simulator <span className="text-slate-400 font-normal">/ Conflict Resolution</span></h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isComplete ? 'bg-emerald-500' : 'bg-orange-500 animate-pulse'}`}></div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">
              {isComplete ? 'Session Complete' : 'Session Active'}
            </span>
          </div>
          <div className="h-8 w-px bg-slate-200"></div>
          <div className="text-right">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Trainer ID</p>
            <p className="text-sm font-semibold text-slate-700">MOD-9942</p>
          </div>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-80 bg-white border-r border-slate-200 flex flex-col p-6 shrink-0">
          <section className="mb-8">
            <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-6">Persona Profile</h2>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-2xl shadow-inner">
                {messages[messages.length - 1]?.mood === Mood.APPRECIATIVE ? '😊' : messages[messages.length - 1]?.mood === Mood.GUARDED ? '🤨' : '😫'}
              </div>
              <div>
                <p className="font-bold text-slate-800">Snow</p>
                <p className="text-xs text-slate-500 font-medium tracking-tight">Cashier • 3 Years Exp.</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <p className="text-[11px] font-bold text-slate-400 uppercase mb-2 tracking-tight">Current State</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <motion.div 
                      className={`h-full ${messages[messages.length - 1]?.mood === Mood.APPRECIATIVE ? 'bg-emerald-500' : messages[messages.length - 1]?.mood === Mood.GUARDED ? 'bg-indigo-400' : 'bg-orange-400'}`}
                      initial={{ width: "75%" }}
                      animate={{ width: messages[messages.length - 1]?.mood === Mood.APPRECIATIVE ? "25%" : messages[messages.length - 1]?.mood === Mood.GUARDED ? "90%" : "75%" }}
                    />
                  </div>
                  <span className={`text-[10px] font-bold ${messages[messages.length - 1]?.mood === Mood.APPRECIATIVE ? 'text-emerald-600' : messages[messages.length - 1]?.mood === Mood.GUARDED ? 'text-indigo-600' : 'text-orange-600'}`}>
                    {getMoodText(messages[messages.length - 1]?.mood).toUpperCase()}
                  </span>
                </div>
              </div>
              
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <p className="text-[11px] font-bold text-slate-400 uppercase mb-1 tracking-tight">Primary Trigger</p>
                <p className="text-xs leading-relaxed text-slate-600 font-medium">
                  Systems lag causing long queues. Defensiveness regarding tech issues.
                </p>
              </div>
            </div>
          </section>

          <section className="mt-auto pt-6 border-t border-slate-100">
            <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">Learning Objectives</h2>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-xs text-slate-600 font-medium">
                <CheckCircle2 className={`w-3.5 h-3.5 mt-0.5 ${messages.length > 2 ? 'text-emerald-500' : 'text-slate-300'}`} />
                <span>Acknowledge environmental stress.</span>
              </li>
              <li className="flex items-start gap-2 text-xs text-slate-600 font-medium">
                <CheckCircle2 className={`w-3.5 h-3.5 mt-0.5 ${messages[messages.length-1]?.mood === Mood.APPRECIATIVE ? 'text-emerald-500' : 'text-slate-300'}`} />
                <span>Shift tone to cooperative solving.</span>
              </li>
              <li className="flex items-start gap-2 text-xs text-slate-600 font-medium">
                <CheckCircle2 className={`w-3.5 h-3.5 mt-0.5 ${isComplete ? 'text-emerald-500' : 'text-slate-300'}`} />
                <span>Provide clear resolution path.</span>
              </li>
            </ul>
          </section>
        </aside>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
          <div className="flex-1 p-8 overflow-y-auto space-y-6 chat-container">
            <AnimatePresence mode="popLayout">
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <span className={`text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest ${msg.role === 'user' ? 'mr-1' : 'ml-1'}`}>
                    {msg.role === 'user' ? 'You (Learner)' : `Snow (System)`}
                  </span>
                  <div className={`max-w-md p-4 rounded-2xl shadow-sm text-sm leading-relaxed font-medium transition-all duration-300 ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-tr-none' 
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none italic'
                  }`}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {isLoading && (
              <div className="flex gap-1.5 p-2 bg-white border border-slate-200 rounded-full w-fit shadow-sm">
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" />
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input & Suggestions */}
          <div className="bg-white border-t border-slate-200 p-6 shrink-0">
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="flex flex-wrap gap-2">
                {!isComplete && !isLoading && messages[messages.length - 1]?.options?.map((opt, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSend(opt)}
                    className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-full text-xs font-bold text-slate-600 transition-colors"
                  >
                    "{opt}"
                  </motion.button>
                ))}
              </div>
              
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSend(inputValue); }} 
                className="relative flex items-center"
              >
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Type a custom response..."
                  disabled={isLoading || isComplete}
                  className="w-full h-12 pl-4 pr-32 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-medium transition-all"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isLoading || isComplete}
                  className="absolute right-2 h-8 px-4 bg-indigo-600 text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-indigo-700 disabled:bg-slate-200 transition-all shadow-sm"
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      {/* Result Modal */}
      <AnimatePresence>
        {isComplete && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-[2rem] shadow-2xl max-w-md w-full p-10 border border-white/20 text-center relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-green-500" />
              
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 10, stiffness: 100, delay: 0.2 }}
                className="text-7xl mb-6 inline-block"
              >
                {result?.resultEmoji === 'SAD' ? '😟' : '🏆'}
              </motion.div>

              <h2 className="text-2xl font-bold text-slate-900 mb-2">Simulation Complete!</h2>
              <p className="text-slate-500 mb-8 font-medium">You successfully navigated the conflict with Snow.</p>
              
              <div className="text-left space-y-4 mb-10">
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 ring-1 ring-slate-200/50">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <AlertCircle className="w-3 h-3" />
                    Performance Feedback
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed italic font-medium">
                    "{result?.feedback || "You maintained a professional demeanor while effectively empathizing with the employee's situation. This unlocked a cooperative mindset to resolve the billing error."}"
                  </p>
                </div>
              </div>

              <button 
                onClick={() => window.location.reload()}
                className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-95 flex items-center justify-center gap-2"
              >
                <RefreshCcw className="w-4 h-4" />
                Restart Training
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
