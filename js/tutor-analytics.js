const studentsData = [
  { id: 1, name: "Sara Ahmed",    email: "sara@example.com",    language: "English", level: "Intermediate", quizzes: [68, 72, 78, 82], sessions: [3, 4, 2, 5, 4, 1, 3], weakArea: "Present perfect" },
  { id: 2, name: "Omar Hassan",   email: "omar@example.com",    language: "French",  level: "Beginner",     quizzes: [45, 52, 50, 58], sessions: [1, 2, 0, 2, 1, 0, 1], weakArea: "Pronunciation" },
  { id: 3, name: "Nour Ali",      email: "nour@example.com",    language: "English", level: "Advanced",     quizzes: [88, 91, 87, 94], sessions: [4, 5, 4, 3, 5, 2, 4], weakArea: "Idioms" },
  { id: 4, name: "Ahmed Mohamed", email: "ahmed@example.com",   language: "German",  level: "Beginner",     quizzes: [38, 42, 47, 45], sessions: [1, 0, 2, 1, 0, 1, 0], weakArea: "Noun cases" },
  { id: 5, name: "Mariam Adel",   email: "mariam@example.com",  language: "French",  level: "Intermediate", quizzes: [62, 66, 71, 69], sessions: [2, 3, 2, 3, 2, 1, 2], weakArea: "Passé composé" },
  { id: 6, name: "Youssef Khaled", email: "youssef@example.com", language: "German",  level: "Advanced",     quizzes: [80, 84, 86, 90], sessions: [3, 3, 4, 2, 3, 2, 3], weakArea: "Adjective endings" },
];

const mistakesData = [
  { language: "English", text: "Present perfect vs past simple", count: 14 },
  { language: "English", text: "Much vs many", count: 9 },
  { language: "English", text: "Missing articles (a / the)", count: 8 },
  { language: "French",  text: "Passé composé vs imparfait", count: 12 },
  { language: "French",  text: "Gender of nouns", count: 10 },
  { language: "French",  text: "Silent letters in pronunciation", count: 7 },
  { language: "German",  text: "Noun cases (der / den / dem)", count: 11 },
  { language: "German",  text: "Verb position in sentences", count: 8 },
  { language: "German",  text: "Adjective endings", count: 6 },
];

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const levels = ["Beginner", "Intermediate", "Advanced"];
const LOW_SCORE = 55; // below this average a student is marked "needs support"

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const sum=a=>a.reduce((t,n)=>t+n,0);
const avg=a=>a.length?Math.round(sum(a)/a.length):0;
const quizAvg=s=>avg(s.quizzes);
const search=$('#analytics-search'), language=$('#analytics-language');

function barRow(name,percent,valueText,low){
 return `<div class="analytics-bar-row"><span class="analytics-bar-name">${esc(name)}</span><div class="analytics-bar-track"><div class="analytics-bar-fill${low?' low':''}" style="width:${percent}%"></div></div><span class="analytics-bar-value">${esc(valueText)}</span></div>`;
}

function render(){
 const q=search.value.toLowerCase(), lang=language.value;
 const list=studentsData.filter(s=>s.name.toLowerCase().includes(q)&&(lang==='All'||s.language===lang));

 // summary cards
 $('#sum-students').textContent=list.length;
 $('#sum-quiz').textContent=list.length?avg(list.map(quizAvg))+'%':'–';
 $('#sum-sessions').textContent=sum(list.map(s=>sum(s.sessions)));
 $('#sum-support').textContent=list.filter(s=>quizAvg(s)<LOW_SCORE).length;

 $('#analytics-empty').hidden=list.length>0;
 $('#analytics-content').hidden=list.length===0;
 if(!list.length)return;

 // quiz scores
 $('#quiz-bars').innerHTML=list.map(s=>barRow(s.name,quizAvg(s),quizAvg(s)+'%',quizAvg(s)<LOW_SCORE)).join('');

 // learning activity (total sessions per day)
 const perDay=days.map((d,i)=>sum(list.map(s=>s.sessions[i])));
 const maxDay=Math.max(...perDay,1);
 $('#activity-columns').innerHTML=days.map((d,i)=>`<div class="analytics-column"><span class="analytics-column-value">${perDay[i]}</span><div class="analytics-column-bar" style="height:${Math.round(perDay[i]/maxDay*150)}px"></div><span class="analytics-column-day">${d}</span></div>`).join('');

 // proficiency levels
 $('#level-bars').innerHTML=levels.map(l=>{const n=list.filter(s=>s.level===l).length;return barRow(l,Math.round(n/list.length*100),n+(n===1?' student':' students'));}).join('');

 // common mistakes, only for the languages being shown
 const shownLanguages=[...new Set(list.map(s=>s.language))];
 const mistakes=mistakesData.filter(m=>shownLanguages.includes(m.language)).sort((a,b)=>b.count-a.count).slice(0,5);
 const maxMistake=Math.max(...mistakes.map(m=>m.count),1);
 $('#mistakes').innerHTML=mistakes.map(m=>`<div class="analytics-mistake"><div class="analytics-mistake-top"><span class="analytics-mistake-text"><span class="analytics-mistake-lang">${esc(m.language)}</span>${esc(m.text)}</span><span class="analytics-mistake-count">${m.count} times</span></div><div class="analytics-bar-track"><div class="analytics-bar-fill" style="width:${Math.round(m.count/maxMistake*100)}%"></div></div></div>`).join('');

 // table
 $('#analytics-rows').innerHTML=list.map(s=>{
  const change=s.quizzes[s.quizzes.length-1]-s.quizzes[0];
  const trend=`<span class="analytics-trend ${change>=0?'up':'down'}">${change>=0?'▲ +':'▼ '}${change} pts</span>`;
  return `<tr><td><div class="analytics-person"><div class="analytics-avatar">${esc(s.name[0])}</div><strong>${esc(s.name)}</strong></div></td><td>${esc(s.language)}</td><td><span class="analytics-level">${esc(s.level)}</span></td><td><div class="analytics-progress"><div class="analytics-bar-track"><div class="analytics-bar-fill${quizAvg(s)<LOW_SCORE?' low':''}" style="width:${quizAvg(s)}%"></div></div><span>${quizAvg(s)}%</span></div></td><td>${sum(s.sessions)}</td><td>${trend}</td><td>${esc(s.weakArea)}</td></tr>`;
 }).join('');
}

search.addEventListener('input',render);
language.addEventListener('change',render);
render();
