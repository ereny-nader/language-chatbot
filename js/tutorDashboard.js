const recentQuestions = [
  {
    name: "Sara Ahmed",
    language: "English",
    question: "When do we use present perfect?",
    time: "Today",
  },
  {
    name: "Omar Hassan",
    language: "French",
    question: "How do I pronounce 'bonjour'?",
    time: "Yesterday",
  },
  {
    name: "Nour Ali",
    language: "English",
    question: "Difference between much and many?",
    time: "Monday",
  },
];
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.querySelector('#recent-questions').innerHTML=recentQuestions.map(q=>`<div class="tutor-question"><div class="tutor-avatar">${escapeHTML(q.name[0])}</div><div class="tutor-question-body"><strong>${escapeHTML(q.name)}</strong><p>${escapeHTML(q.question)}</p><small>${escapeHTML(q.language)} · ${escapeHTML(q.time)}</small></div></div>`).join('');
