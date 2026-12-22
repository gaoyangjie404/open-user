<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ChatMessage, PortalConversation } from '../../../packages/contracts/src/index'
import { conversations as demoConversations } from '../../../packages/mock-data/src/index'
import { titleFromQuestion } from '../../../packages/domain/src/index'
import HomePage from './pages/HomePage.vue'
import ChatPage from './pages/ChatPage.vue'

const page = ref<'home' | 'chat'>('home')
const sessions = ref<PortalConversation[]>(demoConversations.map((item) => ({ ...item, messages: [...item.messages] })))
const activeId = ref<string | null>(null)
const activeMessages = ref<ChatMessage[]>([])
const pendingQuestion = ref('')
const pendingHuman = ref(false)
const activeSession = computed(() => sessions.value.find((item) => item.id === activeId.value))

function startConversation(question = '', human = false) {
  activeId.value = `demo-${Date.now().toString(36)}`
  activeMessages.value = []
  pendingQuestion.value = question
  pendingHuman.value = human
  page.value = 'chat'
}

function openConversation(conversation: PortalConversation) {
  activeId.value = conversation.id
  activeMessages.value = [...conversation.messages]
  pendingQuestion.value = ''
  pendingHuman.value = false
  page.value = 'chat'
}

function updateMessages(messages: ChatMessage[]) {
  activeMessages.value = messages
  if (!activeId.value || messages.length === 0) return
  const firstQuestion = titleFromQuestion(messages.find((message) => message.sender === 'customer')?.content ?? '新咨询')
  const next: PortalConversation = {
    id: activeId.value,
    title: firstQuestion,
    updatedAt: '刚刚',
    status: messages.some((message) => message.sender === 'agent') ? 'ACTIVE' : 'AI',
    messages: [...messages],
  }
  sessions.value = [next, ...sessions.value.filter((item) => item.id !== activeId.value)]
}

function goHome() {
  page.value = 'home'
  pendingQuestion.value = ''
  pendingHuman.value = false
}
</script>

<template>
  <div class="portal-shell origin-theme">
    <header :class="['topbar', { 'chat-mobile-hidden': page === 'chat' }]">
      <a class="brand" href="#home" aria-label="Origin 首页" @click.prevent="goHome">
        <span class="brand-mark" aria-hidden="true"><span></span><span></span></span>
        <span class="brand-word">Origin</span>
        <span class="brand-divider"></span>
        <span class="brand-subtitle">用户服务</span>
      </a>

      <nav class="desktop-nav" aria-label="主导航">
        <button :class="['nav-link', { active: page === 'home' }]" @click="goHome">首页</button>
        <button class="nav-link unavailable-nav" disabled title="服务中心页面待下一轮实现">服务中心<small>待开放</small></button>
        <button :class="['nav-link', { active: page === 'chat' }]" @click="startConversation()">在线客服</button>
        <button class="nav-link unavailable-nav" disabled title="消息中心页面待下一轮实现">消息中心<small>待开放</small></button>
      </nav>

      <div class="account-preview">
        <span class="demo-pill"><span class="demo-dot"></span>本地演示</span>
        <span class="avatar" aria-hidden="true">访</span>
        <span class="account-name">体验访客</span>
      </div>
    </header>

    <main class="page-stage">
      <HomePage
        v-if="page === 'home'"
        :conversations="sessions"
        @open-chat="startConversation"
        @open-conversation="openConversation"
      />
      <ChatPage
        v-else
        :key="activeId ?? 'new'"
        :conversation-id="activeId ?? 'demo-new'"
        :initial-messages="activeMessages"
        :initial-question="pendingQuestion"
        :start-with-human="pendingHuman"
        :conversations="sessions"
        @home="goHome"
        @new-conversation="startConversation()"
        @open-conversation="openConversation"
        @messages-change="updateMessages"
      />
    </main>

    <nav v-if="page === 'home'" class="mobile-bottom-nav" aria-label="门户导航">
      <button class="mobile-tab active" aria-current="page" @click="goHome"><span aria-hidden="true">⌂</span>首页</button>
      <button class="mobile-tab" disabled><span aria-hidden="true">▦</span>服务<small>待开放</small></button>
      <button class="mobile-tab" disabled><span aria-hidden="true">▤</span>消息<small>待开放</small></button>
      <button class="mobile-tab" disabled><span aria-hidden="true">♙</span>我的<small>待开放</small></button>
    </nav>

    <footer v-if="page === 'home'" class="portal-footer">
      <span>© 2026 Origin</span>
      <span>用户服务门户体验版</span>
      <span>请勿在咨询中发送密码、验证码或令牌</span>
    </footer>
    <span class="sr-only" aria-live="polite">{{ activeSession?.title ?? '' }}</span>
  </div>
</template>
