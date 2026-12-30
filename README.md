# AI Aggregation

**多 AI 模型聚合平台**，目标是在一个统一、简洁的界面中使用不同厂商提供的 AI 模型。

项目采用静态前端 + Cloudflare Workers 后端。前端托管于 GitHub Pages，Worker 负责接收聊天请求并转发至对应模型服务商的官方 API。项目采用 BYOK（Bring Your Own Key）方式，用户自行提供 API Key。

## 当前支持的模型服务商

- Google Gemini
- 智谱 AI GLM
- OpenAI GPT
- DeepSeek
- Anthropic Claude
- 阿里云 Qwen
- Moonshot Kimi

前端会根据所选服务商显示对应的模型选项。模型列表及 API 路由配置以仓库中的 `app.js` 和 Cloudflare Worker 当前部署版本为准。界面中列出的模型不代表每个模型都已使用真实 API Key 完成逐一调用测试；实际可用性、账号权限、免费额度、速率限制及价格以服务商官方政策为准。

### Google Gemini 模型 ID

Gemini 的默认选中模型为 **Gemini 4 Hydrogen**（`gemini-4-hydrogen`）；GLM 的默认选中模型为 **GLM-4.7 Flash**（`glm-4.7-flash`）。

| 界面名称 | 官方 Model ID |
| --- | --- |
| Gemini 4 Hydrogen（默认） | `gemini-4-hydrogen` |
| Gemini 4 Helium | `gemini-helium` |
| Gemini 4 Neon | `gemini-4-neon` |
| Gemini 4 Carbon | `gemini-4-carbon` |
| Gemini 4 Argon | `gemini-4-argon` |

