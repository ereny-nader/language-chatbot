const studentsData = [
  {
    id: 1,
    name: "Sara Ahmed",
    email: "sara@example.com",
    language: "English",
    level: "Intermediate",
    progress: 75,
  },
  {
    id: 2,
    name: "Omar Hassan",
    email: "omar@example.com",
    language: "French",
    level: "Beginner",
    progress: 40,
  },
  {
    id: 3,
    name: "Nour Ali",
    email: "nour@example.com",
    language: "English",
    level: "Advanced",
    progress: 90,
  },
  {
    id: 4,
    name: "Ahmed Mohamed",
    email: "ahmed@example.com",
    language: "German",
    level: "Beginner",
    progress: 30,
  },
  {
    id: 5,
    name: "Mariam Adel",
    email: "mariam@example.com",
    language: "French",
    level: "Intermediate",
    progress: 65,
  },
  {
    id: 6,
    name: "Youssef Khaled",
    email: "youssef@example.com",
    language: "German",
    level: "Advanced",
    progress: 85,
  },
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rows=document.querySelector('#student-rows'), search=document.querySelector('#student-search'), language=document.querySelector('#student-language'), root=document.querySelector('#student-modal-root');
function render(){
 const filtered=studentsData.filter(s=>(s.name+' '+s.email).toLowerCase().includes(search.value.toLowerCase())&&(language.value==='All'||s.language===language.value));
 rows.innerHTML=filtered.map(s=>`<tr><td><div class="students-person"><div class="students-avatar">${esc(s.name[0])}</div><div class="students-person-info"><strong>${esc(s.name)}</strong><small>${esc(s.email)}</small></div></div></td><td>${esc(s.language)}</td><td><span class="students-level">${esc(s.level)}</span></td><td><div class="students-progress"><div class="students-progress-track"><div class="students-progress-fill" style="width:${s.progress}%"></div></div><span>${s.progress}%</span></div></td><td><button class="students-details-btn" data-id="${s.id}">View Details</button></td></tr>`).join('');
 document.querySelector('#student-empty').hidden=filtered.length>0;
}
function closeModal(){root.innerHTML='';}
function openModal(s){
 root.innerHTML=`<div class="students-modal-overlay"><div class="students-modal" role="dialog" aria-modal="true" aria-label="Student details"><div class="students-modal-header"><h2>Student Details</h2><button class="students-close-btn" aria-label="Close">×</button></div><div class="students-modal-profile"><div class="students-avatar">${esc(s.name[0])}</div><div><h3>${esc(s.name)}</h3><p>${esc(s.email)}</p></div></div><div class="students-modal-info"><div><span>Language</span><strong>${esc(s.language)}</strong></div><div><span>Level</span><strong>${esc(s.level)}</strong></div><div><span>Learning Progress</span><strong>${s.progress}%</strong></div></div><div class="students-modal-progress"><div class="students-progress-track" style="width:100%"><div class="students-progress-fill" style="width:${s.progress}%"></div></div></div><button class="students-modal-done">Close</button></div></div>`;
 root.querySelector('.students-modal-overlay').addEventListener('click',e=>{if(e.target===e.currentTarget)closeModal()});
 root.querySelectorAll('button').forEach(b=>b.addEventListener('click',closeModal));
}
rows.addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b)openModal(studentsData.find(s=>s.id===Number(b.dataset.id)))});
search.addEventListener('input',render);language.addEventListener('change',render);document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});render();
