// Student dashboard (SR-D1 to SR-D5), reading quiz and conversation data from the backend.
const API_BASE = "../../backend/api";
const LANGS = {
  en: { name: "English", native: "English", color: "var(--en)" },
  fr: { name: "French", native: "Français", color: "var(--fr)" },
  de: { name: "German", native: "Deutsch", color: "var(--de)" },
  es: { name: "Spanish", native: "Español", color: "var(--es)" },
  ar: { name: "Arabic", native: "العربية", color: "var(--ar)", rtl: true }
};
const $ = id => document.getElementById(id);
async function api(path) {
  const response = await fetch(`${API_BASE}${path}`, { credentials: "same-origin", headers: { "Accept": "application/json" } });
  const type = response.headers.get("content-type") || "";
  const data = type.includes("application/json") ? await response.json() : null;
  if (!response.ok) throw new Error(data?.error || `Request failed (${response.status})`);
  return data;
}
function el(tag, props = {}, text) {
  const n = document.createElement(tag);
  Object.assign(n, props);
  if (text !== undefined) n.textContent = text;
  return n;
}
const fmt = iso => {
  const date = new Date(`${iso}T00:00:00`);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
function renderLanguages(progress) {
  const box = $("languages");
  box.replaceChildren();
  if (!progress.length) {
    box.append(el("p", { className: "empty" }, "You have not completed a quiz yet. Choose a language and take your first quiz."));
    return;
  }
  progress.forEach(item => {
    const lang = LANGS[item.lang];
    if (!lang) return;
    const row = el("div", { className: "lang" });
    row.style.setProperty("--c", lang.color);
    const name = el("div", { className: "name" }, lang.native);
    name.append(el("small", {}, lang.name));
    const bar = el("div", { className: "bar", role: "progressbar" });
    const percentage = Math.round(Number(item.average) * 10);
    bar.setAttribute("aria-valuenow", percentage);
    bar.setAttribute("aria-valuemin", 0);
    bar.setAttribute("aria-valuemax", 100);
    bar.setAttribute("aria-label", `${lang.name} average score`);
    const fill = el("i");
    fill.style.width = `${percentage}%`;
    bar.append(fill);
    const stat = el("div", { className: "stat" });
    stat.append(el("b", {}, `${Number(item.average).toFixed(1)} / 10`),
      el("span", {}, `${item.quizzes} ${item.quizzes === 1 ? "quiz completed" : "quizzes completed"}`));
    row.append(name, bar, stat);
    box.append(row);
  });
  if (!box.children.length) box.append(el("p", { className: "empty" }, "No language progress to show yet."));
}
function renderResults(results) {
  const box = $("results");
  box.replaceChildren();
  if (!results.length) {
    box.append(el("p", { className: "empty" }, "No quiz results yet. Take your first quiz to see your score here."));
    return;
  }
  const table = el("table");
  const head = el("tr");
  ["Language", "Level", "Date", "Score"].forEach(label => head.append(el("th", { scope: "col" }, label)));
  table.append(head);
  results.slice(0, 5).forEach(result => {
    const lang = LANGS[result.lang];
    if (!lang) return;
    const tr = el("tr");
    const first = el("td");
    const dot = el("span", { className: "dot" });
    dot.style.setProperty("--c", lang.color);
    first.append(dot, document.createTextNode(lang.name));
    tr.append(first, el("td", {}, result.level), el("td", {}, fmt(result.date)),
      el("td", {}, `${result.score} / ${result.total ?? 10}`));
    table.append(tr);
  });
  box.append(table);
}
function renderHistory(conversations) {
  const list = $("list");
  list.replaceChildren();
  if (!conversations.length) {
    list.append(el("p", { className: "empty" }, "No conversations yet. Start chatting with the chatbot to see them here."));
    return;
  }
  Object.keys(LANGS).filter(code => conversations.some(c => c.lang === code)).forEach(code => {
    const group = el("div", { className: "group" });
    group.style.setProperty("--c", LANGS[code].color);
    group.append(el("h3", {}, LANGS[code].name));
    conversations.filter(c => c.lang === code).forEach(conversation => {
      const button = el("button", { className: "conv", type: "button" });
      const title = el("span", { className: "t" }, conversation.title);
      if (LANGS[code].rtl) { title.dir = "rtl"; title.lang = "ar"; }
      button.append(title, el("span", { className: "d" }, fmt(conversation.date)));
      button.addEventListener("click", () => openConversation(conversation.id));
      group.append(button);
    });
    list.append(group);
  });
}
async function openConversation(id) {
  try {
    const conversation = await api(`/student/conversations/${encodeURIComponent(id)}`);
    const lang = LANGS[conversation.lang];
    if (!lang) throw new Error("Conversation language is not supported.");
    $("vtitle").textContent = `${lang.name}: ${conversation.title} (${fmt(conversation.date)})`;
    const box = $("vmsgs");
    box.replaceChildren();
    (conversation.messages || []).forEach(message => {
      const div = el("div", { className: "msg" + (message.from === "me" ? " me" : "") });
      div.append(el("small", {}, message.from === "me" ? "You" : "Chatbot"), el("span", {}, message.text));
      if (LANGS[conversation.lang].rtl) {
        div.lastChild.dir = "rtl";
        div.lastChild.lang = "ar";
        div.lastChild.style.display = "block";
      }
      box.append(div);
    });
    $("list").hidden = true;
    $("viewer").hidden = false;
    $("back").focus();
  } catch (error) {
    window.alert(error.message);
  }
}
async function init() {
  const user = requireRole(["student", "tutor"]);
  $("who").textContent = `${user.name} (${user.role})`;
  $("logout").onclick = e => { e.preventDefault(); logout(); };
  $("menu").onclick = () => $("side").classList.toggle("open");
  $("histBtn").addEventListener("click", () => {
    const history = $("history");
    const open = history.hidden;
    history.hidden = !open;
    $("histBtn").setAttribute("aria-expanded", String(open));
    $("histBtn").textContent = open ? "Hide conversation history" : "Conversation history";
    if (open) { $("list").hidden = false; $("viewer").hidden = true; }
  });
  $("back").addEventListener("click", () => { $("viewer").hidden = true; $("list").hidden = false; });
  try {
    const data = await api("/student/dashboard");
    renderLanguages(data.progress || []);
    renderResults(data.results || []);
    renderHistory(data.conversations || []);
  } catch (error) {
    ["languages", "results", "list"].forEach(id => {
      $(id).replaceChildren(el("p", { className: "empty" }, `${error.message} Check that the backend is running.`));
    });
  }
}
document.addEventListener("DOMContentLoaded", init, { once: true });
