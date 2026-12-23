const $ = (id) => document.getElementById(id);
const promptBox = $("prompt");
const messages = $("messages");
const welcome = $("welcome");
const toast = $("toast");
const historyList = $("history-list");
let conversations = [];
let sessionKeys = {};
let currentConversation = [];

let activeConversationId = null;

const translations = {
  "zh-CN": {
    installApp:"下载应用", settings:"设置", preferences:"偏好设置", settingsDescription:"API Key 默认只在当前页面内存中使用。勾选记住后才会保存在此浏览器；共享设备请勿保存。",
    show:"显示", hide:"隐藏", rememberKeys:"在此浏览器记住 API Key（不建议在公共设备使用）", clearKeys:"清除密钥", saveSettings:"保存设置",
    apiNotice:"API Key 仅用于本次请求，不会由服务器保存。免费额度受服务商限制。",
    newChat:"新建对话", workspace:"工作空间", chat:"聊天", recent:"最近对话", frontendReady:"前端原型已就绪", apiNotConfigured:"API 尚未配置",
    openMenu:"打开菜单", newConversation:"新对话", eyebrow:"MULTI-MODEL AI WORKSPACE", headline:"一个问题，", headlineEm:"多种思考。",
    welcomeCopy:"在同一个空间中连接不同 AI 模型。选择模型，开始你的第一次对话。",
    study:"学习与研究", studyDesc:"制定计划、解释复杂概念", coding:"编程与开发", codingDesc:"分析代码、排查问题", writing:"写作与表达", writingDesc:"翻译、润色、整理思路",
    ask:"向 AI 提问……", send:"发送", privacy:"⌑ 对话请求将通过安全后端发送", disclaimer:"AI 生成的内容可能不准确，请核实重要信息。当前为早期原型，尚未连接模型 API。",
    pending:"待配置 API", geminiPending:"Gemini API 待配置", glmPending:"GLM API 待配置",
    user:"你", assistant:"AI 助手", deleteConfirm:"确定删除这条对话吗？此操作无法撤销。", deleted:"对话已删除",
    received:"前端界面已经收到你的消息。当前还没有连接", next:"下一步需要在 Cloudflare Workers 中安全配置 API Key，并部署模型接口。配置完成后，这里就会显示真实模型的回答。",
    prototypeNotice:"消息已加入原型对话；API 尚未连接。", close:"关闭", clearConfirm:"确定清除已保存的 API Key 吗？"
  },
  en: {
    installApp:"Install app", settings:"Settings", preferences:"PREFERENCES", settingsDescription:"API keys stay in this page's memory by default. They are saved in this browser only if you opt in. Avoid saving keys on shared devices.",
    show:"Show", hide:"Hide", rememberKeys:"Remember API keys in this browser (not recommended on shared devices)", clearKeys:"Clear keys", saveSettings:"Save settings",
    apiNotice:"API keys are used only for your request and are not stored by the server. Free quotas depend on each provider.",
    newChat:"New chat", workspace:"Workspace", chat:"Chat", recent:"Recent chats", frontendReady:"Frontend prototype ready", apiNotConfigured:"API not configured",
    openMenu:"Open menu", newConversation:"New chat", eyebrow:"MULTI-MODEL AI WORKSPACE", headline:"One question, ", headlineEm:"many perspectives.",
    welcomeCopy:"Connect different AI models in one workspace. Choose a model and start your first conversation.",
    study:"Learning & research", studyDesc:"Plan, learn, and explain complex ideas", coding:"Coding & development", codingDesc:"Review code and troubleshoot", writing:"Writing & communication", writingDesc:"Translate, polish, and organize ideas",
    ask:"Ask AI anything…", send:"Send", privacy:"⌑ Requests will be sent through a secure backend", disclaimer:"AI-generated content may be inaccurate. Verify important information. This early prototype is not connected to model APIs yet.",
    pending:"API not configured", geminiPending:"Gemini API not configured", glmPending:"GLM API not configured",
    user:"You", assistant:"AI assistant", deleteConfirm:"Delete this conversation? This cannot be undone.", deleted:"Conversation deleted",
    received:"The frontend received your message. It is not connected to", next:"Next, an API endpoint must be configured securely in Cloudflare Workers. Once connected, real model responses will appear here.",
    prototypeNotice:"Message added to the prototype chat; API is not connected.", close:"Close", clearConfirm:"Clear saved API keys?"
  }
};
let currentLanguage = localStorage.getItem("ai-aggregation-language") === "en" ? "en" : "zh-CN";
function t(key) { return translations[currentLanguage][key] || translations["zh-CN"][key] || key; }
function applyLanguage() {
  document.documentElement.lang = currentLanguage;
  $("language-select").value = currentLanguage;
  const set = (selector, value) => { const el = document.querySelector(selector); if (el) el.textContent = t(value); };
  set(".new-chat", "newChat");
  document.querySelector(".side-label").textContent = t("workspace");
  document.querySelector(".side-link.active").lastChild.textContent = " " + t("chat");
  $("history-toggle").lastChild.textContent = " " + t("recent");
  document.querySelector(".sidebar-bottom .connection span:last-child").textContent = t("frontendReady");
  document.querySelector(".sidebar-bottom small").textContent = t("apiNotConfigured");
  document.querySelector(".breadcrumb").firstChild.textContent = t("workspace") + " ";
  $("breadcrumb")?.lastElementChild && ($("breadcrumb").lastElementChild.textContent = currentConversation.length ? $("breadcrumb").lastElementChild.textContent : t("newConversation"));
  document.querySelector(".eyebrow").textContent = t("eyebrow");
  const headline = document.querySelector(".welcome h1");
  headline.firstChild.textContent = t("headline");
  headline.querySelector("em").textContent = t("headlineEm");
  document.querySelector(".welcome-copy").textContent = t("welcomeCopy");
  const cards = document.querySelectorAll(".suggestion");
  [["study","studyDesc"],["coding","codingDesc"],["writing","writingDesc"]].forEach((pair,i) => {
    cards[i].querySelector("b").textContent = t(pair[0]);
    cards[i].querySelector("small").textContent = t(pair[1]);
  });
  $("prompt").placeholder = t("ask");
  document.querySelector(".send-button span").textContent = t("send");
  document.querySelector(".privacy-note").textContent = t("privacy");
  document.querySelector(".disclaimer").textContent = t("disclaimer");
  $("settings-title").textContent = t("settings");
  document.querySelector(".settings-heading .eyebrow").textContent = t("preferences");
  document.querySelector(".settings-description").textContent = t("settingsDescription");
  document.querySelector(".remember-key span").textContent = t("rememberKeys");
  $("keys-clear").textContent = t("clearKeys");
  $("settings-save").textContent = t("saveSettings");
  document.querySelector(".settings-footnote").textContent = t("apiNotice");
  document.querySelectorAll("[data-toggle-key]").forEach(button => button.textContent = t(button.dataset.visible === "true" ? "hide" : "show"));
  document.querySelectorAll(".history-delete").forEach(button => button.title = t("deleteConfirm"));
  if (!currentConversation.length) $("model-state").textContent = t("pending");
}


