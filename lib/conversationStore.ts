// In-memory store for messages pending delivery to the web chat
// Shared across route handlers within the same server instance.
// For multi-instance deployments, replace with Supabase persistence.
export const pendingMessages = new Map<
  string,
  { role: string; content: string; ts: number }[]
>();
