// MOCK DATA. In phase 2 replace these with API calls.
const USERS = [
  {id:1,name:"Sara Ahmed",email:"student@demo.com",password:"1234",role:"student",status:"active"},
  {id:2,name:"Omar Hassan",email:"tutor@demo.com",password:"1234",role:"tutor",status:"active"},
  {id:3,name:"Admin User",email:"admin@demo.com",password:"1234",role:"admin",status:"active"},
  {id:4,name:"Lina Youssef",email:"lina@demo.com",password:"1234",role:"student",status:"inactive"},
  {id:5,name:"Karim Adel",email:"karim@demo.com",password:"1234",role:"student",status:"active"},
  {id:6,name:"Mona Said",email:"mona@demo.com",password:"1234",role:"tutor",status:"active"}
];
const ROOMS = {
  Grammar:[{user:"Omar Hassan",role:"tutor",text:"Welcome! Ask any grammar question here.",time:"09:00"},{user:"Karim Adel",role:"student",text:"When do I use 'much' vs 'many'?",time:"09:05"}],
  Vocabulary:[{user:"Mona Said",role:"tutor",text:"Word of the day: 'reliable'.",time:"08:30"}],
  Tips:[{user:"Lina Youssef",role:"student",text:"Watching series with subtitles helped me a lot.",time:"10:10"}]
};
const ACTIVITY = {labels:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],chats:[42,58,51,76,69,88,64]};
const RECENT = ["Karim Adel finished a chatbot session","Omar Hassan replied in #Grammar","Lina Youssef account deactivated","New student registered: Sara Ahmed"];

// ===== ADDED FOR ADMIN PAGES 3-5 =====

// Two extra messages so the forum page has something to moderate
ROOMS.Grammar.push({user:"Lina Youssef",role:"student",text:"You are all stupid, nobody here knows grammar.",time:"09:20"});
ROOMS.Tips.push({user:"Karim Adel",role:"student",text:"Buy my cheap course!!! visit spam-link.com now",time:"10:40"});

// Messages that other users reported. status: open | removed | dismissed
const REPORTS = [
  {id:1,room:"Tips",user:"Karim Adel",text:"Buy my cheap course!!! visit spam-link.com now",reason:"Spam",reportedBy:"Mona Said",status:"open"},
  {id:2,room:"Grammar",user:"Lina Youssef",text:"You are all stupid, nobody here knows grammar.",reason:"Harassment",reportedBy:"Omar Hassan",status:"open"},
  {id:3,room:"Vocabulary",user:"Mona Said",text:"Word of the day: 'reliable'.",reason:"Off-topic",reportedBy:"Karim Adel",status:"open"}
];

// Chatbot settings (the settings page edits a copy and saves back into this)
const SETTINGS = {
  name: "LinguaBot",
  tone: "Friendly",
  replyLength: "Medium",
  greeting: "Hi! Let's practice together. What did you do today?",
  languages: [
    {name:"English",on:true},{name:"Spanish",on:true},{name:"French",on:true},
    {name:"German",on:false},{name:"Arabic",on:true}
  ],
  levels: [
    {name:"Beginner",on:true},{name:"Intermediate",on:true},{name:"Advanced",on:false}
  ],
  defaultLevel: "Beginner",
  topics: ["Daily life","Travel","Food","Work","Hobbies"],
  options: {corrections:true, explanations:true, wordOfDay:true, quizzes:false},
  dailyGoal: 20
};

// Analytics numbers for the two time ranges
const ANALYTICS = {
  ranges: {
    week: {
      labels: ACTIVITY.labels,
      students: [120,135,128,160,152,190,171],
      tutors:   [18,22,20,25,24,28,21],
      activity: [448,210,132,96]            // Chatbot, Quizzes, Forum posts, Lessons
    },
    month: {
      labels: ["Week 1","Week 2","Week 3","Week 4"],
      students: [820,905,968,1040],
      tutors:   [110,126,131,145],
      activity: [1850,930,610,420]
    }
  },
  activityLabels: ["Chatbot","Quizzes","Forum posts","Lessons"],
  quiz: {
    labels: ["Grammar","Vocabulary","Listening","Reading","Speaking"],
    scores: [78,84,71,66,62],               // average score in %
    taken:  [320,410,190,150,95]
  },
  languages: {
    labels: ["English","Spanish","French","German","Arabic"],
    learners: [120,86,64,38,29]
  }
};
