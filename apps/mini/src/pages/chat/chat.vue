<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import type { ChatMessage } from '../../../../../packages/contracts/src/index'
import { answerFromDemoKnowledge, conversations } from '../../../../../packages/mock-data/src/index'
import { createLocalId } from '../../../../../packages/domain/src/index'

const draft = ref('')
const messages = ref<ChatMessage[]>([])
const state = ref<'idle' | 'answering' | 'failed' | 'queued' | 'agent-connected' | 'disconnected' | 'reconnecting' | 'ended'>('idle')
const lastQuestion = ref('')
const moreOpen = ref(false)
const scrollTarget = ref('')
const stateLabel = computed(() => ({
  idle: '在线 · 本地模拟', answering: '正在生成模拟回答…', failed: '回答失败，可手动重试', queued: '正在模拟排队',
  'agent-connected': '模拟人工已接入', disconnected: '连接已中断', reconnecting: '正在重新连接…', ended: '会话已结束',
}[state.value]))

onLoad((options) => {
  const conversationId = typeof options?.conversation === 'string' ? options.conversation : ''
  if (conversationId) {
    const existing = conversations.find((conversation) => conversation.id === conversationId)
    if (existing) {
      messages.value = [...existing.messages]
      state.value = existing.messages.some((message) => message.sender === 'agent') ? 'agent-connected' : 'idle'
      scrollToLatest()
    }
    return
  }
  const message = typeof options?.message === 'string' ? options.message : ''
  if (message) {
    draft.value = message
    void send()
  }
  if (options?.human === '1') void requestHuman()
})

function send(retry = false) {
  const question = retry ? lastQuestion.value : draft.value.trim()
  if (!question || state.value === 'answering' || state.value === 'disconnected' || state.value === 'reconnecting' || state.value === 'ended') return
  if (!retry) {
    messages.value.push({ id: createLocalId('user'), sender: 'customer', content: question, createdAt: clock() })
    draft.value = ''
  }
  lastQuestion.value = question
  state.value = 'answering'
  scrollToLatest()
  setTimeout(() => {
    if (state.value === 'queued' || state.value === 'agent-connected' || state.value === 'ended' || state.value === 'disconnected') return
    if (question === '演示失败' && !retry) {
      messages.value.push({
        id: createLocalId('failed'), sender: 'assistant', content: '模拟服务暂时未能生成回答。请稍后手动重试；本演示不会自动重复发送。', createdAt: clock(), failed: true,
      })
      state.value = 'failed'
    } else {
      const answer = answerFromDemoKnowledge(question)
      messages.value.push({
        id: createLocalId('assistant'), sender: 'assistant', content: answer.content, createdAt: clock(), sources: answer.sources, disclaimer: answer.disclaimer,
      })
      state.value = 'idle'
    }
    scrollToLatest()
  }, 650)
}

function requestHuman() {
  if (state.value === 'queued' || state.value === 'agent-connected' || state.value === 'ended') return
  if (!messages.value.length) {
    messages.value.push({ id: createLocalId('system'), sender: 'assistant', content: '正在演示人工接待流程，不会联系真实客服。', createdAt: clock() })
  }
  state.value = 'queued'
  scrollToLatest()
  setTimeout(() => {
    if (state.value !== 'queued') return
    messages.value.push({ id: createLocalId('agent'), sender: 'agent', content: '你好，我是演示客服林老师。当前为模拟接入，不会发送到真实客服工作台。', createdAt: clock() })
    state.value = 'agent-connected'
    scrollToLatest()
  }, 1400)
}

function reconnect() {
  if (state.value !== 'disconnected') return
  state.value = 'reconnecting'
  moreOpen.value = false
  setTimeout(() => { state.value = 'idle' }, 600)
}

function disconnect() {
  state.value = 'disconnected'
  moreOpen.value = false
}

function endConversation() {
  state.value = 'ended'
  moreOpen.value = false
}

function scrollToLatest() {
  scrollTarget.value = ''
  setTimeout(() => { scrollTarget.value = 'tail' }, 20)
}

