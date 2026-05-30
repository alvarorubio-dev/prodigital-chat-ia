// Matches 7+ digit numbers in various formats (US, international, informal)
export const PHONE_REGEX = /(\+?1[\s.-]?)?\(?(\d{3})\)?[\s.-]?(\d{3})[\s.-]?(\d{4})|\b\d{10}\b|\b\d{7,}\b/g;

export function extractNameFromMessages(messages: { role: string; content: string }[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg.role === 'user') {
      const patterns = [
        /(?:me llamo|mi nombre es|soy) (\w+)/i,
        /hola.*?(\w+)/i,
        /(\w+)\s+(?:roofer|plumber|landscaper|contratista)/i,
      ];
      for (const pattern of patterns) {
        const match = msg.content.match(pattern);
        if (match && match[1] && match[1].length > 1) {
          return match[1];
        }
      }
      const words = msg.content.trim().split(/\s+/);
      if (words.length === 1 && words[0].length > 2 && !words[0].match(/\d/)) {
        return words[0];
      }
    }
  }
  return '';
}

export function containsPhoneNumber(text: string): { has: boolean; number: string | null } {
  const match = text.match(PHONE_REGEX);
  if (match) {
    return { has: true, number: match[0].replace(/\D/g, '') };
  }
  return { has: false, number: null };
}
