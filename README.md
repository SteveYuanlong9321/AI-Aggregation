# AI Aggregation

**多 AI 模型聚合平台**，目标是在一个统一、简洁的界面中使用不同厂商提供的 AI 模型。

项目采用静态前端 + Cloudflare Workers 后端，目前已接入 Google Gemini 和智谱 GLM 的对话 API。用户需要自行提供对应服务商的 API Key（BYOK）。

## 当前接入模型

| 服务商 | 模型 | Model ID | 状态 |
| --- | --- | --- | --- |
| Google | Gemini 4 Hydrogen、Gemini 4 Helium | `gemini-4-hydrogen` `gemini-4-helium` | 已接入 |
| 智谱 AI | GLM-4.7-Flash | `glm-4.7-flash` | 已接入 |

模型可用性、免费额度、速率限制及价格以服务商官方最新政策为准。免费层通常有调用频率或用量限制，不代表无限量免费。

## 当前功能

- [x] 响应式聊天界面，支持桌面和移动设备。
- [x] Gemini / GLM 模型切换。
- [x] 通过 Cloudflare Workers 转发模型 API 请求。
- [x] 用户自行填写 Gemini 或 GLM API Key（BYOK）。
- [x] 本地对话历史记录。
- [x] 中文 / English 界面切换。
- [x] PWA 基础配置。
- [ ] 流式输出。
- [ ] Markdown 和代码块的完善渲染。
- [ ] 更完善的请求频率限制及用量保护。
- [ ] 更多模型供应商。

## 技术架构

| 部分 | 技术 | 作用 |
| --- | --- | --- |
| 前端托管 | GitHub Pages | 发布网页界面 |
| 前端 | HTML、CSS、JavaScript | 聊天界面及交互 |
| 后端 | Cloudflare Workers | 接收请求并转发至模型供应商 |
| AI 模型 | Gemini 4 Hydrogen、GLM-4.7-Flash | 提供 AI 对话能力 |

前端通过 HTTPS 请求 Cloudflare Worker 的统一接口：

`POST https://ai-aggregation.hyl120309.workers.dev/v1/chat`

Worker 根据所选服务商，将请求转发到对应官方 API。当前版本由用户在网页设置中填写自己的 API Key；密钥随请求发送给 Worker 并用于上游调用，Worker 当前代码不将其写入持久化存储。请勿在公共或不可信设备上保存 API Key。

## 在线访问

https://steveyuanlong9321.github.io/AI-Aggregation/

## 本地预览

克隆仓库：

```bash
git clone https://github.com/SteveYuanlong9321/AI-Aggregation.git
cd AI-Aggregation
```

随后用浏览器打开项目根目录中的 `index.html` 即可预览前端。

当前版本没有构建步骤，也不需要安装额外依赖。真实模型调用依赖已部署的 Cloudflare Worker。

## API Key 与安全说明

- 不要将 Gemini、GLM 或其他服务商的 API Key 写入 `index.html`、`app.js` 等前端文件。
- 不要把 API Key 提交到 GitHub，也不要在聊天记录或公开截图中泄露密钥。
- API Key 默认只保留在当前页面内存中；只有主动勾选“记住”才会保存在当前浏览器的本地存储中。
- 本地存储不是加密保险库；共享设备或公共电脑请勿勾选记住密钥。
- Worker 负责转发请求，但来源校验本身不等于完整的身份验证或防滥用机制。
- 使用前请了解对应服务商的免费额度、计费规则和 API 使用条款。

## 后续开发方向

1. 增加流式输出，改善长回答体验。
2. 完善 Markdown、代码块及错误提示。
3. 增加请求频率限制和用量保护。
4. 根据实际需求评估接入更多官方模型。

## 项目说明

本项目是独立开发的多模型聚合网站，不代表 Google、智谱或其他 AI 服务商的官方产品。模型名称、接口能力、免费额度、速率限制及价格可能变化，请以服务商官方文档为准。
