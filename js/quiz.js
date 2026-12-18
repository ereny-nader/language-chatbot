// Quiz page (SR-Q1 to SR-Q5). Questions and grading are handled by the backend.
const API_BASE = "../../backend/api";
const NAMES = { en: "English", fr: "French", de: "German", es: "Spanish", ar: "Arabic" };
const NATIVE = { en: "English", fr: "Français", de: "Deutsch", es: "Español", ar: "العربية" };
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
let lang = null, level = "Beginner", questions = [], quizId = null;
function chips(boxId, name, items, checkedValue) {
  const box = $(boxId);
  box.replaceChildren();
  items.forEach(([value, text]) => {
    const lab = el("label", { className: "chip" });
    const radio = el("input", { type: "radio", name, value, checked: value === checkedValue });
    lab.append(radio, el("span", { dir: "auto" }, text));
    box.append(lab);
  });
}
const picked = name => document.querySelector(`input[name="${name}"]:checked`)?.value || null;
function showNotice(text) { $("notice").textContent = text; $("notice").hidden = false; }
function renderQuestions() {
  $("qtitle").textContent = `${NAMES[lang] || lang} quiz${quizId ? " (AI generated)" : ""}, ${level} level: ${questions.length} questions`;
  const box = $("qs");
  box.replaceChildren();
  $("msg").textContent = "";
  questions.forEach((q, i) => {
    const field = el("fieldset", { className: "q" });
    // Question text is a visible <div> (not a <legend>) so the site CSS cannot hide it.
    field.setAttribute("aria-label", q.question);
    const title = el("div", { dir: "auto" }, `${i + 1}. ${q.question}`);
    title.style.cssText = "flex:0 0 100%;width:100%;font-weight:600;margin-bottom:.6rem;";
    field.append(title);
    q.options.forEach((option, j) => {
      const label = el("label", { className: "opt" });
      label.append(el("input", { type: "radio", name: `q${i}`, value: j }), el("span", { dir: "auto" }, option));
      field.append(label);
    });
    box.append(field);
  });
}
function renderReview(result, answers) {
  $("rtitle").textContent = `${result.language}, ${result.level} level`;
  $("rscore").textContent = `${result.score} / ${result.total}`;
  $("rnote").textContent = result.note;
  const box = $("review");
  box.replaceChildren();
  result.review.forEach((item, i) => {
    const correct = item.is_correct;
    const div = el("div", { className: "rev " + (correct ? "ok" : "no") });
    div.append(el("p", { dir: "auto" }, `${i + 1}. ${item.question}`));
    const answer = el("p");
    answer.append(el("span", { className: "tag" }, correct ? "Correct. " : "Incorrect. "));
    answer.append(el("span", { dir: "auto" }, `Your answer: ${item.options[item.your_answer]}`));
    div.append(answer);
    if (!correct) div.append(el("p", { dir: "auto" }, `Correct answer: ${item.options[item.correct_answer]}`));
    box.append(div);
  });
}
async function startQuiz() {
  lang = picked("lang");
  level = picked("level") || "Beginner";
  if (!lang) {
    $("quiz").hidden = true;
    showNotice("Choose a language to start the quiz.");
    document.querySelector('input[name="lang"]')?.focus();
    return;
  }
  quizId = null;
  $("start").disabled = true;
  $("notice").hidden = true;
  $("result").hidden = true;
  try {
    const data = await api(`/quiz/questions?lang=${encodeURIComponent(lang)}&level=${encodeURIComponent(level)}`);
    questions = data.questions || [];
    if (!questions.length) throw new Error("No quiz questions are available for this selection.");
    renderQuestions();
    $("quiz").hidden = false;
    $("quiz").scrollIntoView({ behavior: "smooth" });
  } catch (error) {
    $("quiz").hidden = true;
    showNotice(error.message);
  } finally {
    $("start").disabled = false;
  }
}
async function generateQuiz() {
  lang = picked("lang");
  level = picked("level") || "Beginner";
  if (!lang) {
    $("quiz").hidden = true;
    showNotice("Choose a language to generate a quiz.");
    return;
  }
  const button = $("generate");
  button.disabled = true;
  $("start").disabled = true;
  $("result").hidden = true;
  showNotice("The AI is writing your quiz. This can take 10 to 20 seconds…");
  try {
    const data = await api("/quiz/generate", { method: "POST", body: JSON.stringify({ lang, level }) });
    questions = data.questions || [];
    if (!questions.length) throw new Error("The AI did not return any questions. Try again.");
    quizId = data.quiz_id;
    $("notice").hidden = true;
    renderQuestions();
    $("quiz").hidden = false;
    $("quiz").scrollIntoView({ behavior: "smooth" });
  } catch (error) {
    $("quiz").hidden = true;
    showNotice(error.message);
  } finally {
    button.disabled = false;
    $("start").disabled = false;
  }
}
async function submitQuiz(event) {
  event.preventDefault();
  const answers = questions.map((q, i) => {
    const selected = document.querySelector(`input[name="q${i}"]:checked`);
    return selected ? Number(selected.value) : null;
  });
  const missing = answers.map((answer, i) => answer === null ? i + 1 : null).filter(Boolean);
  document.querySelectorAll(".q").forEach((field, i) => field.classList.toggle("missing", answers[i] === null));
  if (missing.length) {
    $("msg").textContent = `Answer every question before submitting. Missing: ${missing.join(", ")}.`;
    document.querySelectorAll(".q")[missing[0] - 1]?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  const submit = $("quiz").querySelector('button[type="submit"]');
  submit.disabled = true;
  $("msg").textContent = "Submitting your answers…";
  try {
    // The backend grades the answers and stores the result in MySQL.
    const result = await api("/quiz/submit", {
      method: "POST",
      body: JSON.stringify(quizId ? { lang, level, answers, quiz_id: quizId } : { lang, level, answers })
    });
    renderReview(result, answers);
    $("quiz").hidden = true;
    $("result").hidden = false;
    $("result").scrollIntoView({ behavior: "smooth" });
  } catch (error) {
    $("msg").textContent = error.message;
  } finally {
    submit.disabled = false;
  }
}
async function init() {
  const user = requireRole(["student", "tutor"]);
  $("who").textContent = `${user.name} (${user.role})`;
  $("logout").onclick = e => { e.preventDefault(); logout(); };
  $("menu").onclick = () => $("side").classList.toggle("open");
  try {
    const [languages, mine] = await Promise.all([api("/languages"), api("/student/languages")]);
    const options = (languages || []).map(item => [item.code, `${item.name} (${item.native})`]);
    chips("langs", "lang", options, mine.current || null);
    const savedLevel = mine.current && mine.levels ? mine.levels[mine.current] : null;
    chips("levels", "level", LEVELS.map(item => [item, item]), savedLevel || "Beginner");
    document.querySelectorAll('input[name="lang"]').forEach(radio => radio.addEventListener("change", () => {
      const preferred = mine.levels?.[radio.value];
      if (preferred && LEVELS.includes(preferred)) {
        const target = document.querySelector(`input[name="level"][value="${preferred}"]`);
        if (target) target.checked = true;
      }
      $("notice").hidden = true;
    }));
  } catch (error) {
    showNotice(`${error.message} Check that the backend is running.`);
  }
  $("start").addEventListener("click", startQuiz);
  $("generate").addEventListener("click", generateQuiz);
  $("quiz").addEventListener("submit", submitQuiz);
  $("again").addEventListener("click", () => {
    $("result").hidden = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
init();
