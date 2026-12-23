const $ = (id) => document.getElementById(id);
const promptBox = $("prompt");
const messages = $("messages");
const welcome = $("welcome");
const toast = $("toast");
const historyList = $("history-list");
let conversations = [];
let currentConversation = [];
let activeConversationId = null;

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
  if (role === "user") avatar.textContent = "你";
  else {
    const icon = document.createElement("img");
    icon.src = "./assets/ai-aggregation-icon.png";
    icon.alt = "";
    icon.width = 29;
    icon.height = 29;
    avatar.append(icon);
  }
  const body = document.createElement("div");
  body.className = "message-body";
  const meta = document.createElement("div");
  meta.className = "message-meta";
  meta.textContent = role === "user" ? "你" : (model || "AI 助手");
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
      conversations = [existing, ...conversations.filter(x => x.id !== activeConversationId)];
    } else {
      conversations.unshift({ id: activeConversationId, title, items: [...currentConversation] });
    }
  } else {
    activeConversationId = Date.now();
    conversations.unshift({ id: activeConversationId, title, items: [...currentConversation] });
  }
  conversations = conversations.slice(0, 30);
  persistHistory();
  renderHistory();
}
function deleteConversation(id) {
  const selected = conversations.find(x => x.id === id);
  if (!selected || !window.confirm("确定删除这条对话吗？此操作无法撤销。")) return;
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
  notify("对话已删除");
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
function sendMessage() {
  const text = promptBox.value.trim();
  if (!text) return;
  const model = $("model-select").value;
  const modelName = model === "gemini" ? "Gemini · Google" : "GLM · Zhipu AI";
  currentConversation.push({ role: "user", text });
  addMessage("user", text);
  promptBox.value = "";
  promptBox.style.height = "auto";
  updateWelcome();
  const reply = "前端界面已经收到你的消息。当前还没有连接 " + modelName + " API。\n\n下一步需要在 Cloudflare Workers 中安全配置 API Key，并部署模型接口。配置完成后，这里就会显示真实模型的回答。";
  currentConversation.push({ role: "assistant", text: reply, model: modelName });
  addMessage("assistant", reply, modelName);
  notify("消息已加入原型对话；API 尚未连接。");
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
$("model-select").addEventListener("change", (event) => {
  $("model-state").textContent = event.target.value === "gemini" ? "Gemini API 待配置" : "GLM API 待配置";
});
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