function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function updateWelcome() {
  welcome.style.display = currentConversation.length ? "none" : "flex";
}
function addMessage(role, text, model) {
  const item = document.createElement("article");
  item.className = "message " + role;
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  if (role === "user") avatar.textContent = t("user");
  else {
    const icon = document.createElement("img");
    icon.src = "./Icon.png?v=2";
    icon.alt = "";
    icon.width = 29;
    icon.height = 29;
    avatar.append(icon);
  }
  const body = document.createElement("div");
  body.className = "message-body";
  const meta = document.createElement("div");
  meta.className = "message-meta";
  meta.textContent = role === "user" ? "你" : (model || t("assistant"));
  const content = document.createElement("div");
  content.className = "message-content";
  content.textContent = text;
  body.append(meta, content);
  item.append(avatar, body);
  messages.append(item);
  return content;
}
function persistHistory() {
  localStorage.setItem("ai-aggregation-history", JSON.stringify(conversations.slice(0, 30)));
}
function saveCurrent() {
  if (!currentConversation.length) return;
  const first = currentConversation.find(x => x.role === "user");
  const title = (first?.text || "新对话").slice(0, 30);
  if (activeConversationId !== null) {
    const existing = conversations.find(x => x.id === activeConversationId);
    if (existing) {
      existing.title = title;
      existing.items = [...currentConversation];
      existing.updatedAt = Date.now();
      conversations = [existing, ...conversations.filter(x => x.id !== activeConversationId)];
    } else {
      conversations.unshift({ id: activeConversationId, title, items: [...currentConversation], updatedAt: Date.now() });
    }
  } else {
    activeConversationId = Date.now();
    conversations.unshift({ id: activeConversationId, title, items: [...currentConversation], updatedAt: Date.now() });
  }
  conversations = conversations.slice(0, 30);
  persistHistory();
  renderHistory();
}
function deleteConversation(id) {
  const selected = conversations.find(x => x.id === id);
  if (!selected || !window.confirm(t("deleteConfirm"))) return;
  conversations = conversations.filter(x => x.id !== id);
  persistHistory();
  if (activeConversationId === id) {
    activeConversationId = null;
    currentConversation = [];
    messages.replaceChildren();
    updateWelcome();
    $("breadcrumb").lastElementChild.textContent = "新对话";
  }
  renderHistory();
  notify(t("deleted"));
}
function renderHistory() {
  historyList.replaceChildren();
  conversations.slice(0, 12).forEach((conversation) => {
    const row = document.createElement("div");
    row.className = "history-row";
    const button = document.createElement("button");
    button.className = "history-item";
    button.textContent = conversation.title;
    button.title = conversation.title;
    button.addEventListener("click", () => loadConversation(conversation.id));
    const remove = document.createElement("button");
    remove.className = "history-delete";
    remove.type = "button";
    remove.textContent = "×";
    remove.title = "删除这条对话";
    remove.setAttribute("aria-label", "删除对话：" + conversation.title);
    remove.addEventListener("click", () => deleteConversation(conversation.id));
    row.append(button, remove);
    historyList.append(row);
  });
}
function loadConversation(id) {
  const selected = conversations.find(x => x.id === id);
  if (!selected) return;
  activeConversationId = id;
  currentConversation = [...selected.items];
  messages.replaceChildren();
  currentConversation.forEach(item => addMessage(item.role, item.text, item.model));
  updateWelcome();
  $("breadcrumb").lastElementChild.textContent = selected.title;
  $("sidebar").classList.remove("open");
}
function newChat() {
  if (currentConversation.length) saveCurrent();
  activeConversationId = null;
  currentConversation = [];
  messages.replaceChildren();
  updateWelcome();
  $("breadcrumb").lastElementChild.textContent = "新对话";
}
async function sendMessage() {
  const text = promptBox.value.trim();
  if (!text) return;
  const provider = $("provider-select").value;
  const model = $("model-select").value;
  const modelName = $("model-select").selectedOptions[0]?.textContent || model;
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem("ai-aggregation-api-keys") || "{}"); } catch {}
  const apiKey = sessionKeys[provider] || stored[provider] || "";
  currentConversation.push({role:"user",text});
  addMessage("user",text);
  promptBox.value = "";
  promptBox.style.height = "auto";
  updateWelcome();
  const sendButton = $("send-button");
  sendButton.disabled = true;
  sendButton.querySelector("span").textContent = currentLanguage === "en" ? "Sending…" : "发送中…";
  try {
    const response = await fetch("https://ai-aggregation.hyl120309.workers.dev/v1/chat", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({provider,model,apiKey,messages:currentConversation.map(item=>({role:item.role,content:item.text}))})
    });
    const data = await response.json().catch(()=>({}));
    if (!response.ok) throw new Error(data.error || "HTTP " + response.status);
    const answer = data.answer || "模型没有返回文本。";
    currentConversation.push({role:"assistant",text:answer,model:modelName});
    addMessage("assistant",answer,modelName);
    saveCurrent();
  } catch(error) {
    const message = currentLanguage === "en" ? "Something went wrong with the API. Check the API key, account balance, or try again later." : "API 出了点问题，请检查 API Key、账户余额或稍后重试。";
    currentConversation.push({role:"assistant",text:message,model:modelName});
    addMessage("assistant",message,modelName);
    saveCurrent();
  } finally {
    sendButton.disabled = false;
    sendButton.querySelector("span").textContent = t("send");
  }
}
function loadHistory() {
  try {
    conversations = JSON.parse(localStorage.getItem("ai-aggregation-history") || "[]");
    if (!Array.isArray(conversations)) conversations = [];
  } catch { conversations = []; }
  renderHistory();
}
$("send-button").addEventListener("click", sendMessage);
$("new-chat").addEventListener("click", newChat);
$("history-toggle").addEventListener("click", () => {
  if (!historyList.children.length) {
    notify(currentLanguage === "en" ? "No recent conversations yet." : "还没有最近对话。");
    return;
  }
  historyList.hidden = !historyList.hidden;
});
const MODEL_OPTIONS = {
  gemini:[
    ["gemini-4-hydrogen","Gemini 4 Hydrogen"],
    ["gemini-helium","Gemini 4 Helium"],
    ["gemini-4-neon","Gemini 4 Neon"],
    ["gemini-4-carbon","Gemini 4 Carbon"],
    ["gemini-4-argon","Gemini 4 Argon"],
    ["gemini-3.8-flash","Gemini 3.8 Flash"],
    ["gemini-3.5-flash","Gemini 3.5 Flash"],
    ["gemini-3.5-flash-lite","Gemini 3.5 Flash-Lite"],
    ["gemini-3.1-pro-preview","Gemini 3.1 Pro"],
    ["gemini-3.1-flash-lite","Gemini 3.1 Flash-Lite"]
  ],
  glm:[
    ["glm-5.4","GLM-5.4"],
    ["glm-5.3","GLM-5.3"],
    ["glm-5.3-flash","GLM-5.3 Flash"],
    ["glm-5.2","GLM-5.2"],
    ["glm-5.1","GLM-5.1"],
    ["glm-4.7-flash","GLM-4.7 Flash"]
  ],
  gpt:[
    ["gpt-6.3-astra","GPT-6.3 Astra"],
    ["gpt-6.2-astra","GPT-6.2 Astra"],
    ["gpt-6.2-sol","GPT-6.2 Sol"],
    ["gpt-6.1-terra","GPT-6.1 Terra"],
    ["gpt-6-luna","GPT-6 Luna"],
    ["gpt-5.6-sol","GPT-5.6 Sol"],
    ["gpt-5.6-terra","GPT-5.6 Terra"],
    ["gpt-5.6-luna","GPT-5.6 Luna"],
    ["gpt-5.5","GPT-5.5"],
    ["gpt-5.4","GPT-5.4"],
    ["gpt-5.4-pro","GPT-5.4 Pro"],
    ["gpt-5.4-mini","GPT-5.4 mini"]
  ],
  deepseek:[
    ["deepseek-v4-pro","DeepSeek V4 Pro"],
    ["deepseek-flash","DeepSeek V4.1 Flash"]
  ],
  claude:[
    ["claude-opus-5-6","Claude Opus 5.6"],
    ["claude-fable-5-2","Claude Fable 5.2"],
    ["claude-mythos-5-2","Claude Mythos 5.2"],
    ["claude-opus-5-5","Claude Opus 5.5"],
    ["claude-opus-5","Claude Opus 5"],
    ["claude-sonnet-5-6","Claude Sonnet 5.6"],
    ["claude-sonnet-5-5","Claude Sonnet 5.5"],
    ["claude-sonnet-5","Claude Sonnet 5"],
    ["claude-haiku-5-5","Claude Haiku 5.5"]
  ],
  qwen:[
    ["qwen4-max","Qwen4 Max"],
    ["qwen3.8-max","Qwen 3.8 Max"],
    ["qwen3.8-flash","Qwen 3.8 Flash"],
    ["qwen3.7-max","Qwen 3.7 Max"],
    ["qwen3.7-plus","Qwen 3.7 Plus"],
    ["qwen3.7-flash","Qwen 3.7 Flash"],
    ["qwen3.6-plus","Qwen 3.6 Plus"],
    ["qwen3.6-flash","Qwen 3.6 Flash"],
    ["qwen3.5-plus","Qwen 3.5 Plus"],
    ["qwen3.5-flash","Qwen 3.5 Flash"],
    ["qwen3-coder-flash","Qwen3 Coder Flash"]
  ],
  kimi:[
    ["kimi-k3.1-pro","Kimi K3.1 Pro"],
    ["kimi-k3.1-pro-highspeed","Kimi K3.1 Pro Highspeed"],
    ["kimi-k3","Kimi K3"]
  ]
};
function updateModelChoices() {
  const provider = $("provider-select").value;
  const select = $("model-select");
  const options = MODEL_OPTIONS[provider] || MODEL_OPTIONS.gemini;
  select.replaceChildren(...options.map(([value,label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    return option;
  }));
  $("model-state").textContent = options[0][1];
}
$("provider-select").addEventListener("change", updateModelChoices);
$("model-select").addEventListener("change", () => {
  $("model-state").textContent = $("model-select").selectedOptions[0]?.textContent || "";
});
updateModelChoices();
$("menu-toggle").addEventListener("click", () => $("sidebar").classList.toggle("open"));
promptBox.addEventListener("input", () => {
  promptBox.style.height = "auto";
  promptBox.style.height = Math.min(promptBox.scrollHeight, 180) + "px";
});
promptBox.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});
document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    promptBox.value = button.dataset.prompt || "";
    promptBox.focus();
  });
});
loadHistory();

