export type SenderType = 'customer' | 'assistant' | 'agent'

export interface ChatMessage {
  id: string
  sender: SenderType
  content: string
  createdAt: string
  sources?: string[]
  disclaimer?: string
  failed?: boolean
}

export interface PortalConversation {
  id: string
  title: string
  updatedAt: string
  status: 'AI' | 'QUEUED' | 'ACTIVE' | 'ENDED'
  messages: ChatMessage[]
}

export interface FaqItem {
  id: string
  category: string
  question: string
  answer: string
  sourceTitle: string
}

export interface AnnouncementPreview {
  id: string
  title: string
  summary: string
  date: string
}
