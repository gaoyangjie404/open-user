<script setup lang="ts">
import { ref } from 'vue'
import { faqs, announcements, conversations } from '../../../../../packages/mock-data/src/index'

const question = ref('')
const expandedFaq = ref<string | null>(null)

function openChat(message = '', human = false) {
  const query = message ? `?message=${encodeURIComponent(message)}` : ''
  const humanQuery = human ? `${query}${query ? '&' : '?'}human=1` : query
  uni.navigateTo({ url: `/pages/chat/chat${humanQuery}` })
}

function openConversation(id: string) {
  uni.navigateTo({ url: `/pages/chat/chat?conversation=${encodeURIComponent(id)}` })
}

function ask() {
  if (question.value.trim()) openChat(question.value.trim())
}
</script>

<template>
  <view class="mini-home origin-theme">
    <view class="mini-brand-row">
      <view class="mini-brand-lockup">
        <view class="mini-logo"><text>O</text></view>
        <view><text class="mini-brand">Origin</text><text class="mini-brand-caption">用户服务门户</text></view>
      </view>
      <view class="mini-guest"><view class="mini-demo-dot"></view><text>本地演示</text></view>
    </view>

    <view class="mini-hero">
      <view class="mini-hero-kicker"><view></view><text>ORIGIN SUPPORT</text></view>
      <text class="mini-title">你好，欢迎来到</text>
      <text class="mini-origin-title">Origin</text>
      <text class="mini-lead">有什么可以帮你？查找帮助，或直接描述你遇到的问题。</text>
      <view class="mini-question-box">
        <textarea v-model="question" maxlength="500" auto-height placeholder="输入你的问题……" placeholder-class="mini-placeholder" />
        <button class="mini-ask-button" :disabled="!question.trim()" @click="ask">开始咨询 <text>↗</text></button>
      </view>
      <text class="mini-private-note">仅本地交互，不会发送至真实服务</text>
      <view class="mini-orb" aria-hidden="true"><text>✳</text></view>
    </view>

    <view class="mini-section-title"><text>快捷服务</text><text class="mini-section-subtitle">为你提供简单入口</text></view>
    <view class="mini-shortcuts">
      <button class="mini-shortcut" @click="openChat()"><view class="shortcut-icon shortcut-ai">✳</view><view><text class="shortcut-title">AI 智能问答</text><text class="shortcut-subtitle">快速找到思路</text></view><text class="shortcut-arrow">›</text></button>
      <button class="mini-shortcut" @click="openChat('', true)"><view class="shortcut-icon shortcut-agent">◌</view><view><text class="shortcut-title">申请人工客服</text><text class="shortcut-subtitle">演示排队接入</text></view><text class="shortcut-arrow">›</text></button>
      <view class="mini-shortcut shortcut-disabled"><view class="shortcut-icon shortcut-feedback">↗</view><view><text class="shortcut-title">意见反馈</text><text class="shortcut-subtitle">正式入口尚未开放</text></view><text class="shortcut-coming">后续</text></view>
      <view class="mini-shortcut shortcut-disabled"><view class="shortcut-icon shortcut-help">?</view><view><text class="shortcut-title">帮助中心</text><text class="shortcut-subtitle">浏览下方常见问题</text></view><text class="shortcut-coming">下方</text></view>
    </view>

    <view class="mini-section-heading"><view><text class="mini-section-title">常见问题</text><text class="mini-section-subtitle">演示内容</text></view><text class="mini-heading-mark">FAQ</text></view>
    <view class="mini-faq-list">
      <view v-for="faq in faqs" :key="faq.id" class="mini-faq">
        <button class="mini-faq-question" :aria-expanded="expandedFaq === faq.id" @click="expandedFaq = expandedFaq === faq.id ? null : faq.id">
          <text>{{ faq.question }}</text><text class="mini-faq-toggle">{{ expandedFaq === faq.id ? '−' : '+' }}</text>
        </button>
        <view v-if="expandedFaq === faq.id" class="mini-faq-answer"><text>{{ faq.answer }}</text><button @click="openChat(faq.question)">继续咨询 ↗</button></view>
      </view>
    </view>

    <view class="mini-section-heading mini-announcement-heading"><view><text class="mini-section-title">最新公告</text><text class="mini-section-subtitle">仅为门户示例</text></view><text class="mini-heading-mark">NEWS</text></view>
    <view v-for="notice in announcements" :key="notice.id" class="mini-notice-card">
      <view class="mini-notice-mark">✳</view><view class="mini-notice-copy"><text class="mini-notice-title">{{ notice.title }}</text><text class="mini-notice-summary">{{ notice.summary }}</text><text class="mini-notice-date">{{ notice.date }}</text></view>
    </view>

    <view class="mini-section-heading mini-recent-heading"><view><text class="mini-section-title">最近会话</text><text class="mini-section-subtitle">静态演示记录</text></view><button class="mini-new-chat" @click="openChat()">新咨询 ↗</button></view>
    <button v-for="conversation in conversations" :key="conversation.id" class="mini-recent-card" @click="openConversation(conversation.id)">
      <view class="mini-recent-icon">✳</view><view class="mini-recent-copy"><text class="mini-recent-title">{{ conversation.title }}</text><text class="mini-recent-preview">{{ conversation.messages.at(-1)?.content }}</text></view><text class="mini-recent-arrow">›</text>
    </button>

    <view class="mini-disclaimer"><view class="mini-demo-dot"></view><text>演示数据不会保存，刷新后恢复为初始状态</text></view>
    <view class="mini-tabbar" aria-label="门户导航">
      <view class="mini-tab selected"><text class="mini-tab-icon">⌂</text><text>首页</text></view>
      <button class="mini-tab" disabled><text class="mini-tab-icon">▦</text><text>服务</text><text class="mini-tab-note">待开放</text></button>
      <button class="mini-tab" disabled><text class="mini-tab-icon">▤</text><text>消息</text><text class="mini-tab-note">待开放</text></button>
      <button class="mini-tab" disabled><text class="mini-tab-icon">♙</text><text>我的</text><text class="mini-tab-note">待开放</text></button>
    </view>
  </view>
