<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import type { ChatMessage, PortalConversation } from '../../../../packages/contracts/src/index'
import { answerFromDemoKnowledge } from '../../../../packages/mock-data/src/index'
import { createLocalId, titleFromQuestion } from '../../../../packages/domain/src/index'

const props = defineProps<{
  conversationId: string
  initialMessages: ChatMessage[]
  initialQuestion: string
  startWithHuman: boolean
  conversations: PortalConversation[]
}>()
const emit = defineEmits<{
  home: []
  newConversation: []
  openConversation: [conversation: PortalConversation]
  messagesChange: [messages: ChatMessage[]]
}>()

const messages = ref<ChatMessage[]>([...props.initialMessages])
const draft = ref('')
const sessionSearch = ref('')
const visibleConversations = computed(() => {
  const query = sessionSearch.value.trim().toLocaleLowerCase()
  return query ? props.conversations.filter((item) => item.title.toLocaleLowerCase().includes(query)) : props.conversations
})
const state = ref<'idle' | 'answering' | 'failed' | 'queued' | 'agent-connected' | 'disconnected' | 'reconnecting' | 'ended'>(
  props.initialMessages.some((message) => message.sender === 'agent') ? 'agent-connected' : 'idle',
)
const lastQuestion = ref('')
const moreOpen = ref(false)
const isNearBottom = ref(true)
const newMessageNotice = ref(false)
const messageList = ref<HTMLElement | null>(null)
const canSend = computed(() => draft.value.trim().length > 0 && state.value !== 'answering' && state.value !== 'disconnected' && state.value !== 'reconnecting' && state.value !== 'ended')

onMounted(() => {
  if (props.startWithHuman) requestHuman()
  else if (props.initialQuestion.trim()) {
    draft.value = props.initialQuestion
    void send()
  } else void scrollToLatest()
})

function publish() {
  emit('messagesChange', [...messages.value])
}

function responseWasInterrupted() {
  return state.value === 'queued' || state.value === 'agent-connected' || state.value === 'ended' || state.value === 'disconnected'
}

async function scrollToLatest(force = true) {
  await nextTick()
  if (force && messageList.value) {
    messageList.value.scrollTop = messageList.value.scrollHeight
    isNearBottom.value = true
    newMessageNotice.value = false
  }
}

function onListScroll() {
  const element = messageList.value
  if (!element) return
  isNearBottom.value = element.scrollHeight - element.scrollTop - element.clientHeight < 72
  if (isNearBottom.value) newMessageNotice.value = false
}

async function send(retry = false) {
  const question = retry ? lastQuestion.value : draft.value.trim()
  if (!question || state.value === 'answering' || state.value === 'ended' || state.value === 'disconnected') return
  if (!retry) {
    messages.value.push({ id: createLocalId('user'), sender: 'customer', content: question, createdAt: now() })
    draft.value = ''
  }
  lastQuestion.value = question
  state.value = 'answering'
  publish()
  await scrollToLatest()

  await wait(720)
  if (responseWasInterrupted()) return
  if (question.trim() === '演示失败' && !retry) {
    messages.value.push({
      id: createLocalId('failed'),
      sender: 'assistant',
      content: '模拟服务暂时未能生成回答。你可以检查网络状态后手动重试；本演示不会自动重复发送。',
      createdAt: now(),
      failed: true,
    })
    state.value = 'failed'
  } else {
    const answer = answerFromDemoKnowledge(question)
    messages.value.push({
      id: createLocalId('assistant'),
      sender: 'assistant',
      content: answer.content,
      createdAt: now(),
      sources: answer.sources,
      disclaimer: answer.disclaimer,
    })
    state.value = 'idle'
  }
  publish()
  if (isNearBottom.value) await scrollToLatest()
  else newMessageNotice.value = true
}

async function requestHuman() {
  if (state.value === 'queued' || state.value === 'agent-connected' || state.value === 'ended') return
  if (!messages.value.length) {
    messages.value.push({
      id: createLocalId('system'),
      sender: 'assistant',
      content: '你正在查看本地模拟客服流程。申请后只会显示模拟排队状态，不会联系真实客服。',
      createdAt: now(),
    })
  }
  state.value = 'queued'
  publish()
  await scrollToLatest()
  await wait(1500)
  if (state.value !== 'queued') return
  messages.value.push({
    id: createLocalId('agent'),
    sender: 'agent',
    content: '你好，我是演示客服林老师。当前为模拟接入，不会发送到真实客服工作台。',
    createdAt: now(),
  })
  state.value = 'agent-connected'
  publish()
  if (isNearBottom.value) await scrollToLatest()
  else newMessageNotice.value = true
}