let deferredInstallPrompt = null;
const installButton = $("install-app");
const isStandaloneApp = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
if (isStandaloneApp) {
  installButton.hidden = true;
}
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (!isStandaloneApp) installButton.hidden = false;
});
installButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installButton.hidden = true;
});
window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  installButton.hidden = true;
});

function openSettings() {
  const modal = $("settings-modal");
  let saved = null, keys = {};
  try {
    saved = localStorage.getItem("ai-aggregation-api-keys");
    keys = saved ? JSON.parse(saved) : {};
  } catch (error) {
    notify("浏览器无法读取本地存储，请检查隐私/站点存储设置。");
  }
  keys = { ...keys, ...sessionKeys };
  $("key-provider-select").value = $("provider-select").value;
  $("provider-api-key").value = keys[$("key-provider-select").value] || "";
  $("remember-keys").checked = Boolean(saved);
  modal.hidden = false;
}
function closeSettings() { $("settings-modal").hidden = true; }
$("settings-open").addEventListener("click", openSettings);
$("settings-close").addEventListener("click", closeSettings);
$("settings-modal").addEventListener("click", event => { if (event.target === $("settings-modal")) closeSettings(); });
$("key-provider-select").addEventListener("change", () => { let keys={}; try { keys=JSON.parse(localStorage.getItem("ai-aggregation-api-keys")||"{}"); } catch {} $("provider-api-key").value=sessionKeys[$("key-provider-select").value] || keys[$("key-provider-select").value] || ""; });
$("language-select").addEventListener("change", event => {
  currentLanguage = event.target.value === "en" ? "en" : "zh-CN";
  localStorage.setItem("ai-aggregation-language", currentLanguage);
  

applyLanguage();
});
document.querySelectorAll("[data-toggle-key]").forEach(button => button.addEventListener("click", () => {
  const input = $(button.dataset.toggleKey);
  input.type = input.type === "password" ? "text" : "password";
  button.dataset.visible = input.type === "text" ? "true" : "false";
  button.textContent = t(button.dataset.visible === "true" ? "hide" : "show");
}));
$("settings-save").addEventListener("click", () => {
  let keys = {};
  try { keys = JSON.parse(localStorage.getItem("ai-aggregation-api-keys") || "{}"); } catch {}
  keys = { ...keys, ...sessionKeys };
  keys[$("key-provider-select").value] = $("provider-api-key").value.trim();
  sessionKeys = { ...sessionKeys, [$("key-provider-select").value]:$("provider-api-key").value.trim() };
  try {
    if ($("remember-keys").checked) {
      const serialized = JSON.stringify(keys);
      localStorage.setItem("ai-aggregation-api-keys", serialized);
      if (localStorage.getItem("ai-aggregation-api-keys") !== serialized) throw new Error("保存校验失败");
    } else {
      localStorage.removeItem("ai-aggregation-api-keys");
    }
    closeSettings();
    notify($("remember-keys").checked ? "API Key 已保存到此浏览器；刷新后仍会保留。" : "API Key 仅在当前页面有效，刷新后需要重新填写。");
  } catch (error) {
    notify("浏览器拒绝保存 API Key。请允许此网站使用本地存储，或关闭无痕模式后重试。");
  }
});
$("keys-clear").addEventListener("click", () => {
  if (!window.confirm(t("clearConfirm"))) return;
  localStorage.removeItem("ai-aggregation-api-keys");
  $("provider-api-key").value = "";
  sessionKeys = {};
  $("remember-keys").checked = false;
  notify(currentLanguage === "en" ? "Saved API keys cleared." : "已清除保存的 API Key。");
});
const ACCOUNT_API = "https://ai-aggregation.hyl120309.workers.dev";
let authToken = localStorage.getItem("ai-aggregation-session") || "";
let currentUser = null;
let accountMode = "login";
async function accountRequest(path, body, method="POST") {
  const headers = {"Content-Type":"application/json"};
  if (authToken) headers.Authorization = "Bearer " + authToken;
  const response = await fetch(ACCOUNT_API + path, {method,headers,signal:AbortSignal.timeout(20000), ...(body ? {body:JSON.stringify(body)} : {})});
  const data = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(data.error || "HTTP " + response.status);
  return data;
}
function showAccountMode(mode) {
  accountMode = mode;
  $("account-login-tab").classList.toggle("active", mode==="login");
  $("account-register-tab").classList.toggle("active", mode==="register");
  $("account-nickname-wrap").hidden = mode!=="register";
  $("account-submit").textContent = mode==="login" ? "登录" : "创建账号";
  $("account-password").autocomplete = mode==="login" ? "current-password" : "new-password";
}
function renderAccount() {
  const button = $("account-open");
  if (currentUser) {
    button.textContent = currentUser.nickname || currentUser.username;
    $("account-auth-view").hidden = true;
    $("account-profile-view").hidden = false;
    $("account-username-label").textContent = currentUser.username;
    $("profile-nickname").value = currentUser.nickname || "";
  } else {
    button.textContent = "登录 / 注册";
    $("account-auth-view").hidden = false;
    $("account-profile-view").hidden = true;
  }
}
async function restoreAccount() {
  if (!authToken) { renderAccount(); return; }
  try {
    const data = await accountRequest("/v1/auth/me", null, "GET");
    currentUser = data.user;
  } catch {
    authToken = "";
    currentUser = null;
    localStorage.removeItem("ai-aggregation-session");
  }
  renderAccount();
}
$("account-open").addEventListener("click", () => { renderAccount(); $("account-modal").hidden = false; });
$("account-close").addEventListener("click", () => $("account-modal").hidden = true);
$("account-modal").addEventListener("click", event => { if(event.target === $("account-modal")) $("account-modal").hidden = true; });
$("account-login-tab").addEventListener("click", () => showAccountMode("login"));
$("account-register-tab").addEventListener("click", () => showAccountMode("register"));
$("account-submit").addEventListener("click", async () => {
  const username = $("account-username").value.trim();
  const password = $("account-password").value;
  const nickname = $("account-nickname").value.trim();
  const feedback = $("account-feedback");
  if (!username || !password) {
    feedback.textContent = "请填写用户名和密码。";
    notify("请填写用户名和密码。");
    return;
  }
  const button = $("account-submit");
  const mode = accountMode;
  button.disabled = true;
  button.textContent = mode === "login" ? "登录中…" : "正在创建账号…";
  feedback.textContent = mode === "login" ? "正在连接账号服务…" : "正在提交注册信息…";
  try {
    const data = await accountRequest(mode === "login" ? "/v1/auth/login" : "/v1/auth/register", {username,password,nickname});
    authToken = data.token;
    currentUser = data.user;
    localStorage.setItem("ai-aggregation-session", authToken);
    renderAccount();
    $("account-modal").hidden = true;
    $("account-password").value = "";
    feedback.textContent = "";
    notify(mode === "login" ? "登录成功。" : "账号创建成功。");
  } catch(error) {
    const message = error?.name === "TimeoutError" || error?.name === "AbortError"
      ? "账号服务响应超时，请检查网络后重试。如果刚才的注册可能已提交成功，可以切换到登录试试。"
      : error instanceof TypeError
        ? "无法连接账号服务，请检查网络或稍后重试。"
        : (error.message || "账号操作失败。");
    feedback.textContent = message;
    notify(message);
  } finally {
    button.disabled = false;
    button.textContent = mode === "login" ? "登录" : "创建账号";
  }
});
$("profile-save").addEventListener("click", async () => {
  try { const data=await accountRequest("/v1/auth/profile",{nickname:$("profile-nickname").value.trim()}); currentUser=data.user; renderAccount(); notify("昵称已更新。"); }
  catch(error){notify(error.message||"保存失败。");}
});
$("password-save").addEventListener("click", async () => {
  try { await accountRequest("/v1/auth/password",{currentPassword:$("current-password").value,newPassword:$("new-password").value}); $("current-password").value="";$("new-password").value="";notify("密码已修改，其他设备的登录状态已撤销。"); }
  catch(error){notify(error.message||"修改密码失败。");}
});
$("account-logout").addEventListener("click", async () => {
  try { await accountRequest("/v1/auth/logout",{}); } catch {}
  authToken="";currentUser=null;localStorage.removeItem("ai-aggregation-session");renderAccount();$("account-modal").hidden=true;notify("已退出登录。");
});
showAccountMode("login");
restoreAccount();

