// Documents page (SR-U1 to SR-U3), using resources stored in the backend database.
const API_BASE = "../../backend/api";
const LANGS = { en: ["English", "var(--en)"], fr: ["French", "var(--fr)"], de: ["German", "var(--de)"], es: ["Spanish", "var(--es)"], ar: ["Arabic", "var(--ar)"] };
const CATS = ["Grammar", "Vocabulary", "Worksheets", "Study Notes"];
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
function chips(boxId, name, items) {
  const box = $(boxId);
  box.replaceChildren();
  items.forEach(([value, text]) => {
    const label = el("label", { className: "chip" });
    const input = el("input", { type: "radio", name, value, checked: value === "all" });
    input.addEventListener("change", render);
    label.append(input, el("span", {}, text));
    box.append(label);
  });
}
const picked = name => document.querySelector(`input[name="${name}"]:checked`)?.value || "all";
let documents = [];
function render() {
  const lang = picked("lang"), cat = picked("cat");
  const list = documents.filter(d => (lang === "all" || d.lang === lang) && (cat === "all" || d.cat === cat));
  const box = $("docs");
  box.replaceChildren();
  $("count").textContent = list.length === 1 ? "Showing 1 document." : `Showing ${list.length} documents.`;
  if (!list.length) {
    const p = el("p", { className: "empty" }, "No documents match these filters yet. ");
    const button = el("button", { className: "btn ghost", type: "button" }, "Show all documents");
    button.addEventListener("click", () => {
      document.querySelector('input[name="lang"][value="all"]').checked = true;
      document.querySelector('input[name="cat"][value="all"]').checked = true;
      render();
    });
    p.append(button);
    box.append(p);
    return;
  }
  list.forEach(doc => {
    const row = el("div", { className: "doc" });
    row.style.setProperty("--c", LANGS[doc.lang]?.[1] || "var(--action)");
    const info = el("div");
    info.append(el("h3", {}, doc.title), el("p", {}, doc.desc));
    const meta = el("div", { className: "meta" });
    meta.append(el("span", { className: "tag" }, doc.cat), el("span", { className: "tag" }, LANGS[doc.lang]?.[0] || doc.lang));
    info.append(meta);
    const actions = el("div", { className: "acts" });
    const downloadUrl = `${API_BASE}/documents/${encodeURIComponent(doc.id)}/download`;
    const open = el("a", { className: "btn ghost", href: downloadUrl, target: "_blank", rel: "noopener" }, "Open");
    open.setAttribute("aria-label", `Open ${doc.title}`);
    const download = el("a", { className: "btn", href: `${downloadUrl}?mode=download` }, "Download");
    download.setAttribute("aria-label", `Download ${doc.title}`);
    actions.append(open, download);
    row.append(info, actions);
    box.append(row);
  });
}
async function loadDocuments() {
  try {
    documents = await api("/documents");
    if (!Array.isArray(documents)) throw new Error("The documents response was not valid.");
    render();
  } catch (error) {
    $("count").textContent = error.message;
    $("count").classList.add("error");
    $("docs").replaceChildren(el("p", { className: "empty" }, "Could not load documents. Check that the backend is running and the database has been imported."));
  }
}
function init() {
  const user = requireRole(["student", "tutor"]);
  $("who").textContent = `${user.name} (${user.role})`;
  $("logout").onclick = e => { e.preventDefault(); logout(); };
  $("menu").onclick = () => $("side").classList.toggle("open");
  chips("langs", "lang", [["all", "All languages"], ...Object.entries(LANGS).map(([code, value]) => [code, value[0]])]);
  chips("cats", "cat", [["all", "All categories"], ...CATS.map(category => [category, category])]);
  loadDocuments();
}
init();
