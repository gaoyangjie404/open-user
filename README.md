# Origin 用户服务门户（open-user）

`open-user/` 是独立的外部用户服务门户原型，与 `open-vue/` 管理后台和 Java 后端分开。当前首轮覆盖 PC/H5 首页、聊天页和微信小程序首页、聊天页；所有会话、FAQ、公告卡片和客服状态都由本地模拟数据提供，不访问后端或浏览器存储。

## 技术架构

```
┌─────────────────────────────────────────────────────────────────────┐
│  open-user（npm workspaces 单仓多端，无根依赖安装锁文件）            │
│                                                                     │
│  apps/web ────────────┐   Vue 3 + TypeScript + Vite 7               │
│  PC/H5 响应式首页/聊天 │   原生 HTML/Vue 控件，无 UI 组件库          │
│                       │                                             │
│  apps/mini ───────────┤   uni-app Vue 3 + TypeScript               │
│  微信小程序/H5 首页/聊天│   DCloud uni-preset-vue#vite-ts 模板      │
│                       │                                             │
│  packages/ ───────────┘   contracts：跨端数据契约                    │
│   ├─ domain/           会话状态与业务类型                           │
│   ├─ mock-data/       演示数据与模拟 AI 回复                       │
│   └─ design-tokens/   跨端颜色、字体、间距、圆角变量               │
└─────────────────────────────────────────────────────────────────────┘
                          │
        当前：纯本地模拟，不发起任何网络请求
        正式接入（待评审）：/api/user/** 外部用户主体 → 复用共享
        AI/客服业务服务 → Gateway 路由与鉴权
```

- **分层约定**：共享层只放平台无关的契约、领域类型、模拟数据与设计变量；不把 DOM、fetch 流或 WebSocket 放进共享领域层。两端分别维护组件、响应式与导航。
- **设计系统**：跨端变量位于 `packages/design-tokens/src/tokens.css`；浅色基调、青绿主色与少量磨砂浮层，聊天消息使用实色高对比表面，尊重减少动态效果设置，触控区至少 44px。
- **组件策略**：首轮不安装 UI 组件库，Web 用浏览器原生控件，小程序用 `view/text/button/textarea`；后续若引入 TDesign，先核对 Web 版与 uni-app 版维护状态、组件差异、授权与目标平台兼容。
- **与后台隔离**：不把管理员账号当外部用户，不调用 `/api/auth/**`、`/api/system/**`、`/api/ai/**` 或 `/ws/ai/**`；源码中暂无 `/api/user/**` 外部身份接口，接入前先评审身份与租户边界（详见[评估文档](docs/assessment.md)）。

## 工程结构

```text
open-user/
├─ apps/
│  ├─ web/                 # Vue 3 + TypeScript + Vite，PC/H5 响应式
│  │  └─ src/pages/        # HomePage.vue、ChatPage.vue
│  └─ mini/                # uni-app Vue 3 + TypeScript，微信小程序/H5
│     └─ src/pages/        # index/index.vue、chat/chat.vue
├─ packages/
│  ├─ contracts/           # 平台无关的用户端数据契约
│  ├─ domain/              # 会话状态及业务类型
│  ├─ mock-data/           # 独立演示数据和模拟 AI 回复
│  └─ design-tokens/       # 跨端颜色、字体、间距和圆角变量
└─ docs/
   ├─ assessment.md        # 页面清单、已实现接口和接口差距
   └─ first-phase.md       # 首轮页面与交互说明
```

## 功能总览（首轮）

| 页面 | 端 | 功能 |
| --- | --- | --- |
| 首页 | PC/H5/小程序 | 欢迎与新咨询入口、快捷咨询、FAQ、公告样例、最近演示会话；PC 导航仅首页与在线客服可用，其余标明待开放；移动端保留首页/服务/消息/我的四项结构，后三项禁用并标明待开放 |
| AI/人工客服聊天 | PC/H5/小程序 | 本地模拟对话、FAQ 匹配来源、无来源免责声明、申请人工队列、连接/回答状态；PC 为会话列表侧栏 + 聊天主区，移动端隐藏会话列表、顶部客服状态、底部输入 |

### 演示交互

- 首页问题输入、FAQ 点选进入聊天；聊天内可开始新对话、发消息、手动重试模拟失败、申请人工、模拟重连或结束会话。
- 模拟问候不声称调用 AI；FAQ 精确匹配标记"模拟知识命中"并给模拟来源；未匹配回答标明"本地演示回答，不代表正式服务，当前无知识库依据"。
- 输入 `演示失败` 展示可手动重试的失败状态；申请人工先显示排队，随后出现"模拟客服已接入"标签；所有状态为本机演示，不联系真人。
- 消息只存于当前页面运行内存，刷新不保证恢复；模拟数据同步返回，正式 API 接入时需补 loading、错误重试与空状态。

### 后续页面（待接入）

服务中心、历史会话、消息中心、公告列表与详情、个人中心、登录、帮助与反馈、账号安全——页面方案可扩展，但外部身份、租户入口归属、跨端绑定和公告受众范围均为待决策项，见[评估文档](docs/assessment.md)。

## 启动与构建

```powershell
# Web（PC/H5），开发地址 http://127.0.0.1:5174
cd apps/web
npm.cmd run dev

# 小程序 H5 预览 http://127.0.0.1:5175
cd apps/mini
npm.cmd run dev:h5

# 微信小程序构建（未配置 AppID，需在微信开发者工具导入 dist/build/mp-weixin）
cd apps/mini
npm.cmd run build:mp-weixin
```

各端命令：`npm run type-check`（vue-tsc 类型检查）、`npm run build`（Web 类型检查 + 打包）、mini 的 `build:h5` 与 `build:mp-weixin`。依赖按用户确认以 `npm install --no-package-lock` 安装，未生成锁文件。

## 验证记录

- Web：`npm run build`（vue-tsc 类型检查 + vite 打包）通过；本地开发服务器返回 HTTP 200。
- mini：`type-check`、`build:h5`、`build:mp-weixin` 全部通过；H5 预览返回 HTTP 200。微信目标仅完成编译，未在微信开发者工具或真机验证。
- 修复项：mini 的 Vite 配置兼容当前 DCloud CJS 插件嵌套 default 导出；新增 `apps/mini/index.html` 作为 H5 入口；Web 构建中异步等待后的状态比较 TS2367 提取到 `responseWasInterrupted()`。
- 未覆盖：锁文件、自动化测试、浏览器与微信开发者工具视觉回归、真实后端联调（外部接口开发前需先评审身份与租户方案）。

## 官方参考

- [Vue TypeScript Composition API](https://vuejs.org/guide/typescript/composition-api.html)
- [Vite Guide](https://vite.dev/guide/)
- [uni-app CLI quick start](https://uniapp.dcloud.net.cn/quickstart-cli.html)
- [uni-app pages.json](https://uniapp.dcloud.net.cn/collocation/pages.html)
- [DCloud uni-preset-vue TypeScript template](https://gitee.com/dcloud/uni-preset-vue)

实施评估和待决策事项见 [`docs/assessment.md`](docs/assessment.md)，首轮页面与交互说明见 [`docs/first-phase.md`](docs/first-phase.md)。