async function reconnect() {
  if (state.value !== 'disconnected') return
  state.value = 'reconnecting'
  await wait(650)
  state.value = 'idle'
}

function simulateDisconnect() {
  state.value = 'disconnected'
  moreOpen.value = false
}

function endConversation() {
  state.value = 'ended'
  moreOpen.value = false
}

function onComposerKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault()
    if (canSend.value) void send()
  }
}

function now() {
  return new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit' }).format(new Date())
}

function wait(milliseconds: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds))
}
</script>

<template>
  <div class="chat-workspace">
    <aside class="conversation-sidebar" aria-label="演示会话列表">
      <button class="new-chat-button" @click="emit('newConversation')"><span aria-hidden="true">＋</span> 新咨询</button>
      <div class="conversation-search"><span aria-hidden="true">⌕</span><input v-model="sessionSearch" aria-label="搜索历史会话" placeholder="搜索历史会话" /></div>
      <div class="conversation-group-title"><span>最近</span><span class="sample-label">演示</span></div>
      <div class="conversation-menu">
        <button
          v-for="conversation in visibleConversations"
          :key="conversation.id"
          :class="['conversation-item', { selected: conversation.id === conversationId }]"
          @click="emit('openConversation', conversation)"
        >
          <span class="conversation-item-icon" aria-hidden="true">✳</span>
          <span class="conversation-item-copy"><strong>{{ conversation.title }}</strong><small>{{ conversation.updatedAt }}</small></span>
          <span class="conversation-item-dot" aria-hidden="true"></span>
        </button>
      </div>
      <div v-if="sessionSearch && !visibleConversations.length" class="sidebar-empty">没有匹配的演示会话</div>
      <div class="sidebar-bottom-note"><span>ⓘ</span><p>演示内容仅在本机页面内存中保留。</p></div>
    </aside>

    <section class="chat-main" aria-label="聊天内容">
      <header class="chat-header">
        <button class="mobile-back" aria-label="返回首页" @click="emit('home')">‹</button>
        <div class="assistant-avatar" aria-hidden="true"><span>✳</span><i></i></div>
        <div class="assistant-heading">
          <div class="assistant-name-line"><h1>{{ state === 'agent-connected' ? '演示客服 · 林老师' : 'Origin 智能助手' }}</h1><span class="demo-mini-tag">模拟</span></div>
          <div class="assistant-presence"><span :class="['presence-dot', { 'presence-away': state === 'queued' || state === 'disconnected' }]" aria-hidden="true"></span>{{ state === 'queued' ? '正在模拟排队' : state === 'disconnected' ? '连接已中断' : state === 'reconnecting' ? '正在重新连接…' : state === 'ended' ? '会话已结束' : state === 'agent-connected' ? '模拟人工已接入' : '在线 · 本地模拟' }}</div>
        </div>
        <button class="transfer-button" :disabled="state === 'queued' || state === 'agent-connected' || state === 'ended'" @click="requestHuman"><span aria-hidden="true">♧</span><span class="transfer-label">转人工</span></button>
        <div class="more-wrap">
          <button class="more-button" aria-label="更多操作" :aria-expanded="moreOpen" @click="moreOpen = !moreOpen">···</button>
          <div v-if="moreOpen" class="more-menu">
            <button :disabled="state !== 'disconnected'" @click="reconnect">重新连接</button>
            <button :disabled="state === 'ended'" @click="endConversation">结束会话</button>
            <button @click="simulateDisconnect">演示连接中断</button>
          </div>
        </div>
      </header>

      <div class="chat-demo-ribbon"><span class="demo-dot"></span> 体验模式：消息和客服状态均为本地模拟，不会连接真实服务</div>

      <div v-if="state === 'queued'" class="handoff-banner queue-banner" role="status"><span class="queue-spinner"></span><div><strong>正在模拟排队</strong><small>当前没有连接真实客服，稍候将展示演示接入状态。</small></div><span class="queue-count">演示队列</span></div>
      <div v-else-if="state === 'agent-connected'" class="handoff-banner connected-banner" role="status"><span class="connected-icon">✓</span><div><strong>演示客服已接入</strong><small>当前接待身份：演示客服 · 林老师</small></div><span class="demo-mini-tag">非真实服务</span></div>
      <div v-else-if="state === 'disconnected' || state === 'reconnecting'" class="handoff-banner disconnected-banner" role="alert"><span class="disconnected-icon">!</span><div><strong>{{ state === 'disconnected' ? '连接中断' : '正在重新连接…' }}</strong><small>演示消息不会丢失；重新连接仅切换本地状态。</small></div><button class="retry-connect" :disabled="state === 'reconnecting'" @click="reconnect">{{ state === 'disconnected' ? '重新连接' : '连接中…' }}</button></div>
      <div v-else-if="state === 'ended'" class="handoff-banner ended-banner" role="status"><span class="ended-icon">✓</span><div><strong>会话已结束</strong><small>你可以开始新的演示咨询。</small></div><button class="retry-connect" @click="emit('newConversation')">新咨询</button></div>

      <div class="chat-scroll-area" ref="messageList" @scroll="onListScroll">
        <div v-if="messages.length === 0" class="chat-welcome">
          <div class="welcome-symbol" aria-hidden="true"><span>✳</span></div>
          <span class="chat-eyebrow">ORIGIN SUPPORT · DEMO</span>
          <h2>你好，我是 Origin 智能助手</h2>
          <p>可以先描述你遇到的问题。我会根据本地演示资料给出示例回答。</p>
          <div class="suggestion-list" aria-label="建议问题">
            <button @click="draft = '登录时提示账号或密码错误，怎么办？'; void send()">登录问题该如何处理？ <span>↗</span></button>
            <button @click="draft = '如何安全地保护我的账号？'; void send()">如何保护账号安全？ <span>↗</span></button>
            <button @click="requestHuman">我想申请人工客服 <span>↗</span></button>
          </div>
        </div>

        <div v-else class="message-thread">
          <div class="day-divider"><span></span><small>今天</small><span></span></div>
          <article v-for="message in messages" :key="message.id" :class="['message-row', `from-${message.sender}`]">
            <div v-if="message.sender !== 'customer'" :class="['message-avatar', { 'agent-message-avatar': message.sender === 'agent' }]" aria-hidden="true">{{ message.sender === 'agent' ? '林' : '✳' }}</div>
            <div class="message-column">
              <div v-if="message.sender !== 'customer'" class="message-sender">{{ message.sender === 'agent' ? '演示客服 · 林老师' : 'Origin 智能助手' }}</div>
              <div :class="['message-bubble', { 'user-bubble': message.sender === 'customer', 'agent-bubble': message.sender === 'agent', 'failed-bubble': message.failed }]">
                <p>{{ message.content }}</p>
                <div v-if="message.sources?.length" class="source-list">
                  <span class="source-label">来源 · 本地演示</span>
                  <span v-for="source in message.sources" :key="source" class="source-chip"><span aria-hidden="true">▤</span>{{ source }}</span>
                </div>
                <div v-if="message.disclaimer" class="answer-disclaimer"><span>ⓘ</span>{{ message.disclaimer }}</div>
              </div>
              <div class="message-time">{{ message.createdAt }}</div>
              <button v-if="message.failed" class="message-retry" @click="send(true)">↻ 手动重试</button>
            </div>
            <div v-if="message.sender === 'customer'" class="message-avatar user-message-avatar" aria-hidden="true">访</div>
          </article>
          <div v-if="state === 'answering'" class="message-row from-assistant">
            <div class="message-avatar" aria-hidden="true">✳</div>
            <div class="message-column"><div class="message-sender">Origin 智能助手 · 本地模拟</div><div class="typing-bubble" aria-label="正在生成模拟回答"><i></i><i></i><i></i></div></div>
          </div>
        </div>
      </div>
      <button v-if="newMessageNotice" class="new-message-toast" @click="scrollToLatest()">有新消息，回到底部 ↓</button>

      <footer class="composer-area">
        <div class="composer-box">
          <label class="sr-only" for="chat-draft">发送消息</label>
          <textarea
            id="chat-draft"
            v-model="draft"
            :disabled="state === 'ended' || state === 'disconnected' || state === 'reconnecting'"
            maxlength="2000"
            rows="1"
            placeholder="输入你的问题……"
            @keydown="onComposerKeydown"
          ></textarea>
          <button class="send-button" :disabled="!canSend" aria-label="发送消息" @click="send()"><span aria-hidden="true">↑</span></button>
        </div>
        <div class="composer-meta"><span>Enter 发送 · Shift + Enter 换行</span><span>{{ draft.length }} / 2000</span></div>
      </footer>
    </section>
  </div>
</template>
