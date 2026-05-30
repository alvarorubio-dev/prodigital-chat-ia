'use client';

import { useState, useEffect, useRef, FormEvent } from 'react';
import { MessageCircle, X, Minimize2, Trash2 } from 'lucide-react';
import ChatMessage, { type Message } from './ChatMessage';
import ChatInput from './ChatInput';
import { cn } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

type Step = 'ask_name' | 'ask_profession' | 'ask_phone' | 'done';

interface ConversationState {
  step: Step;
  nombre: string;
  profesion: string;
  telefono: string;
  messages: Message[];
}

// ─── Persistence ──────────────────────────────────────────────────────────────

const STORAGE_KEY = 'prodigital_chat_v2';

function loadState(): ConversationState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveState(state: ConversationState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    // also clear the old key from previous version
    localStorage.removeItem('prodigital_chat_history');
  } catch {
    // ignore
  }
}

// ─── Entity extraction via LLM ───────────────────────────────────────────────

interface ExtractResult {
  nombre: string | null;
  especialidad: string | null;
}

async function extractEntities(message: string): Promise<ExtractResult> {
  try {
    const res = await fetch('/api/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    return { nombre: null, especialidad: null };
  }
}

// ─── Initial state ────────────────────────────────────────────────────────────

const INITIAL_MESSAGE: Message = {
  id: 'init',
  role: 'assistant',
  content:
    'Hola, bienvenido a ProDigital.lat. Somos una agencia especializada en ayudar a contratistas hispanos en EE. UU. a conseguir más clientes con páginas web de alta conversión. ¿Me podrías decir tu nombre?',
};

function makeInitialState(): ConversationState {
  return {
    step: 'ask_name',
    nombre: '',
    profesion: '',
    telefono: '',
    messages: [INITIAL_MESSAGE],
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function FloatingChatWidget() {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [conv, setConv] = useState<ConversationState>(makeInitialState());

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Load persisted state on mount
  useEffect(() => {
    const saved = loadState();
    setConv(saved ?? makeInitialState());
    setMounted(true);
  }, []);

  // Scroll to bottom on new messages or open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    }
  }, [conv.messages, isOpen]);

  const handleOpen = () => {
    setIsOpen(true);
    setHasUnread(false);
    setTimeout(() => inputRef.current?.focus(), 150);
  };

  const handleClose = () => setIsOpen(false);

  const handleNewConversation = () => {
    clearState();
    const fresh = makeInitialState();
    setConv(fresh);
    setInputValue('');
    setTimeout(() => inputRef.current?.focus(), 150);
  };

  const addMessage = (
    state: ConversationState,
    role: 'user' | 'assistant',
    content: string
  ): ConversationState => {
    const msg: Message = { id: String(Date.now() + Math.random()), role, content };
    return { ...state, messages: [...state.messages, msg] };
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const text = inputValue.trim();
    if (!text || isSending || conv.step === 'done') return;

    setInputValue('');

    // Add user message
    let next = addMessage(conv, 'user', text);
    setConv(next);

    if (conv.step === 'ask_name') {
      setIsSending(true);
      const { nombre: rawNombre } = await extractEntities(text);
      setIsSending(false);
      const nombre = rawNombre || 'amigo';
      next = { ...next, nombre, step: 'ask_profession' };
      next = addMessage(
        next,
        'assistant',
        `Mucho gusto, ${nombre}. Para orientarte mejor, ¿cuál es tu especialidad? (Roofing, Plomería, Landscaping, Electricidad, etc.)`
      );
      setConv(next);
      saveState(next);
      return;
    }

    if (conv.step === 'ask_profession') {
      setIsSending(true);
      const { especialidad: rawEspecialidad } = await extractEntities(text);
      setIsSending(false);
      const profesion = rawEspecialidad || text.trim();
      next = { ...next, profesion, step: 'ask_phone' };
      next = addMessage(
        next,
        'assistant',
        `Excelente, ${conv.nombre}. Los servicios de ${profesion} tienen mucha demanda en este momento. En ProDigital.lat desarrollamos sitios web diseñados para generar llamadas y contactos reales, listos en 72 horas. ¿Me compartes tu número de WhatsApp para que un asesor te explique cómo funciona?`
      );
      setConv(next);
      saveState(next);
      return;
    }

    if (conv.step === 'ask_phone') {
      const telefono = text;
      next = {
        ...next,
        telefono,
        step: 'done',
      };

      setIsSending(true);
      setConv(next);

      // Send lead to Telegram
      try {
        await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: conv.nombre,
            profesion: conv.profesion,
            telefono,
          }),
        });
      } catch {
        // fail silently — confirmation message still shows
      } finally {
        setIsSending(false);
      }

      next = addMessage(
        next,
        'assistant',
        `Perfecto, ${conv.nombre}. Hemos recibido tu información. Un especialista de ProDigital.lat se pondrá en contacto contigo en breve. ¡Que tengas un excelente día!`
      );
      // Clear saved state — conversation is complete
      clearState();
      setConv(next);

      if (!isOpen) setHasUnread(true);
    }
  };

  if (!mounted) return null;

  const inputDisabled = isSending || conv.step === 'done';

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {/* Chat panel */}
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Chat con ProDigital.lat"
        aria-hidden={!isOpen}
        className={cn(
          'flex flex-col bg-[#0f1219] border border-slate-700/60 rounded-2xl shadow-2xl shadow-black/50',
          'transition-all duration-300 ease-in-out origin-bottom-right',
          'w-[360px] sm:w-[380px]',
          isOpen
            ? 'opacity-100 scale-100 pointer-events-auto'
            : 'opacity-0 scale-90 pointer-events-none'
        )}
        style={{ maxHeight: 'min(580px, calc(100vh - 100px))' }}
      >
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-3.5 border-b border-slate-700/60 rounded-t-2xl bg-[#131825]">
          <div className="flex items-center gap-2.5">
            <div className="relative" aria-hidden="true">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ background: '#25D366' }}
              >
                <span className="text-white text-xs font-bold">PD</span>
              </div>
              <span
                className="absolute bottom-0 right-0 w-2.5 h-2.5 border-2 border-[#131825] rounded-full"
                style={{ background: '#25D366' }}
              />
            </div>
            <div>
              <p className="text-slate-100 text-sm font-semibold leading-tight">ProDigital.lat</p>
              <p className="text-[11px] leading-tight" style={{ color: '#25D366' }}>
                Soluciones Web · Online
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {/* Nueva conversación — only when there's been user interaction */}
            {conv.messages.length > 1 && (
              <button
                onClick={handleNewConversation}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-colors"
                aria-label="Nueva conversación"
                title="Nueva conversación"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              onClick={handleClose}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-colors"
              aria-label="Minimizar chat"
            >
              <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              onClick={handleClose}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-colors"
              aria-label="Cerrar chat"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Messages */}
        <div
          role="log"
          aria-live="polite"
          aria-label="Mensajes del chat"
          aria-atomic="false"
          className="flex-1 overflow-y-auto px-3 pt-4 pb-1 space-y-0.5 min-h-0"
          style={{ maxHeight: 380 }}
        >
          {conv.messages.map((m) => (
            <ChatMessage key={m.id} message={m} />
          ))}

          {isSending && (
            <div
              className="flex items-center gap-2 mb-3"
              role="status"
              aria-label="El asistente está escribiendo"
            >
              <div
                aria-hidden="true"
                className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: '#25D366' }}
              >
                <span className="text-white text-[10px] font-bold">PD</span>
              </div>
              <div
                className="bg-[#1e2433] border border-slate-700/50 rounded-2xl rounded-tl-sm px-4 py-3"
                aria-hidden="true"
              >
                <div className="flex gap-1 items-center">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                </div>
              </div>
            </div>
          )}

          {/* CTA after conversation ends */}
          {conv.step === 'done' && !isSending && (
            <div className="flex justify-center py-3">
              <button
                onClick={handleNewConversation}
                className="text-xs text-slate-400 hover:text-slate-200 underline underline-offset-2 transition-colors"
              >
                Iniciar nueva conversación
              </button>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <ChatInput
          value={inputValue}
          onChange={setInputValue}
          onSubmit={onSubmit}
          isLoading={inputDisabled}
          inputRef={inputRef}
        />
      </section>

      {/* FAB button */}
      <button
        onClick={isOpen ? handleClose : handleOpen}
        style={{ background: '#25D366', boxShadow: '0 4px 20px rgba(37,211,102,0.4)' }}
        className={cn(
          'relative w-14 h-14 rounded-full flex items-center justify-center',
          'transition-all duration-200 hover:scale-105 active:scale-95',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f1219]'
        )}
        aria-label={
          isOpen
            ? 'Cerrar chat'
            : hasUnread
            ? 'Abrir chat — tienes mensajes nuevos'
            : 'Abrir chat con ProDigital.lat'
        }
        aria-expanded={isOpen}
      >
        <div
          aria-hidden="true"
          className={cn(
            'absolute inset-0 flex items-center justify-center transition-all duration-300',
            isOpen ? 'opacity-100 rotate-0' : 'opacity-0 rotate-90'
          )}
        >
          <X className="w-6 h-6 text-white" />
        </div>
        <div
          aria-hidden="true"
          className={cn(
            'absolute inset-0 flex items-center justify-center transition-all duration-300',
            isOpen ? 'opacity-0 -rotate-90' : 'opacity-100 rotate-0'
          )}
        >
          <MessageCircle className="w-6 h-6 text-white" />
        </div>
        {hasUnread && !isOpen && (
          <span
            className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full border-2 border-[#0f1219] animate-pulse"
            aria-label="Mensajes no leídos"
          />
        )}
      </button>
    </div>
  );
}
