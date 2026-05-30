'use client';

import { FormEvent, KeyboardEvent, useRef, useEffect, RefObject } from 'react';
import { Send } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  isLoading: boolean;
  inputRef?: RefObject<HTMLTextAreaElement>;
}

export default function ChatInput({ value, onChange, onSubmit, isLoading, inputRef }: ChatInputProps) {
  const localRef = useRef<HTMLTextAreaElement>(null);
  const textareaRef = inputRef ?? localRef;

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';
  }, [value, textareaRef]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isLoading) {
        onSubmit(e as unknown as FormEvent);
      }
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex items-end gap-2 p-3 border-t border-slate-700/60">
      <label htmlFor="chat-input" className="sr-only">
        Escribe tu mensaje
      </label>
      <textarea
        id="chat-input"
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Escribe tu mensaje..."
        rows={1}
        disabled={isLoading}
        aria-label="Escribe tu mensaje"
        className={cn(
          'flex-1 resize-none bg-[#1e2433] text-slate-200 placeholder-slate-500',
          'rounded-xl px-3.5 py-2.5 text-sm outline-none border border-slate-700/60',
          'focus:border-[#25D366]/60 transition-colors duration-200',
          'scrollbar-thin scrollbar-track-transparent scrollbar-thumb-slate-600',
          'disabled:opacity-60'
        )}
        style={{ maxHeight: 120 }}
      />
      <button
        type="submit"
        disabled={!value.trim() || isLoading}
        style={{ background: '#25D366' }}
        aria-label="Enviar mensaje"
        className={cn(
          'flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center',
          'active:scale-95 transition-all duration-150',
          'disabled:opacity-40 disabled:cursor-not-allowed'
        )}
      >
        <Send className="w-4 h-4 text-white" aria-hidden="true" />
      </button>
    </form>
  );
}
