<script setup lang="ts">
import { ref } from 'vue'
import type { PortalConversation } from '../../../../packages/contracts/src/index'
import { announcements, faqs } from '../../../../packages/mock-data/src/index'

defineProps<{ conversations: PortalConversation[] }>()
const emit = defineEmits<{
  openChat: [question?: string, human?: boolean]
  openConversation: [conversation: PortalConversation]
}>()

const question = ref('')
const expandedFaq = ref<string | null>(null)

function ask(text = question.value) {
  emit('openChat', text.trim())
}
</script>

<template>
  <div class="home-page">
    <section class="welcome-panel glass-panel">
      <div class="welcome-copy">
        <div class="eyebrow"><span class="eyebrow-line"></span>YOUR SERVICE, MADE SIMPLE</div>
        <h1>你好，欢迎来到 <span>Origin</span></h1>
        <p class="welcome-lead">查找帮助，或者直接向智能助手描述你遇到的问题。</p>
        <form class="question-box" @submit.prevent="ask()">
          <label class="sr-only" for="home-question">输入你的问题</label>
          <span class="search-glyph" aria-hidden="true">⌕</span>
          <input id="home-question" v-model="question" maxlength="500" placeholder="输入你的问题……" />
          <button class="primary-button ask-button" type="submit" :disabled="!question.trim()">
            开始咨询 <span aria-hidden="true">↗</span>
          </button>
        </form>
        <div class="question-footnote">
          <span>⌘</span> 问题仅用于此页面的本地模拟，不会发送至真实服务
        </div>
      </div>
      <div class="welcome-art" aria-hidden="true">
        <div class="art-orbit orbit-one"></div>
        <div class="art-orbit orbit-two"></div>
        <div class="art-glow"></div>
        <div class="art-core"><span>O</span><i></i></div>
        <div class="art-chip chip-top"><span class="chip-spark">✳</span> 随时为你解答</div>
        <div class="art-chip chip-bottom"><span class="chip-check">✓</span> 清晰 · 可靠 · 贴心</div>
      </div>
      <div class="hero-glass-note"><span class="tiny-orb"></span> 面向每一次真实需求</div>
    </section>

    <section class="quick-services" aria-label="快捷服务">
      <button class="service-card service-ai" @click="emit('openChat')">
        <span class="service-icon icon-spark" aria-hidden="true">✳</span>
        <span class="service-text"><strong>AI 智能问答</strong><small>快速找到解决思路</small></span>
        <span class="service-arrow" aria-hidden="true">↗</span>
      </button>
      <button class="service-card service-human" @click="emit('openChat', undefined, true)">
        <span class="service-icon icon-human" aria-hidden="true">◌</span>
        <span class="service-text"><strong>申请人工客服</strong><small>查看人工接待演示</small></span>
        <span class="service-arrow" aria-hidden="true">↗</span>
      </button>
      <a class="service-card service-help" href="#faq">
        <span class="service-icon icon-help" aria-hidden="true">?</span>
        <span class="service-text"><strong>常见问题</strong><small>浏览常用帮助内容</small></span>
        <span class="service-arrow" aria-hidden="true">↓</span>
      </a>
      <div class="service-card service-feedback" aria-label="意见反馈尚未开放">
        <span class="service-icon icon-feedback" aria-hidden="true">↗</span>
        <span class="service-text"><strong>意见反馈</strong><small>正式反馈入口尚未开放</small></span>
        <span class="not-ready">后续开放</span>
      </div>
    </section>

    <section class="home-content-grid">
      <section id="faq" class="content-panel faq-panel">
        <div class="section-heading">
          <div>
            <div class="section-kicker">HELP CENTER <span></span></div>
            <h2>常见问题</h2>
          </div>
          <span class="sample-label">演示内容</span>
        </div>
        <div class="faq-list">
          <article v-for="(faq, index) in faqs" :key="faq.id" class="faq-item">
            <button class="faq-question" :aria-expanded="expandedFaq === faq.id" @click="expandedFaq = expandedFaq === faq.id ? null : faq.id">
              <span class="faq-index">0{{ index + 1 }}</span>
              <span>{{ faq.question }}</span>
              <span class="faq-chevron" aria-hidden="true">{{ expandedFaq === faq.id ? '−' : '+' }}</span>
            </button>
            <div v-if="expandedFaq === faq.id" class="faq-answer">
              <p>{{ faq.answer }}</p>
              <button class="text-button" @click="ask(faq.question)">继续咨询 <span aria-hidden="true">↗</span></button>
            </div>
          </article>
        </div>
      </section>

      <section class="content-panel announcements-panel">
        <div class="section-heading">
          <div>
            <div class="section-kicker">LATEST UPDATES <span></span></div>
            <h2>最新公告</h2>
          </div>
          <span class="sample-label">演示内容</span>
        </div>
        <article v-for="(notice, index) in announcements" :key="notice.id" class="announcement-item">
          <span :class="['announcement-mark', { 'mark-alt': index === 1 }]" aria-hidden="true">{{ index === 0 ? '✳' : 'i' }}</span>
          <div class="announcement-copy">
            <h3>{{ notice.title }}</h3>
            <p>{{ notice.summary }}</p>
            <time>{{ notice.date }}</time>
          </div>
          <span class="announcement-arrow" aria-hidden="true">↗</span>
        </article>
        <div class="announcement-footnote"><span>ⓘ</span> 这里不是后台内部通知或预警</div>
      </section>
    </section>

    <section class="content-panel recent-panel">
      <div class="section-heading recent-heading">
        <div>
          <div class="section-kicker">YOUR RECENT ACTIVITY <span></span></div>
          <h2>最近会话</h2>
        </div>
        <button class="text-button" @click="emit('openChat')">开始新咨询 <span aria-hidden="true">↗</span></button>
      </div>
      <div v-if="conversations.length" class="recent-list">
        <button v-for="conversation in conversations.slice(0, 3)" :key="conversation.id" class="recent-row" @click="emit('openConversation', conversation)">
          <span class="recent-avatar" aria-hidden="true">✳</span>
          <span class="recent-main"><strong>{{ conversation.title }}</strong><small>{{ conversation.messages.at(-1)?.content ?? '开始一段新的咨询' }}</small></span>
          <span class="recent-meta"><span :class="['status-tag', conversation.status.toLowerCase()]">{{ conversation.status === 'QUEUED' ? '等待人工' : conversation.status === 'ACTIVE' ? '人工客服' : 'AI 服务' }}</span><time>{{ conversation.updatedAt }}</time></span>
          <span class="recent-chevron" aria-hidden="true">›</span>
        </button>
      </div>
      <div v-else class="empty-recent"><span>✳</span><strong>还没有咨询记录</strong><small>开始咨询后，最近会话会显示在这里。</small></div>
      <div class="demo-disclaimer"><span class="demo-dot"></span> 以上会话来自静态演示数据，刷新后不会保存新内容</div>
    </section>
  </div>
</template>