async function syncConversations() {
  if (!authToken || !currentUser) { notify("请先登录账号再同步。"); return; }
  const button = $("sync-conversations");
  button.disabled = true;
  button.textContent = "同步中…";
  try {
    const remote = await accountRequest("/v1/sync", null, "GET");
    const merged = new Map();
    for (const item of conversations) merged.set(String(item.id), item);
    for (const item of (remote.conversations || [])) {
      const key = String(item.id);
      const local = merged.get(key);
      if (!local || (Number(item.updatedAt)||0) > (Number(local.updatedAt)||0)) merged.set(key, item);
    }
    conversations = [...merged.values()].sort((a,b)=>(Number(b.updatedAt)||0)-(Number(a.updatedAt)||0)).slice(0,30);
    persistHistory();
    renderHistory();
    const payload = conversations.map(item => ({
      id: String(item.id),
      title: String(item.title || "新对话").slice(0,100),
      items: Array.isArray(item.items) ? item.items : [],
      updatedAt: Number(item.updatedAt) || Date.now()
    }));
    await accountRequest("/v1/sync", {conversations:payload});
    notify("同步完成：本地与云端记录已合并。");
  } catch(error) {
    notify(error.message || "同步失败，请稍后重试。");
  } finally {
    button.disabled = false;
    button.textContent = "手动同步聊天记录";
  }
}
$("sync-conversations").addEventListener("click", syncConversations);

applyLanguage();