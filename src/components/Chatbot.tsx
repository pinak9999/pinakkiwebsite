import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { MessageCircle, X, Send, Trash2, Phone, ChevronDown, Sparkles, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
};

const QUICK_REPLIES = [
  "🎊 Wedding shopping",
  "🪔 Festive wear",
  "💼 Office wear",
  "🎁 Gift ideas",
  "💰 Under ₹2,000"
];

const INITIAL_MESSAGE: Message = {
  id: 'init',
  role: 'assistant',
  content: "Namaste! 🙏 I'm Meera, your personal fashion assistant. Looking for something special? Tell me the occasion, your budget, and your preference — I'll help you find the perfect outfit!",
  timestamp: new Date()
};

const renderMessageContent = (content: string) => {
  // Regex to find [PRODUCT: {...}] anywhere in the text
  const regex = /\[PRODUCT:\s*(\{.*?\})\s*\]/g;
  
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(content)) !== null) {
    // Add text before the match
    if (match.index > lastIndex) {
      parts.push(<span key={`text-${lastIndex}`}>{content.slice(lastIndex, match.index)}</span>);
    }

    try {
      const product = JSON.parse(match[1]);
      parts.push(
        <div key={`product-${match.index}`} className="my-3 bg-white border border-charcoal/10 rounded-sm overflow-hidden flex shadow-sm">
          {product.image && (
            <div className="w-20 h-24 bg-charcoal/5 flex-shrink-0">
               <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="p-3 flex flex-col justify-between flex-1">
             <div>
               <h4 className="text-xs font-bold text-charcoal line-clamp-1">{product.name}</h4>
               <p className="text-xs font-semibold text-burgundy mt-1">₹{product.price?.toLocaleString()}</p>
             </div>
             <Link 
               to={`/products/${product.slug}`} 
               className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-charcoal hover:text-burgundy mt-2"
             >
               View Product <ExternalLink className="w-3 h-3" />
             </Link>
          </div>
        </div>
      );
    } catch (e) {
      // If parsing fails, just show the raw match string
      parts.push(<span key={`raw-${match.index}`}>{match[0]}</span>);
    }

    lastIndex = regex.lastIndex;
  }

  // Add the remaining text
  if (lastIndex < content.length) {
    parts.push(<span key={`text-${lastIndex}`}>{content.slice(lastIndex)}</span>);
  }

  return parts;
};

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  // Load state from session storage
  useEffect(() => {
    const saved = sessionStorage.getItem('neelu_vora_chat');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Rehydrate dates
      parsed.forEach((m: any) => m.timestamp = new Date(m.timestamp));
      setMessages(parsed);
    } else {
      setMessages([INITIAL_MESSAGE]);
    }
  }, []);

  // Save to session storage whenever messages change
  useEffect(() => {
    sessionStorage.setItem('neelu_vora_chat', JSON.stringify(messages));
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const clearChat = () => {
    setMessages([INITIAL_MESSAGE]);
  };

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      // Prepare payload
      const apiMessages = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          context: location.pathname
        })
      });

      if (!res.ok) {
        throw new Error('Failed to fetch from AI');
      }

      const data = await res.json();
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: data.response.role || 'assistant',
        content: data.response.content,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Oops! We encountered an error connecting to our system. Let me connect you with Neelu directly on WhatsApp!",
        timestamp: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const isHandoffMessage = (msg: string) => {
    return msg.toLowerCase().includes("whatsapp") || msg.toLowerCase().includes("neelu directly") || msg.toLowerCase().includes("connect you");
  };

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 w-14 h-14 bg-burgundy rounded-full shadow-xl flex items-center justify-center text-white hover:bg-charcoal transition-colors z-50 group"
          >
            <MessageCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
            
            {/* Notification dot if chat is untouched */}
            {messages.length === 1 && (
              <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse" />
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 w-[400px] h-[500px] bg-ivory rounded-lg shadow-2xl overflow-hidden z-50 flex flex-col border border-charcoal/10"
            style={{ maxWidth: 'calc(100vw - 48px)' }}
          >
            {/* Header */}
            <div className="bg-burgundy text-white px-4 py-3 flex items-center justify-between shadow-md z-10">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-ivory rounded-full flex items-center justify-center overflow-hidden border-2 border-white/20">
                     <Sparkles className="w-5 h-5 text-burgundy" />
                  </div>
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-burgundy rounded-full" />
                </div>
                <div>
                  <h3 className="font-bold font-serif leading-tight text-white">Meera</h3>
                  <p className="text-[10px] uppercase tracking-widest text-white/70 font-semibold">AI Stylist</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={clearChat} className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/80 hover:text-white" title="Clear Chat">
                  <Trash2 className="w-4 h-4" />
                </button>
                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/80 hover:text-white" title="Minimize">
                  <ChevronDown className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-[#FAF9F6]">
              {messages.map((msg, i) => {
                const isUser = msg.role === 'user';
                return (
                  <div key={msg.id || i} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-[85%] ${isUser ? 'ml-auto' : 'mr-auto'}`}>
                    <div className={`
                      px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm
                      ${isUser 
                        ? 'bg-charcoal text-white rounded-br-sm' 
                        : 'bg-white border border-charcoal/10 text-charcoal rounded-bl-sm'}
                    `}>
                      {isUser ? msg.content : renderMessageContent(msg.content)}
                    </div>
                    <span className="text-[10px] text-charcoal/40 mt-1 uppercase font-semibold">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>

                    {/* Handoff Button if AI suggests WhatsApp */}
                    {!isUser && isHandoffMessage(msg.content) && (
                      <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer" className="mt-2 bg-[#25D366] text-white px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 hover:bg-[#128C7E] shadow-sm transition-colors">
                        <Phone className="w-3.5 h-3.5" /> Message Neelu
                      </a>
                    )}
                  </div>
                );
              })}
              
              {isTyping && (
                <div className="flex items-start max-w-[85%]">
                  <div className="bg-white border border-charcoal/10 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-2 shadow-sm">
                    <span className="w-1.5 h-1.5 bg-charcoal/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-charcoal/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-charcoal/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Replies (Only if no user messages yet, or as suggested prompts) */}
            {messages.length === 1 && (
              <div className="bg-white border-t border-charcoal/5 px-4 py-3 flex overflow-x-auto gap-2 no-scrollbar" style={{ scrollbarWidth: 'none' }}>
                {QUICK_REPLIES.map((reply, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(reply)}
                    className="whitespace-nowrap flex-shrink-0 text-xs font-semibold px-3 py-1.5 bg-charcoal/5 hover:bg-burgundy hover:text-white border border-charcoal/10 rounded-full text-charcoal transition-colors"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            )}

            {/* Input Area */}
            <div className="bg-white border-t border-charcoal/10 p-3">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={inputText}
                  disabled={isTyping}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSend(inputText);
                  }}
                  placeholder="Ask Meera about sarees, jewellery..."
                  className="w-full bg-charcoal/5 border border-charcoal/10 rounded-full pl-4 pr-12 py-3 text-sm focus:outline-none focus:border-burgundy focus:ring-1 focus:ring-burgundy disabled:opacity-50"
                />
                <button
                  disabled={!inputText.trim() || isTyping}
                  onClick={() => handleSend(inputText)}
                  className="absolute right-1 w-9 h-9 flex items-center justify-center bg-burgundy text-white rounded-full hover:bg-charcoal transition-colors disabled:opacity-50 disabled:hover:bg-burgundy"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <div className="text-center mt-2">
                <span className="text-[9px] uppercase tracking-widest text-charcoal/40 font-semibold">
                  AI-Powered Shopping Assistant
                </span>
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
