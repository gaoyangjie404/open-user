# Origin 用户服务门户

`open-user/` 是独立的外部用户门户原型，与 `open-vue/` 管理后台分开。当前首轮覆盖 PC/H5 首页、聊天页和微信小程序首页、聊天页；所有会话、FAQ、公告卡片和客服状态都由本地模拟数据提供，不访问后端或浏览器存储。

## 工程结构

```text
open-user/
├─ apps/
│  ├─ web/                 # Vue 3 + TypeScript + Vite，PC/H5 响应式
│  └─ mini/                # uni-app Vue 3 + TypeScript，微信小程序/H5 页面
├─ packages/
│  ├─ contracts/           # 平台无关的用户端数据契约
│  ├─ domain/              # 会话状态及业务类型
│  ├─ mock-data/           # 独立演示数据和模拟 AI 回复
│  └─ design-tokens/       # 跨端颜色、字体、间距和圆角变量
└─ docs/
   ├─ assessment.md        # 页面清单、已实现接口和接口差距
   └─ first-phase.md       # 首轮页面与交互说明
```

## 首轮边界

- Web 和小程序页面使用各自的组件、导航和传输能力；共享契约、领域类型、模拟资料和设计变量。
- 演示状态有明确的“本地模拟”标签。模拟回答只在 FAQ 匹配时展示对应模拟来源；其余回答明确说明没有知识库依据。
- 不实现真实登录、不把后台管理员伪装成外部用户，不调用 `/api/auth/**`、`/api/ai/**`、`/api/system/**` 或 `/ws/ai/**`。
- 不新增后端代码、数据库迁移、生产请求或凭据；不接入 TDesign 依赖，待确定版本和 uni-app 兼容性后再评估。

## 依赖与验证

Web 使用 Vue 3、TypeScript 和 Vite，开发地址配置为 `http://127.0.0.1:5174`。小程序使用 DCloud 官方 `uni-preset-vue#vite-ts` 对齐的 Vue 3/Vite 编译器依赖版本。当前刻意未生成依赖锁文件，也未安装依赖、构建、测试或启动应用；执行这些操作前需先确认。

官方参考：

- [Vue TypeScript Composition API](https://vuejs.org/guide/typescript/composition-api.html)
- [Vite Guide](https://vite.dev/guide/)
- [uni-app CLI quick start](https://uniapp.dcloud.net.cn/quickstart-cli.html)
- [uni-app pages.json](https://uniapp.dcloud.net.cn/collocation/pages.html)
- [DCloud uni-preset-vue TypeScript template](https://gitee.com/dcloud/uni-preset-vue)

实施评估和待决策事项见 [`docs/assessment.md`](docs/assessment.md)。
