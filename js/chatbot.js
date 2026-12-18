


// ===== user + sidebar buttons =====

const user = requireRole(["student", "tutor"]);
document.getElementById("who").textContent = user.name + " (" + user.role + ")";
document.getElementById("logout").onclick = (e) => { e.preventDefault(); logout(); };
document.getElementById("menu").onclick = () => document.getElementById("side").classList.toggle("open");

// ===== data for each language =====
// Phase 2: the AI will replace all of this.
const DATA = {
  English: {
    hello: "Hi! What did you do today?",
    replies: ["That's interesting! Tell me more.", "Nice! What happened next?", "Good sentence. Why do you think so?"],
    words: [["thrilled", "very excited"], ["curious", "eager to learn more"], ["reliable", "can be trusted"]],
    fixes: [
      [/\bgoed\b/i, "went", "The past of \u201cgo\u201d is irregular: went."],
      [/\bi am agree\b/i, "I agree", "\u201cAgree\u201d is a verb, so you don't need \u201cam\u201d."],
      [/\bdont\b/i, "don't", "Contractions need an apostrophe."],
      [/\b(he|she) go\b/i, "$1 goes", "Add -s/-es after he/she/it in the present simple."],
      [/\bmore better\b/i, "better", "\u201cBetter\u201d is already a comparative."]
    ]
  },
  French: {
    hello: "Bonjour ! Qu'est-ce que tu as fait aujourd'hui ?",
    replies: ["C'est intéressant ! Dis-m'en plus.", "Super ! Et ensuite ?", "Bonne phrase. Pourquoi ?"],
    words: [["ravi", "very pleased"], ["curieux", "eager to learn more"], ["fiable", "can be trusted"]],
    fixes: [
      [/\bje suis (\d+) ans\b/i, "j'ai $1 ans", "In French, age uses \u201cavoir\u201d (to have), not \u201c\u00eatre\u201d."],
      [/\bil a all\u00e9\b/i, "il est all\u00e9", "\u201cAller\u201d uses \u201c\u00eatre\u201d in the past tense."]
    ]
  },
  Spanish: {
    hello: "¡Hola! ¿Qué hiciste hoy?",
    replies: ["¡Qué interesante! Cuéntame más.", "¡Bien! ¿Y luego qué pasó?", "Buena frase. ¿Por qué?"],
    words: [["encantado", "delighted"], ["curioso", "eager to learn more"], ["confiable", "can be trusted"]],
    fixes: [
      [/\byo soy (\d+) a\u00f1os\b/i, "yo tengo $1 a\u00f1os", "In Spanish, age uses \u201ctener\u201d (to have)."],
      [/\bmuy mucho\b/i, "mucho", "Don't use \u201cmuy\u201d and \u201cmucho\u201d together."],
      [/\byo gusto\b/i, "me gusta", "Use \u201cme gusta\u201d to say you like something."]
    ]
  },
  German: {
    hello: "Hallo! Was hast du heute gemacht?",
    replies: ["Interessant! Erzähl mir mehr.", "Schön! Und was ist dann passiert?", "Guter Satz. Warum?"],
    words: [["begeistert", "very excited"], ["neugierig", "eager to learn more"], ["zuverlässig", "can be trusted"]],
    fixes: [
      [/\bich habe (\d+) jahre\b/i, "ich bin $1 Jahre alt", "In German, age uses \u201csein\u201d: ich bin ... Jahre alt."],
      [/\bich habe gegangen\b/i, "ich bin gegangen", "\u201cGehen\u201d uses \u201csein\u201d in the perfect tense."]
    ]
  },
  Arabic: {
    hello: "مرحباً! ماذا فعلت اليوم؟",
    replies: ["هذا مثير للاهتمام! أخبرني المزيد.", "جميل! وماذا حدث بعد ذلك؟", "جملة جيدة. لماذا؟"],
    words: [["سعيد", "happy"], ["فضولي", "curious"], ["موثوق", "reliable, can be trusted"]],
    fixes: [
      [/أنا هو/, "أنا", "No need for \u201cهو\u201d after \u201cأنا\u201d."]
    ]
  }
};

// ===== read the choice saved by the Languages page =====
const NAMES = { en: "English", fr: "French", de: "German", es: "Spanish", ar: "Arabic" };

function load(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch (e) { return fallback; }
}

const levels = load("llc.levels", {});
let code = load("llc.current", "en");
if (!NAMES[code]) code = "en";
const study = { lang: NAMES[code], level: levels[code] || "Beginner" };

const $ = (s) => document.querySelector(s);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// show the chosen language and level as text
$("#info").textContent = study.lang + " · " + study.level;

function addMsg(text, who) {
  const d = document.createElement("div");
  d.className = "b " + who;
  d.dir = "auto";                       // makes Arabic show right-to-left
  d.textContent = text;
  $("#msgs").append(d);
  $("#msgs").scrollTop = $("#msgs").scrollHeight;
  return d;
}

// Phase 2: replace the inside with a fetch() to the AI backend
// and send { message, lang, level } with it.
async function getBotReply(text) {
  await new Promise((r) => setTimeout(r, 900));
  const d = DATA[study.lang];
  const fixes = [];
  d.fixes.forEach(([re, to, why]) => {
    const m = text.match(re);
    if (m) fixes.push({ wrong: m[0], right: m[0].replace(re, to), why });
  });
  return { reply: pick(d.replies), fixes, word: pick(d.words) };
}

async function sendMessage() {
  const text = $("#inp").value.trim();
  if (!text) return;
  $("#inp").value = "";
  addMsg(text, "user");
  const typing = addMsg("Bot is typing...", "bot typing");

  const r = await getBotReply(text);
  typing.remove();
  addMsg(r.reply, "bot");

  if (r.fixes.length) {
    if ($("#fixes .empty")) $("#fixes").innerHTML = "";
    r.fixes.forEach((f) => {
      const d = document.createElement("div");
      d.className = "fix";
      d.innerHTML = "<s></s> &rarr; <b></b><br><small></small>";
      d.querySelector("s").textContent = f.wrong;
      d.querySelector("b").textContent = f.right;
      d.querySelector("small").textContent = f.why;
      $("#fixes").prepend(d);
    });
  }

  if ($("#words .empty")) $("#words").innerHTML = "";
  const w = document.createElement("div");
  w.className = "word";
  w.innerHTML = "<b></b>: <span></span>";
  w.querySelector("b").textContent = r.word[0];
  w.querySelector("span").textContent = r.word[1];
  w.querySelector("b").dir = "auto";
  $("#words").prepend(w);
}

function newChat() {
  $("#msgs").innerHTML = "";
  addMsg(DATA[study.lang].hello, "bot");
}

$("#go").onclick = sendMessage;
$("#inp").onkeydown = (e) => { if (e.key === "Enter") sendMessage(); };
$("#new").onclick = newChat;

newChat();