# AI Aggregation

**多 AI 模型聚合平台**，目标是在一个统一、简洁的界面中使用不同厂商提供的 AI 模型。

项目目前处于早期原型阶段，前端界面已建立，Gemini 和 GLM 的真实 API 尚未接入。

## 项目目标

- 在同一个聊天界面中切换不同 AI 模型。
- 逐步接入 Google Gemini、智谱 GLM 等模型。
- 支持连续对话、流式输出和 Markdown 内容展示。
- 在电脑、平板、手机及 Chromebook 上自适应显示。
- 后续支持更多模型、模型对比和用户自带 API Key。

## 当前进度

- [x] 建立响应式聊天页面。
- [x] 添加 Gemini / GLM 模型选择菜单（目前仅为界面功能）。
- [x] 添加本地对话历史记录。
- [x] 添加常用问题快捷入口。
- [x] 添加手机端侧边栏布局。
- [ ] 部署 Cloudflare Workers 后端。
- [ ] 接入 Gemini 官方 API。
- [ ] 接入智谱 GLM 官方 API。
- [ ] 实现真实模型回复及流式输出。
- [ ] 完善错误提示、请求状态和用量控制。

## 技术架构

项目计划采用前后端分离的方式：

| 部分 | 技术 | 作用 |
| --- | --- | --- |
| 前端托管 | GitHub Pages | 发布网页界面 |
| 前端 | HTML、CSS、JavaScript | 聊天界面及交互 |
| 后端 | Cloudflare Workers | 接收请求并安全调用模型 API |
| AI 模型 | Gemini、GLM | 提供 AI 对话能力 |

**重要：** GitHub Pages 只托管前端静态文件。浏览器不能直接保存或调用私密 API Key。后续所有模型请求都应发送到 Cloudflare Workers，再由后端调用模型供应商。

## 在线访问

GitHub Pages 发布完成后，可通过以下地址访问：

https://steveyuanlong9321.github.io/AI-Aggregation/

如果页面暂时无法打开，请检查仓库的 Pages 发布状态。

## 如何启用 GitHub Pages

1. 打开本仓库的 **Settings（设置）**。
2. 在左侧进入 **Pages**。
3. 在 **Build and deployment（构建和部署）** 中选择 **Deploy from a branch（从分支部署）**。
4. Branch 选择 `main`。
5. 目录选择 `/(root)`。
6. 点击 **Save（保存）**，等待 GitHub 完成部署。

## 本地预览

可以直接下载或克隆仓库：

```bash
git clone https://github.com/SteveYuanlong9321/AI-Aggregation.git
cd AI-Aggregation
```

随后用浏览器打开项目根目录中的 `index.html` 即可预览当前前端原型。

当前版本没有构建步骤，也不需要安装额外依赖。

## API 密钥与安全

- 不要将 Gemini、GLM 或其他服务商的 API Key 写入 `index.html`、`app.js`、`config.js` 等前端文件。
- 不要把 API Key 提交到 GitHub，也不要通过网页代码向访客公开密钥。
- 后端部署到 Cloudflare Workers 后，应使用 Workers Secrets 保存密钥。
- 不要在聊天记录、错误日志或公开截图中泄露密钥。
- 接入真实模型前，应加入请求频率限制和必要的用量保护，避免密钥被滥用或产生意外费用。

## 后续开发计划

### 第一阶段：打通基础对话

1. 创建 Cloudflare Worker 后端。
2. 在 Worker Secrets 中配置 Gemini 和 GLM API Key。
3. 为前端提供统一的模型请求接口。
4. 实现模型切换、真实回复和流式输出。
5. 在桌面浏览器及 Chromebook 上测试。

### 第二阶段：完善使用体验

- 优化 Markdown、代码块和长文本展示。
- 完善对话历史管理。
- 增加加载状态、错误提示和重试机制。
- 改善移动端及窄屏布局。

### 第三阶段：扩展模型与功能

- 接入更多官方模型 API。
- 研究多模型同时回答和结果对比。
- 研究用户自带 API Key（BYOK）模式。
- 根据实际使用情况评估账户、额度和费用管理功能。

## 项目说明

本项目是独立开发的多模型聚合网站，不代表 Google、智谱或其他 AI 服务商的官方产品。各模型的可用性、免费额度、速率限制及使用条款以对应服务商的最新政策为准。

使用模型：Gemini 4-Hydrogen、GLM4.7-Flash