**注意：** Gemini Helium 的官方 API Model ID 是 `gemini-helium`，并不是 `gemini-4-helium`。请以 [Google Gemini Helium 官方开发者文档](https://docs.cloud.google.com/gemini/platform/models/guides/gemini-helium) 为准。

## 当前功能

- [x] 响应式聊天界面，支持桌面和移动设备。
- [x] 多服务商切换：Gemini、GLM、GPT、DeepSeek、Claude、Qwen、Kimi。
- [x] 根据所选服务商动态显示模型选项。
- [x] 通过 Cloudflare Workers 转发模型 API 请求。
- [x] 用户自行填写各服务商 API Key（BYOK）。
- [x] API Key 默认保存在当前页面内存中，可选择记住在当前浏览器。
- [x] 本地对话历史记录。
- [x] 中文 / English 界面切换。
- [x] PWA 基础配置。
- [ ] 流式输出。
- [ ] Markdown 和代码块的完善渲染。
- [ ] 更完善的请求频率限制及用量保护。

## 技术架构

| 部分 | 技术 | 作用 |
| --- | --- | --- |
| 前端托管 | GitHub Pages | 发布网页界面 |
| 前端 | HTML、CSS、JavaScript | 聊天界面及交互 |
| 后端 | Cloudflare Workers | 接收请求并转发至模型供应商 |
| 数据存储 | 浏览器本地存储、Cloudflare D1 | 保存本地设置/项目后端所需数据 |
| AI 模型 | Gemini、GLM、GPT、DeepSeek、Claude、Qwen、Kimi | 提供 AI 对话能力 |

前端通过 HTTPS 请求 Cloudflare Worker 的统一接口：

`POST https://ai-aggregation.hyl120309.workers.dev/v1/chat`

Worker 根据所选服务商和模型，将请求转发到对应 API。API Key 由用户在网页设置中填写，随请求用于上游调用。请勿在公共或不可信设备上保存 API Key。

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

- 不要将 Gemini、GLM、OpenAI、DeepSeek、Claude、Qwen、Kimi 或其他服务商的 API Key 写入 `index.html`、`app.js` 等前端文件。
- 不要把 API Key 提交到 GitHub，也不要在聊天记录或公开截图中泄露密钥。
- API Key 默认只保留在当前页面内存中；只有主动选择记住密钥时才会保存在当前浏览器的本地存储中。
- 本地存储不是加密保险库；共享设备或公共电脑请勿保存密钥。
- Worker 负责转发请求，但来源校验本身不等于完整的身份验证或防滥用机制。
- 使用前请了解对应服务商的免费额度、计费规则和 API 使用条款。

## 后续开发方向

1. 增加流式输出，改善长回答体验。
2. 完善 Markdown、代码块及错误提示。
3. 增加请求频率限制和用量保护。
4. 根据实际需求持续核对并更新各服务商模型列表。

## 项目说明

本项目是独立开发的多模型聚合网站，不代表 Google、智谱、OpenAI、DeepSeek、Anthropic、阿里云、Moonshot 或其他 AI 服务商的官方产品。模型名称、接口能力、免费额度、速率限制及价格可能变化，请以服务商官方文档为准。

## 关于 AI 使用的立场

作为项目作者，我不欢迎 Anthropic 及其关联主体（包括 Claude、Claude Code 等服务）未经单独明确许可，抓取、复制或将本项目内容用于模型训练、微调、蒸馏、评估或其他类似用途。

我支持开发者和普通用户在遵守适用许可证的前提下，自主学习、研究和使用本项目，也不反对个人使用 AI 工具辅助开发。本声明针对的是未经许可的数据获取与使用行为，并非对普通用户的限制。

本声明表达项目作者对 AI 数据使用的立场。项目现提供 Apache-2.0 与 MITNC-1.1 双许可证选择；两种许可证均仅适用于项目作者拥有版权或有权重新许可的原创内容。Apache-2.0 仍是独立许可选项，本声明及新增 MITNC-1.1 均不修改或追溯撤销此前已授予的 Apache-2.0 权利。

## Position on AI Use

As the project author, I do not welcome Anthropic or its affiliates, including Claude and Claude Code, scraping, copying, or using this project's contents for model training, fine-tuning, distillation, evaluation, or similar purposes without separate, explicit permission.

Developers and ordinary users remain welcome to learn from, research, and use this project under its applicable license. I do not object to individuals using AI tools to assist their own development. This position concerns unauthorized collection and use of project material, not ordinary users.

This statement expresses the project author's position on AI data use. The project now offers Apache-2.0 and MITNC-1.1 as alternative license options, applying only to original material owned by the project author or authorized for relicensing. Apache-2.0 remains an independent option; this statement and the addition of MITNC-1.1 do not amend or retroactively revoke rights already granted under Apache-2.0.


## 许可证 / License

本项目中由项目作者拥有版权或有权重新许可的原创代码与文档，提供以下双许可证选择：

- **Apache License 2.0（Apache-2.0）**：见 [LICENSE](LICENSE)。
- **MIT + No Capture License 1.1（MITNC-1.1）**：见 [LICENSE-MITNC-1.1](LICENSE-MITNC-1.1)。这是 source-available 许可证，并非 OSI 认可的开源许可证。SPDX 标识：`LicenseRef-MITNC-1.1`。

使用者可选择并遵守其中一个适用许可证。Apache-2.0 仍然是独立许可选项；新增 MITNC-1.1 不会修改或撤销 Apache-2.0 已授予的权利。MITNC-1.1 的排除条款仅按其正文定义和条件适用，并不意味着所有 AI 公司自动被排除。

本许可不覆盖第三方代码、依赖、服务、商标、图片、数据、APK 或其他第三方材料；这些内容继续适用各自的许可证、条款或权利声明。

## License

Original code and documentation in this project that are owned by the project author or that the author is authorized to relicense are offered under a choice of:

- **Apache License 2.0 (Apache-2.0)**: see [LICENSE](LICENSE).
- **MIT + No Capture License 1.1 (MITNC-1.1)**: see [LICENSE-MITNC-1.1](LICENSE-MITNC-1.1). This is a source-available license, not an OSI-approved open-source license. SPDX identifier: `LicenseRef-MITNC-1.1`.

Recipients may choose and comply with either applicable license. Apache-2.0 remains an independent licensing option; adding MITNC-1.1 does not amend or revoke rights already granted under Apache-2.0. The MITNC-1.1 exclusion applies only as defined by its text and conditions; it does not automatically exclude every AI company.

These licenses do not cover third-party code, dependencies, services, trademarks, images, data, APKs, or other third-party materials. Those remain subject to their own licenses, terms, and rights notices.
