// Languages page (SR-L1 to SR-L4) connected to the PHP/MySQL backend.
const API_BASE = "../../backend/api";
const LANGS = [
  { code: "en", name: "English", native: "English", color: "var(--en)" },
  { code: "fr", name: "French", native: "Français", color: "var(--fr)" },
  { code: "de", name: "German", native: "Deutsch", color: "var(--de)" },
  { code: "es", name: "Spanish", native: "Español", color: "var(--es)" },
  { code: "ar", name: "Arabic", native: "العربية", color: "var(--ar)", rtl: true }
];
const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const $ = id => document.getElementById(id);

async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "same-origin",
    headers: { "Accept": "application/json", ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) },
    ...options
  });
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
function showStatus(text, isError = false) {
  const status = $("status");
  status.textContent = text;
  status.classList.toggle("error", isError);
}
let current = null;
let levels = {};

// Keep a copy in the browser so chatbot.js (which reads llc.current / llc.levels) shows the same language.
function mirror() {
  try {
    localStorage.setItem("llc.current", JSON.stringify(current));
    localStorage.setItem("llc.levels", JSON.stringify(levels));
  } catch (e) { /* storage blocked: ignore */ }
}

function render() {
  const box = $("langs");
  box.replaceChildren();
  LANGS.forEach(l => {
    const level = levels[l.code] || "Beginner";
    const row = el("div", { className: "row" + (current === l.code ? " current" : "") });
    row.style.setProperty("--c", l.color);
    const name = el("div", { className: "name" }, l.native);
    if (l.rtl) { name.lang = "ar"; name.dir = "rtl"; name.style.textAlign = "left"; }
    name.append(el("small", {}, l.name));
    if (current === l.code) name.append(el("span", { className: "badge" }, "Current language"));

    const set = el("fieldset");
    set.append(el("legend", {}, "Level for " + l.name));
    LEVELS.forEach(lv => {
      const lab = el("label", { className: "lv" });
      const radio = el("input", { type: "radio", name: "level-" + l.code, value: lv, checked: lv === level });
      radio.addEventListener("change", async () => {
        try {
          await api(`/student/languages/${encodeURIComponent(l.code)}`, {
            method: "PUT", body: JSON.stringify({ level: lv })
          });
          levels[l.code] = lv;
          mirror();
          showStatus(`Saved: ${l.name}, ${lv}.`);
          render();
        } catch (error) {
          showStatus(error.message, true);
          render();
        }
      });
      lab.append(radio, el("span", {}, lv));
      set.append(lab);
    });

    const btn = el("button", { className: current === l.code ? "btn ghost" : "btn", type: "button" },
      current === l.code ? "Studying " + l.name : "Study " + l.name);
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      try {
        // Persist the selected level first, then make this the current language.
        await api(`/student/languages/${encodeURIComponent(l.code)}`, {
          method: "PUT", body: JSON.stringify({ level: levels[l.code] || "Beginner" })
        });
        await api("/student/current-language", {
          method: "PUT", body: JSON.stringify({ code: l.code })
        });
        current = l.code;
        levels[l.code] = levels[l.code] || "Beginner";
        mirror();
        showStatus(`Saved: ${l.name}, ${levels[l.code] || "Beginner"}. Opening the chatbot…`);
        render();
        window.location.href = "chatbot.html";
      } catch (error) {
        showStatus(error.message, true);
        btn.disabled = false;
      }
    });
    row.append(name, set, btn);
    box.append(row);
  });
}
async function init() {
  const user = requireRole(["student", "tutor"]);
  $("who").textContent = `${user.name} (${user.role})`;
  $("logout").onclick = e => { e.preventDefault(); logout(); };
  $("menu").onclick = () => $("side").classList.toggle("open");
  try {
    const [available, mine] = await Promise.all([
      api("/languages"),
      api("/student/languages")
    ]);
    // Use the backend's language list, while retaining the page's existing display metadata.
    if (!Array.isArray(available) || available.length === 0) throw new Error("No languages are available.");
    current = mine.current || null;
    levels = mine.levels || {};
    mirror();
    render();
    if (current) {
      const l = LANGS.find(item => item.code === current);
      showStatus(l ? `Saved: ${l.name}, ${levels[current] || "Beginner"}.` : "Your language preferences are loaded.");
    } else {
      showStatus("Choose a language to get started.");
    }
  } catch (error) {
    showStatus(`${error.message} Check that Apache, MySQL, and the backend are running.`, true);
  }
}
init();
