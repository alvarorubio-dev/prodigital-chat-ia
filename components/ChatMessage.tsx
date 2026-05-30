'use client';

import { cn } from '@/lib/utils';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface ChatMessageProps {
  message: Message;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <article
      className={cn('flex w-full gap-2 mb-3', isUser ? 'justify-end' : 'justify-start')}
      aria-label={isUser ? 'Tu mensaje' : 'Respuesta del asistente'}
    >
      {!isUser && (
        <div
          aria-hidden="true"
          className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-0.5"
          style={{ background: '#25D366' }}
        >
          <span className="text-white text-[10px] font-bold">PD</span>
        </div>
      )}
      <div
        className={cn(
          'max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed',
          isUser
            ? 'text-white rounded-tr-sm'
            : 'bg-[#1e2433] text-slate-200 rounded-tl-sm border border-slate-700/50'
        )}
        style={isUser ? { background: '#25D366' } : undefined}
      >
        <p className="whitespace-pre-wrap break-words">{message.content}</p>
      </div>
      {isUser && (
        <div
          aria-hidden="true"
          className="flex-shrink-0 w-7 h-7 rounded-full bg-slate-600 flex items-center justify-center mt-0.5"
        >
          <span className="text-slate-200 text-[10px] font-semibold">U</span>
        </div>
      )}
    </article>
  );
}
