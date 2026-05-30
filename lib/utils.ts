import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const WHATSAPP_REGEX = /(\+?\d{1,3}[-.\s]?)?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}/;

export function detectWhatsAppNumber(text: string): string | null {
  const match = text.match(WHATSAPP_REGEX);
  if (!match) return null;
  const cleaned = match[0].replace(/\s/g, '');
  // Require at least 7 digits to avoid false positives
  const digits = cleaned.replace(/\D/g, '');
  return digits.length >= 7 ? match[0].trim() : null;
}

export function summarizeMessages(messages: { role: string; content: string }[]): string {
  const userMessages = messages
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
    .join(' | ');
  return userMessages.slice(0, 200) || 'No details yet';
}
