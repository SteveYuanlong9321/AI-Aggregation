# AI Aggregation

A responsive multi-model AI chat frontend prototype.

## Current status

- [x] Responsive chat interface
- [x] Gemini / GLM model selector (UI only)
- [x] Local conversation history
- [x] Prompt suggestions
- [ ] Cloudflare Workers API backend
- [ ] Gemini API integration
- [ ] GLM API integration
- [ ] Streaming responses

## GitHub Pages

1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch `main` and folder `/(root)`.
4. Save. The site will be published at:
   `https://steveyuanlong9321.github.io/AI-Aggregation/`

## Security

Never put provider API keys in frontend files, Git history, or GitHub Pages. The browser must call a backend endpoint. Store API keys as Cloudflare Worker secrets.

## Next step

Deploy the Cloudflare Worker backend and configure the Gemini and GLM keys as server-side secrets. The model selector in this prototype does not call a real model yet.