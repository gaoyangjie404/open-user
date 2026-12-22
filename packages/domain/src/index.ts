export type DemoChatState =
  | 'idle'
  | 'sending'
  | 'answering'
  | 'complete'
  | 'failed'
  | 'queued'
  | 'agent-connected'
  | 'disconnected'
  | 'reconnecting'
  | 'ended'

export function titleFromQuestion(question: string): string {
  const title = question.trim().replace(/\s+/g, ' ')
  return title.length > 24 ? `${title.slice(0, 24)}…` : title || '新咨询'
}

export function createLocalId(prefix = 'demo'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