function clock() {
  return new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

function goHome() {
  uni.navigateBack({ delta: 1 })
}
</script>

<template>
  <view class="mini-chat-page origin-theme">
    <view class="mini-chat-top">
      <button class="mini-back" aria-label="返回首页" @click="goHome">‹</button>
      <view class="mini-chat-avatar">✳<view></view></view>
      <view class="mini-chat-heading"><text class="mini-chat-name">{{ state === 'agent-connected' ? '演示客服 · 林老师' : 'Origin 智能助手' }}</text><text class="mini-chat-status"><view :class="['mini-status-dot', { waiting: state === 'queued' }]" />{{ stateLabel }}</text></view>
      <button class="mini-human-button" :disabled="state === 'queued' || state === 'agent-connected' || state === 'ended'" @click="requestHuman">♧ 转人工</button>
      <button class="mini-more-button" aria-label="更多操作" :aria-expanded="moreOpen" @click="moreOpen = !moreOpen">···</button>
      <view v-if="moreOpen" class="mini-more-menu">
        <button :disabled="state !== 'disconnected'" @click="reconnect">重新连接</button>
        <button :disabled="state === 'ended'" @click="endConversation">结束会话</button>
        <button @click="disconnect">演示连接中断</button>
      </view>
    </view>

    <view class="mini-demo-ribbon"><view class="mini-demo-dot" /><text>本地体验模式 · 不连接真实服务</text></view>

    <view v-if="state === 'queued'" class="mini-state-banner queue"><view class="mini-state-symbol">◌</view><view><text>正在模拟排队</text><text>稍候将展示演示客服接入状态</text></view></view>
    <view v-else-if="state === 'agent-connected'" class="mini-state-banner connected"><view class="mini-state-symbol">✓</view><view><text>演示客服已接入</text><text>接待身份：演示客服 · 林老师</text></view></view>
    <view v-else-if="state === 'disconnected' || state === 'reconnecting'" class="mini-state-banner disconnected"><view class="mini-state-symbol">!</view><view><text>{{ state === 'disconnected' ? '连接中断' : '正在重新连接…' }}</text><text>连接恢复仅切换本地演示状态</text></view><button :disabled="state === 'reconnecting'" @click="reconnect">重连</button></view>
    <view v-else-if="state === 'ended'" class="mini-state-banner ended"><view class="mini-state-symbol">✓</view><view><text>会话已结束</text><text>可以返回首页开始新咨询</text></view></view>

    <scroll-view class="mini-message-scroll" scroll-y :scroll-into-view="scrollTarget">
      <view v-if="!messages.length" class="mini-chat-welcome">
        <view class="mini-chat-welcome-icon">✳</view>
        <text class="mini-chat-eyebrow">ORIGIN SUPPORT · DEMO</text>
        <text class="mini-chat-welcome-title">你好，我是 Origin 智能助手</text>
        <text class="mini-chat-welcome-copy">可以先描述你遇到的问题。我会根据本地演示资料给出示例回答。</text>
        <button class="mini-suggestion" @click="draft = '登录时提示账号或密码错误，怎么办？'; send()">登录问题该如何处理？ <text>↗</text></button>
        <button class="mini-suggestion" @click="draft = '如何安全地保护我的账号？'; send()">如何保护账号安全？ <text>↗</text></button>
        <button class="mini-suggestion" @click="requestHuman">我想申请人工客服 <text>↗</text></button>
      </view>

      <view v-else class="mini-message-list">
        <view class="mini-day-divider"><view /><text>今天</text><view /></view>
        <view v-for="message in messages" :id="message.id" :key="message.id" :class="['mini-message-row', `mini-from-${message.sender}`]">
          <view v-if="message.sender !== 'customer'" :class="['mini-message-avatar', { 'mini-agent-avatar': message.sender === 'agent' }]">{{ message.sender === 'agent' ? '林' : '✳' }}</view>
          <view class="mini-message-column">
            <text v-if="message.sender !== 'customer'" class="mini-message-sender">{{ message.sender === 'agent' ? '演示客服 · 林老师' : 'Origin 智能助手' }}</text>
            <view :class="['mini-message-bubble', { 'mini-user-bubble': message.sender === 'customer', 'mini-agent-bubble': message.sender === 'agent', 'mini-failed-bubble': message.failed }]">
              <text>{{ message.content }}</text>
              <view v-if="message.sources?.length" class="mini-source-list"><text class="mini-source-label">来源 · 本地演示</text><text v-for="source in message.sources" :key="source" class="mini-source">▤ {{ source }}</text></view>
              <view v-if="message.disclaimer" class="mini-answer-disclaimer">ⓘ {{ message.disclaimer }}</view>
            </view>
            <text class="mini-message-time">{{ message.createdAt }}</text>
            <button v-if="message.failed" class="mini-retry-button" @click="send(true)">↻ 手动重试</button>
          </view>
          <view v-if="message.sender === 'customer'" class="mini-message-avatar mini-user-avatar">访</view>
        </view>
        <view v-if="state === 'answering'" class="mini-message-row"><view class="mini-message-avatar">✳</view><view class="mini-message-column"><text class="mini-message-sender">Origin 智能助手 · 本地模拟</text><view class="mini-typing"><view /><view /><view /></view></view></view>
        <view id="tail" class="mini-message-tail" />
      </view>
    </scroll-view>

    <view class="mini-composer">
      <view class="mini-composer-box">
        <textarea v-model="draft" :disabled="state === 'ended' || state === 'disconnected' || state === 'reconnecting'" maxlength="2000" auto-height placeholder="输入你的问题……" placeholder-class="mini-composer-placeholder" />
        <button class="mini-send-button" :disabled="!draft.trim() || state === 'answering' || state === 'disconnected' || state === 'reconnecting' || state === 'ended'" aria-label="发送消息" @click="send()">↑</button>
      </view>
      <view class="mini-composer-meta"><text>发送即表示进入本地模拟 · 不发送敏感信息</text><text>{{ draft.length }}/2000</text></view>
    </view>
  </view>
</template>

<style scoped>
.mini-chat-page { display: flex; height: 100vh; flex-direction: column; background: var(--origin-surface); }
.mini-chat-top { position: relative; z-index: 10; display: flex; min-height: 104rpx; align-items: center; gap: 10rpx; padding: 7rpx 16rpx; border-bottom: 1rpx solid #e9efec; background: rgba(255,255,255,.97); }
.mini-back { width: 40rpx; height: 56rpx; flex: 0 0 40rpx; padding: 0; border: 0; background: transparent; color: #668278; font-size: 54rpx; line-height: 50rpx; }
.mini-chat-avatar { position: relative; width: 56rpx; height: 56rpx; flex: 0 0 56rpx; display: flex; align-items: center; justify-content: center; border: 1rpx solid #d2eee5; border-radius: 18rpx; background: linear-gradient(145deg,#f1fbf7,#dbf3ea); color: #138d79; font-size: 28rpx; }
.mini-chat-avatar view { position: absolute; right: -3rpx; bottom: -2rpx; width: 13rpx; height: 13rpx; border: 3rpx solid #fff; border-radius: 50%; background: #52bd96; }
.mini-chat-heading { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 6rpx; }
.mini-chat-name { overflow: hidden; color: var(--origin-ink); font-size: 20rpx; font-weight: 650; text-overflow: ellipsis; white-space: nowrap; }
.mini-chat-status { display: flex; align-items: center; gap: 7rpx; color: #879794; font-size: 15rpx; }
.mini-status-dot { width: 9rpx; height: 9rpx; border-radius: 50%; background: #43b48f; }
.mini-status-dot.waiting { background: #d8a64f; }
.mini-human-button { min-height: 58rpx; padding: 0 12rpx; border: 1rpx solid #dceae5; border-radius: 12rpx; background: #fff; color: #3d6d60; font-size: 16rpx; line-height: 56rpx; white-space: nowrap; }
.mini-more-button { width: 43rpx; height: 49rpx; flex: 0 0 43rpx; padding: 0; border: 1rpx solid #e5ece9; border-radius: 11rpx; background: #fff; color: #758985; font-size: 26rpx; line-height: 43rpx; }
.mini-more-menu { position: absolute; z-index: 12; top: 93rpx; right: 16rpx; width: 210rpx; padding: 7rpx; border: 1rpx solid #e4ece8; border-radius: 15rpx; background: #fff; box-shadow: 0 13rpx 30rpx rgba(28,61,52,.13); }
.mini-more-menu button { width: 100%; min-height: 60rpx; padding: 0 11rpx; border: 0; border-radius: 9rpx; background: transparent; color: #53666b; font-size: 17rpx; text-align: left; }
.mini-demo-ribbon { display: flex; min-height: 48rpx; align-items: center; gap: 9rpx; padding: 0 20rpx; border-bottom: 1rpx solid #f0f3f1; background: #fbfdfc; color: #91a09c; font-size: 15rpx; }
.mini-demo-ribbon .mini-demo-dot { width: 9rpx; height: 9rpx; flex-basis: 9rpx; }
.mini-state-banner { display: flex; min-height: 85rpx; align-items: center; gap: 12rpx; margin: 13rpx 14rpx 0; padding: 12rpx; border: 1rpx solid; border-radius: 15rpx; }
.mini-state-banner > view:nth-child(2) { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 6rpx; }
.mini-state-banner > view:nth-child(2) text:first-child { font-size: 17rpx; font-weight: 650; }
.mini-state-banner > view:nth-child(2) text:last-child { color: #84928f; font-size: 14rpx; }
.mini-state-symbol { width: 35rpx; height: 35rpx; flex: 0 0 35rpx; display: flex; align-items: center; justify-content: center; border-radius: 50%; font-size: 19rpx; }
.mini-state-banner.queue { border-color: #f0e2c9; background: #fffaf2; }
.mini-state-banner.queue .mini-state-symbol { background: #fff3de; color: #94713b; }
.mini-state-banner.queue > view:nth-child(2) text:first-child { color: #8e682c; }
.mini-state-banner.connected { border-color: #cfe9dd; background: #f3fbf7; }
.mini-state-banner.connected .mini-state-symbol { background: #dff3e8; color: #328467; }
.mini-state-banner.connected > view:nth-child(2) text:first-child { color: #337a63; }
.mini-state-banner.disconnected { border-color: #f0d9d3; background: #fff8f6; }
.mini-state-banner.disconnected .mini-state-symbol { background: #f8e5df; color: #b85648; }
.mini-state-banner.disconnected > view:nth-child(2) text:first-child { color: #a04e40; }
.mini-state-banner.ended { border-color: #dce8e2; background: #f7faf8; }
.mini-state-banner.ended .mini-state-symbol { background: #dff3e8; color: #328467; }
.mini-state-banner.ended > view:nth-child(2) text:first-child { color: #4f6960; }
.mini-state-banner button { min-height: 49rpx; padding: 0 10rpx; border: 1rpx solid #dce8e2; border-radius: 9rpx; background: #fff; color: #437969; font-size: 15rpx; line-height: 47rpx; }
.mini-message-scroll { min-height: 0; flex: 1; background: #fff; }
.mini-chat-welcome { display: flex; min-height: 100%; flex-direction: column; align-items: center; padding: 63rpx 36rpx 30rpx; text-align: center; }
.mini-chat-welcome-icon { width: 105rpx; height: 105rpx; display: flex; align-items: center; justify-content: center; border: 1rpx solid #d6eee4; border-radius: 35rpx; background: radial-gradient(circle at 32% 21%,#f4fffa,#dff5eb 63%,#ceeade); box-shadow: 0 13rpx 30rpx rgba(27,151,122,.12); color: #15927c; font-size: 49rpx; transform: rotate(-8deg); }
.mini-chat-eyebrow { margin-top: 30rpx; color: #9caaa4; font-size: 14rpx; font-weight: 650; letter-spacing: 3rpx; }
.mini-chat-welcome-title { margin-top: 16rpx; color: #243e4b; font-size: 30rpx; font-weight: 650; }
.mini-chat-welcome-copy { max-width: 500rpx; margin-top: 10rpx; color: #7e8e97; font-size: 18rpx; line-height: 1.7; }
.mini-suggestion { display: flex; width: 100%; min-height: 78rpx; align-items: center; justify-content: space-between; margin-top: 11rpx; padding: 0 19rpx; border: 1rpx solid #e5eeea; border-radius: 15rpx; background: #fff; color: #4c626b; font-size: 18rpx; text-align: left; }
.mini-suggestion:first-of-type { margin-top: 29rpx; }
.mini-suggestion text { color: #83b3a5; font-size: 26rpx; }
.mini-message-list { padding: 22rpx 15rpx; }
.mini-day-divider { display: flex; align-items: center; gap: 16rpx; margin: 4rpx 0 31rpx; }
.mini-day-divider view { height: 1rpx; flex: 1; background: #edf1ef; }
.mini-day-divider text { color: #a0aba9; font-size: 15rpx; }
.mini-message-row { display: flex; align-items: flex-start; gap: 12rpx; margin-bottom: 24rpx; }
.mini-from-customer { justify-content: flex-end; }
.mini-message-avatar { width: 44rpx; height: 44rpx; flex: 0 0 44rpx; display: flex; align-items: center; justify-content: center; border: 1rpx solid #d9eee5; border-radius: 14rpx; background: #eff9f4; color: #168d77; font-size: 19rpx; }
.mini-user-avatar { border-color: #d9e4ef; background: #edf3f8; color: #70859a; font-size: 15rpx; }
.mini-agent-avatar { border-color: #e8e0f0; background: #f5f0fa; color: #80699e; font-size: 16rpx; }
.mini-message-column { display: flex; max-width: 80%; flex-direction: column; align-items: flex-start; }
.mini-from-customer .mini-message-column { align-items: flex-end; }
.mini-message-sender { margin: 2rpx 0 9rpx 3rpx; color: #7c8e89; font-size: 14rpx; }
.mini-message-bubble { padding: 15rpx 18rpx; border: 1rpx solid #e5ece9; border-radius: 4rpx 18rpx 18rpx 18rpx; background: #fbfcfc; color: #435761; font-size: 18rpx; line-height: 1.75; overflow-wrap: anywhere; }
.mini-message-bubble > text { white-space: pre-wrap; }
.mini-user-bubble { border-color: #c9eadd; border-radius: 18rpx 4rpx 18rpx 18rpx; background: linear-gradient(135deg,#e2f5ed,#d5f0e7); color: #2f6252; }
.mini-agent-bubble { border-color: #e9e2f0; background: #fbf9fd; }
.mini-failed-bubble { border-color: #f1ded9; background: #fffaf9; color: #865c55; }
.mini-source-list { display: flex; flex-wrap: wrap; gap: 8rpx; margin-top: 13rpx; padding-top: 11rpx; border-top: 1rpx solid #dbe7e1; }
.mini-source-label { width: 100%; color: #81938c; font-size: 13rpx; }
.mini-source { padding: 6rpx 8rpx; border: 1rpx solid #dcebe4; border-radius: 8rpx; background: #f4faf7; color: #4f806e; font-size: 14rpx; }
.mini-answer-disclaimer { margin-top: 11rpx; padding: 8rpx 10rpx; border-radius: 8rpx; background: #f4f7f5; color: #75847f; font-size: 13rpx; line-height: 1.5; }
.mini-message-time { margin: 7rpx 2rpx 0; color: #a5b0ae; font-size: 13rpx; }
.mini-retry-button { margin-top: 6rpx; padding: 2rpx 0; border: 0; background: transparent; color: #bd695b; font-size: 15rpx; text-align: left; }
.mini-typing { display: flex; align-items: center; gap: 6rpx; padding: 17rpx; border: 1rpx solid #e5ece9; border-radius: 4rpx 18rpx 18rpx; background: #fbfcfc; }
.mini-typing view { width: 7rpx; height: 7rpx; border-radius: 50%; background: #8abbaa; }
.mini-message-tail { height: 2rpx; }
.mini-composer { padding: 12rpx 14rpx calc(11rpx + env(safe-area-inset-bottom)); border-top: 1rpx solid #edf1ef; background: #fff; }
.mini-composer-box { display: flex; min-height: 84rpx; align-items: center; gap: 12rpx; padding: 9rpx 9rpx 9rpx 15rpx; border: 1rpx solid #dfe9e5; border-radius: 19rpx; background: #fcfdfd; }
.mini-composer-box textarea { min-width: 0; min-height: 48rpx; max-height: 140rpx; flex: 1; padding: 8rpx 0; color: #344c57; font-size: 19rpx; line-height: 1.6; }
.mini-composer-placeholder { color: #a0aeaf; }
.mini-send-button { width: 57rpx; height: 57rpx; flex: 0 0 57rpx; padding: 0; border: 0; border-radius: 17rpx; background: linear-gradient(140deg,#16aa97,#0b897b); color: #fff; font-size: 36rpx; line-height: 57rpx; }
.mini-send-button[disabled] { background: #dce8e3; }
.mini-composer-meta { display: flex; justify-content: space-between; padding: 8rpx 3rpx 0; color: #a3afad; font-size: 12rpx; }
</style>