</template>

<style scoped>
.mini-home { padding: 0 30rpx calc(148rpx + env(safe-area-inset-bottom)); }
.mini-brand-row { height: 94rpx; display: flex; align-items: center; justify-content: space-between; }
.mini-brand-lockup { display: flex; align-items: center; gap: 14rpx; }
.mini-logo { width: 48rpx; height: 48rpx; display: flex; align-items: center; justify-content: center; border-radius: 15rpx; background: linear-gradient(145deg,#19b7a2,var(--origin-brand-strong)); color: #fff; box-shadow: 0 6rpx 14rpx rgba(15,159,143,.2); }
.mini-logo text { font-size: 32rpx; font-weight: 500; }
.mini-brand-lockup > view:last-child { display: flex; flex-direction: column; gap: 2rpx; }
.mini-brand { color: #193445; font-size: 31rpx; font-weight: 700; letter-spacing: -1rpx; }
.mini-brand-caption { color: #81938f; font-size: 17rpx; letter-spacing: 1rpx; }
.mini-guest { display: flex; align-items: center; gap: 9rpx; padding: 9rpx 13rpx; border: 1rpx solid #cce9e1; border-radius: 999rpx; background: #f1fbf8; color: #317d70; font-size: 18rpx; }
.mini-demo-dot { width: 10rpx; height: 10rpx; flex: 0 0 10rpx; border-radius: 50%; background: #20a789; }
.mini-hero { position: relative; overflow: hidden; padding: 40rpx 28rpx 31rpx; border: 1rpx solid rgba(255,255,255,.95); border-radius: 30rpx; background: linear-gradient(145deg,rgba(255,255,255,.96),rgba(239,250,245,.93)); box-shadow: 0 14rpx 35rpx rgba(31,63,54,.07); }
.mini-hero::after { position: absolute; top: -130rpx; right: -115rpx; width: 340rpx; height: 340rpx; border: 1rpx solid rgba(43,177,153,.12); border-radius: 50%; content: ''; }
.mini-hero-kicker { display: flex; align-items: center; gap: 11rpx; color: #72928a; font-size: 16rpx; font-weight: 650; letter-spacing: 2rpx; }
.mini-hero-kicker view { width: 27rpx; height: 2rpx; background: #0f9f8f; }
.mini-title { display: block; margin-top: 28rpx; color: #1c3746; font-size: 45rpx; font-weight: 600; letter-spacing: -1rpx; }
.mini-origin-title { display: block; margin-top: -3rpx; color: var(--origin-brand-strong); font-size: 49rpx; font-weight: 650; }
.mini-lead { display: block; max-width: 520rpx; margin-top: 9rpx; color: #687d89; font-size: 22rpx; line-height: 1.7; }
.mini-question-box { position: relative; z-index: 1; display: flex; align-items: center; gap: 10rpx; margin-top: 27rpx; padding: 9rpx; border: 1rpx solid #dceae5; border-radius: 17rpx; background: #fff; box-shadow: 0 7rpx 20rpx rgba(36,81,69,.05); }
.mini-question-box textarea { min-width: 0; min-height: 58rpx; flex: 1; padding: 12rpx 7rpx 8rpx; color: #172b3a; font-size: 21rpx; line-height: 1.5; }
.mini-placeholder { color: #9aa8b4; }
.mini-ask-button { min-width: 145rpx; min-height: 75rpx; padding: 0 15rpx; border: 0; border-radius: 13rpx; background: linear-gradient(135deg,#12a897,#0b8f80); color: #fff; font-size: 20rpx; font-weight: 600; line-height: 75rpx; white-space: nowrap; }
.mini-ask-button text { margin-left: 4rpx; }
.mini-ask-button[disabled] { opacity: .45; }
.mini-private-note { display: block; margin-top: 13rpx; color: #8a999f; font-size: 16rpx; }
.mini-orb { position: absolute; top: 35rpx; right: 32rpx; width: 51rpx; height: 51rpx; display: flex; align-items: center; justify-content: center; border: 1rpx solid #d7eee5; border-radius: 17rpx; background: #e5f7ef; color: #149781; font-size: 27rpx; transform: rotate(10deg); }
.mini-section-title { color: #213b49; font-size: 29rpx; font-weight: 650; }
.mini-section-subtitle { display: block; margin-top: 5rpx; color: #93a19f; font-size: 16rpx; }
.mini-section-title + .mini-section-subtitle { margin-top: 5rpx; }
.mini-section-heading { display: flex; align-items: center; justify-content: space-between; margin: 33rpx 2rpx 14rpx; }
.mini-heading-mark { color: #9bb7ad; font-size: 16rpx; font-weight: 650; letter-spacing: 2rpx; }
.mini-shortcuts { display: grid; grid-template-columns: 1fr 1fr; gap: 13rpx; }
.mini-shortcut { display: flex; min-width: 0; min-height: 112rpx; align-items: center; gap: 11rpx; padding: 14rpx 12rpx; border: 1rpx solid #e2ece8; border-radius: 19rpx; background: rgba(255,255,255,.88); text-align: left; }
.mini-shortcut > view:nth-child(2) { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 7rpx; }
.shortcut-icon { width: 47rpx; height: 47rpx; flex: 0 0 47rpx; display: flex; align-items: center; justify-content: center; border-radius: 14rpx; font-size: 26rpx; }
.shortcut-ai { background: #e5f7f1; color: #119983; }
.shortcut-agent { background: #edf1fd; color: #7085cb; font-size: 34rpx; }
.shortcut-feedback { background: #f4effb; color: #9271bb; }
.shortcut-help { background: #fff4e4; color: #c18b41; font-size: 30rpx; }
.shortcut-title { overflow: hidden; color: #304b58; font-size: 18rpx; font-weight: 650; text-overflow: ellipsis; white-space: nowrap; }
.shortcut-subtitle { overflow: hidden; color: #84939e; font-size: 15rpx; text-overflow: ellipsis; white-space: nowrap; }
.shortcut-arrow { color: #91a9a1; font-size: 28rpx; }
.shortcut-disabled { opacity: .82; }
.shortcut-coming { padding: 4rpx 6rpx; border-radius: 6rpx; background: #f3f5f5; color: #8b9699; font-size: 14rpx; }
.mini-faq-list { overflow: hidden; border: 1rpx solid #e4ece8; border-radius: 18rpx; background: #fff; }
.mini-faq + .mini-faq { border-top: 1rpx solid #edf1ef; }
.mini-faq-question { display: flex; width: 100%; min-height: 87rpx; align-items: center; justify-content: space-between; gap: 12rpx; padding: 17rpx 19rpx; border: 0; background: #fff; color: #3c5260; font-size: 19rpx; line-height: 1.5; text-align: left; }
.mini-faq-toggle { display: flex; width: 35rpx; height: 35rpx; flex: 0 0 35rpx; align-items: center; justify-content: center; border: 1rpx solid #e6eeeb; border-radius: 50%; color: #688a80; font-size: 23rpx; }
.mini-faq-answer { padding: 0 20rpx 20rpx; color: #677986; font-size: 18rpx; line-height: 1.75; }
.mini-faq-answer > text { display: block; }
.mini-faq-answer button { margin-top: 12rpx; padding: 0; border: 0; background: transparent; color: #0c8f80; font-size: 17rpx; font-weight: 650; text-align: left; }
.mini-announcement-heading { margin-top: 34rpx; }
.mini-notice-card { display: flex; gap: 13rpx; margin-bottom: 11rpx; padding: 19rpx; border: 1rpx solid #e3ece9; border-radius: 17rpx; background: rgba(255,255,255,.88); }
.mini-notice-mark { width: 40rpx; height: 40rpx; flex: 0 0 40rpx; display: flex; align-items: center; justify-content: center; border-radius: 12rpx; background: #e6f6f1; color: #119883; font-size: 22rpx; }
.mini-notice-copy { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 8rpx; }
.mini-notice-title { color: #354b57; font-size: 19rpx; font-weight: 650; line-height: 1.5; }
.mini-notice-summary { color: #7e8e98; font-size: 16rpx; line-height: 1.65; }
.mini-notice-date { color: #a2adaf; font-size: 14rpx; }
.mini-recent-heading { margin-top: 34rpx; }
.mini-new-chat { min-height: 50rpx; padding: 0 11rpx; border: 0; background: transparent; color: #0c8f80; font-size: 17rpx; font-weight: 650; line-height: 50rpx; }
.mini-recent-card { display: flex; width: 100%; min-height: 86rpx; align-items: center; gap: 12rpx; margin-bottom: 9rpx; padding: 12rpx; border: 1rpx solid #e3ece9; border-radius: 15rpx; background: #fff; text-align: left; }
.mini-recent-icon { width: 42rpx; height: 42rpx; flex: 0 0 42rpx; display: flex; align-items: center; justify-content: center; border-radius: 13rpx; background: #eaf8f3; color: #118e7b; font-size: 22rpx; }
.mini-recent-copy { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 7rpx; }
.mini-recent-title { overflow: hidden; color: #344b58; font-size: 18rpx; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.mini-recent-preview { overflow: hidden; color: #8b999f; font-size: 15rpx; text-overflow: ellipsis; white-space: nowrap; }
.mini-recent-arrow { color: #a3b1ad; font-size: 29rpx; }
.mini-disclaimer { display: flex; align-items: center; gap: 9rpx; margin-top: 19rpx; color: #9aa6a4; font-size: 15rpx; }
.mini-tabbar { position: fixed; z-index: 10; right: 0; bottom: 0; left: 0; display: flex; height: calc(105rpx + env(safe-area-inset-bottom)); align-items: flex-start; justify-content: space-around; padding: 13rpx 18rpx env(safe-area-inset-bottom); border-top: 1rpx solid #e3ece8; background: rgba(255,255,255,.96); box-shadow: 0 -5rpx 20rpx rgba(30,68,56,.045); }
.mini-tab { display: flex; width: 25%; min-height: 78rpx; flex-direction: column; align-items: center; justify-content: center; gap: 2rpx; padding: 0; border: 0; background: transparent; color: #7d8c8a; font-size: 15rpx; line-height: 1.2; }
.mini-tab.selected { color: #0d9180; font-weight: 650; }
.mini-tab-icon { font-size: 26rpx; line-height: 1.2; }
.mini-tab-note { color: #87958f; font-size: 12rpx; }
.mini-tab[disabled] { background: transparent; opacity: .64; }
</style>
