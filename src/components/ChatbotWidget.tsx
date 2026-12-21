import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, MessageCircle, Send, X } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface ChatbotWidgetProps {
  isOpen: boolean;
  whatsappNumber?: string;
  onToggle: (open: boolean) => void;
}

const STARTER_PROMPTS = [
  'Best wireless headphones under $160?',
  'Compare Nikon Z6 III vs Fujifilm X100VI',
  'Shipping & promo code details',
];

export const GadgetManLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 40 40"
    className={className}
    role="img"
    aria-label="Gadget Man Logo"
  >
    {/* Outer rounded badge */}
    <rect x="2" y="2" width="36" height="36" rx="11" fill="#1F2B0D" />
    {/* Headphone arc */}
    <path
      d="M9.5 21 C9.5 13.5, 30.5 13.5, 30.5 21"
      fill="none"
      stroke="#C7F07A"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Headphone ear cups */}
    <rect x="6.5" y="18.5" width="4.2" height="8" rx="2" fill="#C7F07A" />
    <rect x="29.3" y="18.5" width="4.2" height="8" rx="2" fill="#C7F07A" />
    {/* Gadget Man face silhouette */}
    <rect x="11.5" y="15.5" width="17" height="14.5" rx="6.5" fill="#FFFFFF" />
    {/* Sleek tech visor */}
    <rect x="13.5" y="18.8" width="13" height="5.2" rx="2.6" fill="#2C3A14" />
    {/* Friendly visor eyes */}
    <circle cx="17.3" cy="21.4" r="1.1" fill="#C7F07A" />
    <circle cx="22.7" cy="21.4" r="1.1" fill="#C7F07A" />
    {/* Subtle smile line */}
    <path
      d="M17.5 26.6 Q20 28 22.5 26.6"
      fill="none"
      stroke="#436614"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export const ChatbotWidget: React.FC<ChatbotWidgetProps> = ({
  isOpen,
  whatsappNumber = '+8801711004420',
  onToggle,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: "Hi! I'm Gadget Man. Ask me anything about Gadget Chapter prices, SSLCOMMERZ / bKash / Nagad checkout, courier delivery, or specs.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const cleanWhatsappDigits = whatsappNumber.replace(/[^0-9]/g, '') || '8801711004420';
  const whatsappUrl = `https://wa.me/${cleanWhatsappDigits}?text=${encodeURIComponent(
    'Hello Gadget Chapter team! I need help with an order or product.'
  )}`;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not get an answer right now.');
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
      }
    } catch {
      setError('Connection failed while contacting Gadget Man.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.button
            key="gadget-man-launcher"
            type="button"
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 8 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => onToggle(true)}
            style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
            className="h-12 pl-2.5 pr-4 rounded-full hover:opacity-95 shadow-lg inline-flex items-center gap-2.5 text-xs font-semibold"
            aria-label="Open Gadget Man Assistant"
          >
            <GadgetManLogo className="w-7 h-7 shrink-0" />
            <span>Gadget Man</span>
          </motion.button>
        ) : (
          <motion.div
            key="gadget-man-dialog"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{ borderRadius: 'var(--gc-radius)' }}
            className="w-[calc(100vw-2rem)] sm:w-[370px] max-h-[75dvh] bg-white dark:bg-[#141812] border border-[#CBD5E1] dark:border-[#242B1E] shadow-2xl flex flex-col overflow-hidden"
            role="dialog"
            aria-label="Gadget Man Instant Assistant"
          >
            {/* Header */}
            <div
              style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
              className="px-4 py-3 flex items-center justify-between gap-2 shrink-0"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <GadgetManLogo className="w-8 h-8 shrink-0" />
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold leading-tight truncate">Gadget Man</p>
                  <p className="text-[11px] opacity-85 truncate">Instant AI & WhatsApp support</p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Chat on WhatsApp Business"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-black/15 hover:bg-black/25 text-[11px] font-semibold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => onToggle(false)}
                  aria-label="Close Gadget Man chat"
                  className="p-1.5 rounded-md hover:bg-black/15 transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto overscroll-y-contain p-4 space-y-3 bg-[#F8FAFC] dark:bg-[#0D100B]">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    style={
                      msg.role === 'user'
                        ? {
                            backgroundColor: 'var(--gc-accent)',
                            color: 'var(--gc-accent-fg)',
                            borderRadius: 'var(--gc-radius)',
                          }
                        : { borderRadius: 'var(--gc-radius)' }
                    }
                    className={`max-w-[85%] px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'font-medium'
                        : 'bg-white dark:bg-[#161B13] border border-[#E2E8F0] dark:border-[#242C1E] text-[#18181B] dark:text-zinc-100'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div
                    style={{ borderRadius: 'var(--gc-radius)' }}
                    className="bg-white dark:bg-[#161B13] border border-[#E2E8F0] dark:border-[#242C1E] px-3.5 py-2.5 text-xs text-[#64748B] dark:text-zinc-400"
                  >
                    Gadget Man is thinking...
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-3 py-2 text-[11px] text-red-700 dark:text-red-400">
                  {error}
                </div>
              )}

              {messages.length <= 2 && (
                <div className="pt-1 space-y-1.5">
                  {STARTER_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      style={{ borderRadius: 'var(--gc-radius)' }}
                      className="block w-full text-left px-3 py-2 bg-white dark:bg-[#161B13] border border-[#E2E8F0] dark:border-[#242C1E] hover:border-[var(--gc-accent)] text-[11px] font-medium text-[#334155] dark:text-zinc-200 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ borderRadius: 'var(--gc-radius)' }}
                    className="flex items-center justify-between px-3 py-2 bg-[#EEF3E4] dark:bg-[#182112] border border-[#D4DEC4] dark:border-[#2C3A1F] hover:border-[var(--gc-accent)] text-[11px] font-semibold text-[#18181B] dark:text-[#C7F07A] transition-colors"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Continue on WhatsApp Business</span>
                    </span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-3 bg-white dark:bg-[#141812] border-t border-[#E5E7EB] dark:border-[#232A1E] flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Gadget Man about prices, specs..."
                style={{ borderRadius: 'var(--gc-radius)' }}
                className="flex-1 h-9 px-3 border border-[#CBD5E1] dark:border-[#262E20] bg-white dark:bg-[#0D100B] text-xs text-[#18181B] dark:text-white focus:outline-none focus:border-[var(--gc-accent)]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                style={{
                  backgroundColor: 'var(--gc-accent)',
                  color: 'var(--gc-accent-fg)',
                  borderRadius: 'var(--gc-radius)',
                }}
                className="w-9 h-9 hover:opacity-90 disabled:opacity-50 flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
