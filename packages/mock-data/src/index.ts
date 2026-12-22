import type { AnnouncementPreview, FaqItem, PortalConversation } from '../../contracts/src/index'

export const faqs: FaqItem[] = [
  {
    id: 'faq-login',
    category: '账号使用',
    question: '登录时提示账号或密码错误，怎么办？',
    answer: '请先确认账号和密码输入无误，并检查是否使用了正确的组织入口。如果仍无法登录，请联系组织管理员核实账号状态。',
    sourceTitle: '账号登录帮助（演示资料）',
  },
  {
    id: 'faq-password',
    category: '账号安全',
    question: '如何安全地保护我的账号？',
    answer: '请使用独立且不易猜测的密码，不要在咨询消息中发送密码、验证码或访问令牌。账号找回方式需以组织正式开放的安全设置为准。',
    sourceTitle: '账号安全指南（演示资料）',
  },
  {
    id: 'faq-support',
    category: '人工服务',
    question: '我可以联系人工客服吗？',
    answer: '可以在对话中选择“申请人工”。正式服务是否在线取决于组织的客服安排；本页面中的接入仅为本地演示。',
    sourceTitle: '客服服务说明（演示资料）',
  },
]

export const announcements: AnnouncementPreview[] = [
  {
    id: 'notice-welcome',
    title: 'Origin 用户服务门户体验版',
    summary: '欢迎体验全新的服务入口。页面内容为演示信息，正式公告能力尚未接入。',
    date: '2026-12-22',
  },
  {
    id: 'notice-safety',
    title: '保护账号信息安全',
    summary: '请勿在任何咨询中发送密码、验证码或令牌。',
    date: '2026-12-20',
  },
]

export const conversations: PortalConversation[] = [
  {
    id: 'demo-conversation-login',
    title: '账号登录问题',
    updatedAt: '今天 09:42',
    status: 'AI',
    messages: [
      {
        id: 'demo-login-user',
        sender: 'customer',
        content: '登录时提示账号或密码错误，怎么办？',
        createdAt: '09:40',
      },
      {
        id: 'demo-login-assistant',
        sender: 'assistant',
        content: faqs[0].answer,
        createdAt: '09:42',
        sources: [faqs[0].sourceTitle],
      },
    ],
  },
  {
    id: 'demo-conversation-support',
    title: '人工客服接待流程',
    updatedAt: '昨天 16:18',
    status: 'ACTIVE',
    messages: [
      {
        id: 'demo-support-user',
        sender: 'customer',
        content: '我想了解人工客服的接待流程。',
        createdAt: '16:15',
      },
      {
        id: 'demo-support-agent',
        sender: 'agent',
        content: '这段历史消息是演示内容，真实客服会话尚未接入。',
        createdAt: '16:18',
      },
    ],
  },
]

export interface DemoAnswer {
  content: string
  sources: string[]
  disclaimer?: string
}

export function answerFromDemoKnowledge(question: string): DemoAnswer {
  const normalized = question.toLocaleLowerCase().replace(/[，。！？、,.!?\s]/g, '')
  const match = faqs.find((faq) => {
    const faqQuestion = faq.question.toLocaleLowerCase().replace(/[，。！？、,.!?\s]/g, '')
    return normalized.includes(faqQuestion.slice(0, 7)) || faqQuestion.includes(normalized)
  })

  if (match) {
    return { content: match.answer, sources: [match.sourceTitle] }
  }

  if (/你好|您好|谢谢|感谢/.test(normalized)) {
    return {
      content: '你好！很高兴为你提供帮助。你可以描述一下遇到的问题，或选择“申请人工”查看演示流程。',
      sources: [],
    }
  }

  return {
    content: '这是本地演示回复：我暂时没有找到与问题匹配的演示知识内容。正式服务接入后，AI 会在无知识库依据时谨慎回答；你也可以主动申请人工客服。',
    sources: [],
    disclaimer: '本地模拟回答 · 没有知识库依据 · 不代表正式服务',
  }
}
