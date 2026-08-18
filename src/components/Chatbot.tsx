import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, User, Sparkles, Phone, Mail, Linkedin, ExternalLink, RefreshCw } from 'lucide-react';
import { portfolioData } from '../data/portfolio';

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  actions?: {
    label: string;
    action: () => void;
  }[];
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: 'msg-welcome',
    sender: 'bot',
    text: `Hello! 👋 I'm Piyush's AI Portfolio Assistant. Ask me anything about Piyush's background, projects, skills, or how to get in touch!`,
    timestamp: 'Just now',
  },
];

const SUGGESTIONS = [
  "Who is Piyush?",
  "What are his core skills?",
  "Show me his projects",
  "How can I contact him?",
  "Where is he located?",
  "Can I get his phone number?",
];

export const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const generateBotReply = (query: string): { text: string; actions?: { label: string; action: () => void }[] } => {
    const q = query.toLowerCase();

    // Contact query
    if (q.includes('contact') || q.includes('reach') || q.includes('hire') || q.includes('touch') || q.includes('email') || q.includes('message')) {
      return {
        text: `You can reach Piyush directly via:\n\n• 📧 **Email**: ${portfolioData.personal.email}\n• 📱 **Phone/WhatsApp**: ${portfolioData.personal.phone}\n• 💼 **LinkedIn**: [linkedin.com/in/piyush-anj](${portfolioData.personal.linkedin})\n• 📍 **Location**: ${portfolioData.personal.location}`,
        actions: [
          {
            label: 'Send Email',
            action: () => window.open(`mailto:${portfolioData.personal.email}`),
          },
          {
            label: 'Open WhatsApp / Call',
            action: () => window.open(`tel:${portfolioData.personal.phone}`),
          },
          {
            label: 'View LinkedIn',
            action: () => window.open(portfolioData.personal.linkedin, '_blank'),
          },
        ],
      };
    }

    // Phone number query
    if (q.includes('phone') || q.includes('number') || q.includes('call') || q.includes('whatsapp') || q.includes('mobile')) {
      return {
        text: `Piyush's direct phone and WhatsApp number is **${portfolioData.personal.phone}**.\nFeel free to call or drop a WhatsApp message anytime!`,
        actions: [
          {
            label: `Call ${portfolioData.personal.phone}`,
            action: () => window.open(`tel:${portfolioData.personal.phone}`),
          },
        ],
      };
    }

    // Location query
    if (q.includes('location') || q.includes('where') || q.includes('city') || q.includes('based') || q.includes('varanasi') || q.includes('india')) {
      return {
        text: `Piyush is based in **Varanasi, India** 📍 and collaborates with clients, teams, and studios globally on high-end creative web and frontend engineering projects.`,
      };
    }

    // Skills & Stack query
    if (q.includes('skill') || q.includes('tech') || q.includes('stack') || q.includes('framework') || q.includes('three') || q.includes('react') || q.includes('language')) {
      return {
        text: `Piyush specializes in cutting-edge frontend and creative web engineering:\n\n• **3D & Graphics**: Three.js, React Three Fiber, WebGL, GLSL Shaders, Blender\n• **Frontend Core**: React, TypeScript, Next.js, Tailwind CSS\n• **Motion**: Framer Motion, GSAP, Kinetic Typography, Physics Springs\n• **Design & Systems**: Figma, UI/UX Design Systems, Accessibility (a11y)\n• **Architecture**: Vite, REST APIs, Node.js, Performance & CWV`,
      };
    }

    // Projects query
    if (q.includes('project') || q.includes('work') || q.includes('portfolio') || q.includes('case stud') || q.includes('lumina') || q.includes('nexus') || q.includes('chronos')) {
      return {
        text: `Piyush has engineered several standout interactive case studies:\n\n1. 🌟 **Lumina 3D Canvas** — Real-time WebGL interactive audio-reactive shader playground\n2. 💎 **Nexus Fluid Interface** — Enterprise multi-brand design system with spring motion\n3. 📖 **Chronos Spatial Editorial** — High-fashion kinetic publication with custom WebGL distortions\n4. 📊 **Zenith 3D Analytics** — Spatial data visualization with interactive node graphs\n\nScroll to the **Selected Work** section to explore full interactive case studies!`,
        actions: [
          {
            label: 'Jump to Projects',
            action: () => {
              setIsOpen(false);
              document.querySelector('#work')?.scrollIntoView({ behavior: 'smooth' });
            },
          },
        ],
      };
    }

    // Who is Piyush / Bio query
    if (q.includes('who') || q.includes('about') || q.includes('piyush') || q.includes('background') || q.includes('experience')) {
      return {
        text: `**Piyush** is a **Creative Developer & Software Engineer** based in Varanasi, India.\n\nHe crafts immersive digital experiences where design, technology, motion, and 3D converge. He focuses on building digital interfaces that feel physical — with intentional motion, depth, and precision micro-interactions.`,
        actions: [
          {
            label: 'Read Full About Section',
            action: () => {
              setIsOpen(false);
              document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' });
            },
          },
        ],
      };
    }

    // Default fallback
    return {
      text: `Thanks for asking! Piyush is a Creative Developer based in Varanasi specializing in React, TypeScript, Three.js, and interactive digital experiences.\n\nYou can reach out directly via **${portfolioData.personal.email}** or call **${portfolioData.personal.phone}**.`,
      actions: [
        {
          label: 'Contact Piyush',
          action: () => {
            setIsOpen(false);
            document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
          },
        },
      ],
    };
  };

  const handleSend = (textToSend?: string) => {
    const query = textToSend || input.trim();
    if (!query) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    // Simulate smart thinking delay
    setTimeout(() => {
      const response = generateBotReply(query);
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actions: response.actions,
      };

      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
    }, 600);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Open AI Assistant"
          className="relative flex items-center justify-center w-14 h-14 rounded-full text-white cta-gradient-btn shadow-[0_0_25px_rgba(182,0,168,0.6)] border border-white/30 hover:border-white focus:outline-none focus-visible:ring-4 focus-visible:ring-purple-400"
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <>
              <Bot className="w-7 h-7" />
              <span className="absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[#0C0C0C] animate-pulse" />
            </>
          )}
        </motion.button>
      </div>

      {/* Chatbot Window / Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed bottom-24 right-4 sm:right-6 z-40 w-[calc(100vw-2rem)] sm:w-[420px] max-h-[600px] h-[82vh] sm:h-[540px] bg-[#141416]/95 dark:bg-[#141416]/95 light:bg-white/95 backdrop-blur-2xl border border-white/10 dark:border-white/10 light:border-slate-300 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-[#D7E2EA] dark:text-[#D7E2EA] light:text-slate-900"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-white/10 dark:border-white/10 light:border-slate-200 bg-black/40 dark:bg-black/40 light:bg-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full cta-gradient-btn flex items-center justify-center text-white shadow-md">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white dark:text-white light:text-slate-900 flex items-center gap-1.5">
                    Piyush's AI Assistant
                    <Sparkles className="w-3.5 h-3.5 text-[#B600A8]" />
                  </h3>
                  <p className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    Online & Ready
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-1">
                <button
                  onClick={() => setMessages(INITIAL_MESSAGES)}
                  title="Reset conversation"
                  className="p-2 rounded-lg text-[#BBCCD7]/70 dark:text-[#BBCCD7]/70 light:text-slate-500 hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-slate-200 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-lg text-[#BBCCD7]/70 dark:text-[#BBCCD7]/70 light:text-slate-500 hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-slate-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs sm:text-sm">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3.5 sm:p-4 rounded-2xl ${
                      msg.sender === 'user'
                        ? 'bg-[#7621B0] text-white rounded-tr-none'
                        : 'bg-white/5 dark:bg-white/5 light:bg-slate-200/90 border border-white/10 dark:border-white/10 light:border-slate-300 text-[#D7E2EA] dark:text-[#D7E2EA] light:text-slate-800 rounded-tl-none'
                    }`}
                  >
                    <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>

                    {/* Action buttons attached to bot reply */}
                    {msg.actions && msg.actions.length > 0 && (
                      <div className="mt-3 pt-2 border-t border-white/10 dark:border-white/10 light:border-slate-300/60 flex flex-wrap gap-2">
                        {msg.actions.map((act, i) => (
                          <button
                            key={i}
                            onClick={act.action}
                            className="px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/10 dark:bg-white/10 light:bg-slate-900 text-white hover:bg-[#B600A8] transition-colors"
                          >
                            {act.label} →
                          </button>
                        ))}
                      </div>
                    )}

                    <span className="block mt-1.5 text-[9px] uppercase tracking-wider text-right opacity-50">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="p-3 rounded-2xl bg-white/5 dark:bg-white/5 light:bg-slate-200 border border-white/10 rounded-tl-none flex items-center space-x-1.5 text-xs text-[#BBCCD7]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B600A8] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7621B0] animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8] animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions Chips */}
            <div className="px-4 py-2 border-t border-white/5 dark:border-white/5 light:border-slate-200 overflow-x-auto whitespace-nowrap flex space-x-2 no-scrollbar">
              {SUGGESTIONS.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(item)}
                  className="px-3 py-1 rounded-full text-[10px] font-semibold bg-white/5 dark:bg-white/5 light:bg-slate-100 hover:bg-[#B600A8]/20 border border-white/10 dark:border-white/10 light:border-slate-300 text-[#BBCCD7] dark:text-[#BBCCD7] light:text-slate-700 transition-colors shrink-0"
                >
                  {item}
                </button>
              ))}
            </div>

            {/* Input Footer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 sm:p-4 border-t border-white/10 dark:border-white/10 light:border-slate-200 bg-black/30 dark:bg-black/30 light:bg-slate-100 flex items-center space-x-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about Piyush, projects, skills..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 dark:bg-white/5 light:bg-white border border-white/10 dark:border-white/10 light:border-slate-300 text-base sm:text-sm text-white dark:text-white light:text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-[#B600A8]"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="p-2.5 rounded-xl cta-gradient-btn text-white disabled:opacity-40 hover:opacity-90 transition-opacity"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
