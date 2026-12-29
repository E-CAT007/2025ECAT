/* ECAT Subha Games: self-contained learning challenges. Scores stay in this page session. */
(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const copy = {
    bi: {
      skipLink:"Skip to challenges · চ্যালেঞ্জে যান",navHome:"← ECAT Home · মূল ওয়েবসাইট",breadcrumbHome:"← ECAT Home",navExisting:"Learning Games & Quizzes · আগের গেম",navClasses:"Classes · ক্লাস",
      heroKicker:"ECAT · SUBHA GAMES · PLAY & LEARN",heroTitle:"Play with purpose.",heroAccent:"Learn with confidence.",
      heroText:"A dedicated play space for curious minds. Take a short challenge, think through each answer and learn something new along the way.",
      tagMaths:"Mathematics · গণিত",tagEnglish:"English · ইংরেজি",tagScience:"Science · বিজ্ঞান",tagKnowledge:"Knowledge · সাধারণ জ্ঞান",
      panelKicker:"YOUR NEXT CHALLENGE · আপনার পরের চ্যালেঞ্জ",panelTitle:"Five questions.",panelAccent:"Fresh thinking.",panelText:"Every round includes feedback and a simple explanation.",panelFoot:"No account · No downloads · No data collection",
      chooseKicker:"CHOOSE YOUR CHALLENGE · চ্যালেঞ্জ বেছে নিন",chooseTitle:"What would you like to explore?",chooseText:"Choose a subject to begin a five-question round. Each answer comes with feedback to help you understand the idea.",
      mathsKicker:"NUMBER SPARK · গণিত",mathsTitle:"Number Spark",mathsText:"Patterns, fractions and smart problem-solving.",
      wordsKicker:"WORD BUILDER · ইংরেজি",wordsTitle:"Word Builder",wordsText:"Vocabulary, grammar and clear expression.",
      scienceKicker:"SCIENCE SNAP · বিজ্ঞান",scienceTitle:"Science Snap",scienceText:"Explore everyday science and big ideas.",
      knowledgeKicker:"KNOWLEDGE QUEST · সাধারণ জ্ঞান",knowledgeTitle:"Knowledge Quest",knowledgeText:"Explore India, the world and curious facts.",
      startRound:"Start challenge · শুরু করুন",chooseAnother:"Choose another challenge · অন্য চ্যালেঞ্জ",questionLabel:"THINK IT THROUGH · ভেবে উত্তর দাও",
      checkFirst:"Choose an answer first · আগে উত্তর বেছে নিন",nextQuestion:"Next question · পরের প্রশ্ন",seeResult:"See your result · ফল দেখুন",
      restartRound:"Restart round · আবার শুরু",roundComplete:"ROUND COMPLETE · পর্ব শেষ",correct:"Correct! Well thought out. · সঠিক উত্তর! খুব ভালো।",
      incorrect:"Not quite. Keep learning. · পুরোপুরি ঠিক নয়। শিখে এগিয়ে চলো।",resultTitle:"Well done!",resultHigh:"Excellent work!",resultMessage:"You answered {score} out of 5 correctly. Every attempt is a chance to learn.",
      resultTry:"You answered {score} out of 5 correctly. Review the explanations and try another round.",
      playAgain:"Play this round again · আবার খেলুন",noteTitle:"Progress begins with curiosity.",noteText:"These short activities are for practice and exploration. They are not formal examinations or a replacement for classroom learning.",
      existingKicker:"MORE FROM ECAT · ECAT-এর আরও শেখার সুযোগ",existingTitle:"Looking for the original ECAT quizzes?",existingText:"The main Learning Games & Quizzes collection remains available separately, with its own subject rounds and practice questions.",existingButton:"Open Learning Games & Quizzes ↗",
      footerLine:"One Destination. Every Academic Dream. · Danrpur, Hooghly, West Bengal.",footerHome:"Return to ECAT Home",footerExisting:"Existing games & quizzes",footerContact:"Contact ECAT",privacyLine:"Your answers stay in this browser session. No account or student profile is required.",
      questionCounter:"Question {current} of {total}",scoreCounter:"Score: {score}",feedbackRight:"Correct answer",feedbackWrong:"Correct answer:",encourage:"Great effort. Keep exploring!"
    },
    bn: {
      skipLink:"চ্যালেঞ্জে যান",navHome:"← ECAT হোমে ফিরুন",breadcrumbHome:"← ECAT হোমে ফিরুন",navExisting:"আগের Learning Games ও Quizzes",navClasses:"ক্লাস",
      heroKicker:"ECAT · SUBHA GAMES · খেলুন ও শিখুন",heroTitle:"উদ্দেশ্য নিয়ে খেলুন।",heroAccent:"আত্মবিশ্বাসের সঙ্গে শিখুন।",
      heroText:"কৌতূহলী শিক্ষার্থীদের জন্য আলাদা একটি শেখার জায়গা। ছোট চ্যালেঞ্জে অংশ নিন, প্রতিটি উত্তর ভেবে দেখুন এবং নতুন কিছু শিখুন।",
      tagMaths:"গণিত",tagEnglish:"ইংরেজি",tagScience:"বিজ্ঞান",tagKnowledge:"সাধারণ জ্ঞান",
      panelKicker:"আপনার পরের চ্যালেঞ্জ",panelTitle:"পাঁচটি প্রশ্ন।",panelAccent:"নতুন চিন্তা।",panelText:"প্রতিটি পর্বে উত্তর যাচাই ও সহজ ব্যাখ্যা রয়েছে।",panelFoot:"অ্যাকাউন্ট নয় · ডাউনলোড নয় · তথ্য সংগ্রহ নয়",
      chooseKicker:"চ্যালেঞ্জ বেছে নিন",chooseTitle:"আজ কী শিখতে চান?",chooseText:"পাঁচটি প্রশ্নের একটি পর্ব শুরু করতে বিষয় বেছে নিন। প্রতিটি উত্তরের সঙ্গে ধারণা বুঝতে সাহায্য করার মতো ব্যাখ্যা থাকবে।",
      mathsKicker:"NUMBER SPARK · গণিত",mathsTitle:"Number Spark",mathsText:"সংখ্যার ধারা, ভগ্নাংশ ও সমস্যা সমাধান।",
      wordsKicker:"WORD BUILDER · ইংরেজি",wordsTitle:"Word Builder",wordsText:"শব্দভাণ্ডার, Grammar ও সঠিক বাক্য গঠন।",
      scienceKicker:"SCIENCE SNAP · বিজ্ঞান",scienceTitle:"Science Snap",scienceText:"দৈনন্দিন বিজ্ঞান ও গুরুত্বপূর্ণ ধারণা জানুন।",
      knowledgeKicker:"KNOWLEDGE QUEST · সাধারণ জ্ঞান",knowledgeTitle:"Knowledge Quest",knowledgeText:"ভারত, পৃথিবী ও মজার তথ্য আবিষ্কার করুন।",
      startRound:"চ্যালেঞ্জ শুরু করুন",chooseAnother:"অন্য চ্যালেঞ্জ বেছে নিন",questionLabel:"ভেবে উত্তর দিন",
      checkFirst:"আগে একটি উত্তর বেছে নিন",nextQuestion:"পরের প্রশ্ন",seeResult:"ফলাফল দেখুন",
      restartRound:"আবার শুরু করুন",roundComplete:"পর্ব সম্পূর্ণ",correct:"সঠিক উত্তর! খুব ভালো।",incorrect:"উত্তরটি ঠিক নয়। চেষ্টা চালিয়ে যান।",resultTitle:"খুব ভালো!",resultHigh:"চমৎকার কাজ!",resultMessage:"৫টির মধ্যে {score}টি প্রশ্নের সঠিক উত্তর দিয়েছেন। প্রতিটি চেষ্টা থেকেই শেখা যায়।",
      resultTry:"৫টির মধ্যে {score}টি প্রশ্নের সঠিক উত্তর দিয়েছেন। ব্যাখ্যাগুলো দেখে আবার চেষ্টা করুন।",
      playAgain:"এই পর্বটি আবার খেলুন",noteTitle:"কৌতূহল থেকেই অগ্রগতি শুরু হয়।",noteText:"এই ছোট কার্যকলাপগুলি অনুশীলন ও নতুন কিছু জানার জন্য। এগুলি আনুষ্ঠানিক পরীক্ষা বা শ্রেণিকক্ষের পড়াশোনার বিকল্প নয়।",
      existingKicker:"ECAT-এর আরও শেখার সুযোগ",existingTitle:"ECAT-এর আগের কুইজগুলি খুঁজছেন?",existingText:"মূল Learning Games & Quizzes বিভাগটি আলাদা রয়েছে। সেখানে নিজস্ব বিষয়ভিত্তিক পর্ব ও অনুশীলনের প্রশ্ন রয়েছে।",existingButton:"Learning Games & Quizzes খুলুন ↗",
      footerLine:"One Destination. Every Academic Dream. · Danrpur, Hooghly, West Bengal.",footerHome:"ECAT হোমে ফিরুন",footerExisting:"আগের গেম ও কুইজ",footerContact:"ECAT-এর সঙ্গে যোগাযোগ",privacyLine:"আপনার উত্তর এই browser session-এই থাকে। কোনও account বা student profile দরকার নেই।",
      questionCounter:"প্রশ্ন {current} / {total}",scoreCounter:"স্কোর: {score}",feedbackRight:"সঠিক উত্তর",feedbackWrong:"সঠিক উত্তর:",encourage:"চেষ্টা ভালো হয়েছে। আরও শিখুন!"
    },
    en: {
      skipLink:"Skip to challenges",navHome:"← ECAT Home",breadcrumbHome:"← ECAT Home",navExisting:"Learning Games & Quizzes",navClasses:"Classes",
      heroKicker:"ECAT · SUBHA GAMES · PLAY & LEARN",heroTitle:"Play with purpose.",heroAccent:"Learn with confidence.",
      heroText:"A dedicated play space for curious minds. Take a short challenge, think through each answer and learn something new along the way.",
      tagMaths:"Mathematics",tagEnglish:"English",tagScience:"Science",tagKnowledge:"Knowledge",
      panelKicker:"YOUR NEXT CHALLENGE",panelTitle:"Five questions.",panelAccent:"Fresh thinking.",panelText:"Every round includes feedback and a simple explanation.",panelFoot:"No account · No downloads · No data collection",
      chooseKicker:"CHOOSE YOUR CHALLENGE",chooseTitle:"What would you like to explore?",chooseText:"Choose a subject to begin a five-question round. Each answer comes with feedback to help you understand the idea.",
      mathsKicker:"NUMBER SPARK · MATHS",mathsTitle:"Number Spark",mathsText:"Patterns, fractions and smart problem-solving.",
      wordsKicker:"WORD BUILDER · ENGLISH",wordsTitle:"Word Builder",wordsText:"Vocabulary, grammar and clear expression.",
      scienceKicker:"SCIENCE SNAP · SCIENCE",scienceTitle:"Science Snap",scienceText:"Explore everyday science and big ideas.",
      knowledgeKicker:"KNOWLEDGE QUEST · GENERAL KNOWLEDGE",knowledgeTitle:"Knowledge Quest",knowledgeText:"Explore India, the world and curious facts.",
      startRound:"Start challenge",chooseAnother:"Choose another challenge",questionLabel:"THINK IT THROUGH",
      checkFirst:"Choose an answer first",nextQuestion:"Next question",seeResult:"See your result",
      restartRound:"Restart round",roundComplete:"ROUND COMPLETE",correct:"Correct! Well thought out.",incorrect:"Not quite. Keep learning.",resultTitle:"Well done!",resultHigh:"Excellent work!",resultMessage:"You answered {score} out of 5 correctly. Every attempt is a chance to learn.",
      resultTry:"You answered {score} out of 5 correctly. Review the explanations and try another round.",
      playAgain:"Play this round again",noteTitle:"Progress begins with curiosity.",noteText:"These short activities are for practice and exploration. They are not formal examinations or a replacement for classroom learning.",
      existingKicker:"MORE FROM ECAT",existingTitle:"Looking for the original ECAT quizzes?",existingText:"The main Learning Games & Quizzes collection remains available separately, with its own subject rounds and practice questions.",existingButton:"Open Learning Games & Quizzes ↗",
      footerLine:"One Destination. Every Academic Dream. · Danrpur, Hooghly, West Bengal.",footerHome:"Main website",footerExisting:"Existing games & quizzes",footerContact:"Contact ECAT",privacyLine:"Your answers stay in this browser session. No account or student profile is required.",
      questionCounter:"Question {current} of {total}",scoreCounter:"Score: {score}",feedbackRight:"Correct answer",feedbackWrong:"Correct answer:",encourage:"Great effort. Keep exploring!"
    }
  };

  const questions = {
    maths: [
      {bn:"১৮ × ৬ = কত?",en:"What is 18 × 6?",options:[["৯৬","96"],["১০৮","108"],["১১৮","118"],["১২৮","128"]],answer:1,whyBn:"১৮ × ৬ = ১০৮।",whyEn:"18 multiplied by 6 equals 108."},
      {bn:"৪০-এর ৩/৫ অংশ কত?",en:"What is three-fifths of 40?",options:[["১৮","18"],["২০","20"],["২৪","24"],["৩০","30"]],answer:2,whyBn:"৪০ ÷ ৫ = ৮; ৮ × ৩ = ২৪।",whyEn:"40 divided by 5 is 8; 8 multiplied by 3 is 24."},
      {bn:"একটি আয়তক্ষেত্রের দৈর্ঘ্য ৮ সেমি ও প্রস্থ ৫ সেমি। পরিসীমা কত?",en:"A rectangle is 8 cm long and 5 cm wide. What is its perimeter?",options:[["১৩ সেমি","13 cm"],["২৬ সেমি","26 cm"],["৪০ সেমি","40 cm"],["৮০ সেমি","80 cm"]],answer:1,whyBn:"পরিসীমা = ২ × (৮ + ৫) = ২৬ সেমি।",whyEn:"Perimeter = 2 × (8 + 5) = 26 cm."},
      {bn:"০.৬-কে সরল ভগ্নাংশে লিখলে কী হবে?",en:"What is 0.6 as a fraction in simplest form?",options:[["১/২","1/2"],["৩/৫","3/5"],["২/৩","2/3"],["৪/৫","4/5"]],answer:1,whyBn:"০.৬ = ৬/১০ = ৩/৫।",whyEn:"0.6 = 6/10, which simplifies to 3/5."},
      {bn:"২x + ৩ = ১৩ হলে x-এর মান কত?",en:"If 2x + 3 = 13, what is x?",options:[["৪","4"],["৫","5"],["৬","6"],["৮","8"]],answer:1,whyBn:"২x = ১৩ − ৩ = ১০; তাই x = ৫।",whyEn:"2x = 13 − 3 = 10, so x = 5."}
    ],
    words: [
      {bn:"“Careful” শব্দের কাছাকাছি অর্থ কোনটি?",en:"Which word is closest in meaning to “careful”?",options:[["Careless","Careless"],["Cautious","Cautious"],["Noisy","Noisy"],["Hasty","Hasty"]],answer:1,whyBn:"“Cautious” অর্থ সতর্ক; এটি “careful”-এর কাছাকাছি অর্থ।",whyEn:"“Cautious” means taking care to avoid danger or mistakes."},
      {bn:"শূন্যস্থান পূরণ করুন: She ___ to school yesterday.",en:"Complete the sentence: She ___ to school yesterday.",options:[["go","go"],["goes","goes"],["went","went"],["going","going"]],answer:2,whyBn:"“Yesterday” অতীত সময় বোঝায়; তাই “went” সঠিক।",whyEn:"“Yesterday” refers to the past, so “went” is the correct form."},
      {bn:"“Leaf” শব্দটির সঠিক plural কোনটি?",en:"What is the correct plural of “leaf”?",options:[["Leafs","Leafs"],["Leaves","Leaves"],["Leafes","Leafes"],["Leavs","Leavs"]],answer:1,whyBn:"অনেক ক্ষেত্রে consonant + y নয়; “f” বদলে “ves” হয়: leaf → leaves।",whyEn:"The plural changes f to ves: leaf becomes leaves."},
      {bn:"“He ran quickly.” বাক্যে adverb কোনটি?",en:"Which word is the adverb in “He ran quickly”?",options:[["He","He"],["Ran","Ran"],["Quickly","Quickly"],["None","None"]],answer:2,whyBn:"“Quickly” কাজটি কীভাবে হয়েছে তা বোঝায়, তাই এটি adverb।",whyEn:"“Quickly” describes how he ran, so it is an adverb."},
      {bn:"সঠিক punctuation-সহ বাক্য কোনটি?",en:"Which sentence has correct punctuation?",options:[["Where are you going.","Where are you going."],["Where are you going?","Where are you going?"],["Where are you going,","Where are you going,"],["Where are you going!","Where are you going!"]],answer:1,whyBn:"প্রশ্নবোধক বাক্যের শেষে question mark (?) বসে।",whyEn:"A direct question ends with a question mark."}
    ],
    science: [
      {bn:"মানবদেহে হৃদপিণ্ডের প্রধান কাজ কী?",en:"What is the heart’s main function in the human body?",options:[["হজম করা","Digest food"],["রক্ত পাম্প করা","Pump blood"],["হাড় তৈরি করা","Make bones"],["বাতাস ছেঁকে নেওয়া","Filter air"]],answer:1,whyBn:"হৃদপিণ্ড সারা শরীরে রক্ত সঞ্চালনে সাহায্য করে।",whyEn:"The heart pumps blood around the body."},
      {bn:"জলীয় বাষ্পে পরিণত হওয়ার প্রক্রিয়াকে কী বলে?",en:"What is the process of liquid water changing into water vapour called?",options:[["ঘনীভবন","Condensation"],["বাষ্পীভবন","Evaporation"],["জমাট বাঁধা","Freezing"],["গলন","Melting"]],answer:1,whyBn:"তাপের কারণে তরল জল জলীয় বাষ্পে পরিণত হলে তাকে বাষ্পীভবন বলে।",whyEn:"Evaporation is the change of liquid water into water vapour."},
      {bn:"সালোকসংশ্লেষে উদ্ভিদ বায়ু থেকে কোন গ্যাস গ্রহণ করে?",en:"Which gas do plants take from the air for photosynthesis?",options:[["অক্সিজেন","Oxygen"],["কার্বন ডাই-অক্সাইড","Carbon dioxide"],["নাইট্রোজেন","Nitrogen"],["হাইড্রোজেন","Hydrogen"]],answer:1,whyBn:"উদ্ভিদ সালোকসংশ্লেষে কার্বন ডাই-অক্সাইড ব্যবহার করে।",whyEn:"Plants use carbon dioxide during photosynthesis."},
      {bn:"বলের SI একক কী?",en:"What is the SI unit of force?",options:[["জুল","Joule"],["নিউটন","Newton"],["ওয়াট","Watt"],["পাস্কাল","Pascal"]],answer:1,whyBn:"বলের SI একক নিউটন (N)।",whyEn:"The SI unit of force is the newton (N)."},
      {bn:"পৃথিবীর কোন গতির কারণে দিন ও রাত হয়?",en:"Which movement of the Earth causes day and night?",options:[["সূর্যকে প্রদক্ষিণ","Revolution around the Sun"],["নিজ অক্ষে আবর্তন","Rotation on its axis"],["চাঁদকে প্রদক্ষিণ","Revolution around the Moon"],["সমুদ্রের জোয়ার","Ocean tides"]],answer:1,whyBn:"পৃথিবী নিজ অক্ষে ঘোরে বলে বিভিন্ন স্থানে পালাক্রমে দিন ও রাত হয়।",whyEn:"Earth’s rotation on its axis causes day and night."}
    ],
    knowledge: [
      {bn:"সৌরজগতের বৃহত্তম গ্রহ কোনটি?",en:"Which is the largest planet in our solar system?",options:[["পৃথিবী","Earth"],["মঙ্গল","Mars"],["বৃহস্পতি","Jupiter"],["শুক্র","Venus"]],answer:2,whyBn:"বৃহস্পতি সৌরজগতের বৃহত্তম গ্রহ।",whyEn:"Jupiter is the largest planet in our solar system."},
      {bn:"পশ্চিমবঙ্গের রাজধানী কোনটি?",en:"What is the capital of West Bengal?",options:[["দুর্গাপুর","Durgapur"],["শিলিগুড়ি","Siliguri"],["কলকাতা","Kolkata"],["আসানসোল","Asansol"]],answer:2,whyBn:"কলকাতা পশ্চিমবঙ্গের রাজধানী।",whyEn:"Kolkata is the capital of West Bengal."},
      {bn:"সাধারণ বায়ুচাপে বিশুদ্ধ জল প্রায় কত তাপমাত্রায় ফোটে?",en:"At standard atmospheric pressure, at about what temperature does pure water boil?",options:[["০°C","0°C"],["৫০°C","50°C"],["১০০°C","100°C"],["১৫০°C","150°C"]],answer:2,whyBn:"সাধারণ বায়ুচাপে বিশুদ্ধ জল প্রায় ১০০°C-এ ফোটে।",whyEn:"At standard atmospheric pressure, pure water boils at about 100°C."},
      {bn:"ভারতের জাতীয় পশু কোনটি?",en:"What is the national animal of India?",options:[["সিংহ","Lion"],["বাঘ","Tiger"],["হাতি","Elephant"],["ময়ূর","Peacock"]],answer:1,whyBn:"বাঘ ভারতের জাতীয় পশু।",whyEn:"The tiger is the national animal of India."},
      {bn:"মানচিত্রে সাধারণত কোন দিকটি উপরের দিকে দেখানো হয়?",en:"Which direction is usually shown at the top of a standard map?",options:[["দক্ষিণ","South"],["পূর্ব","East"],["পশ্চিম","West"],["উত্তর","North"]],answer:3,whyBn:"সাধারণ মানচিত্রে উপরের দিকটি উত্তর হিসেবে দেখানো হয়।",whyEn:"On most standard maps, the top points to north."}
    ]
  };

  const state={language:"bi",topic:null,questions:[],index:0,score:0,answered:false,selectedAnswer:null};
  const uiKey=(key)=>copy[state.language]?.[key]||copy.en[key]||key;
  const fill=(template,values)=>String(template).replace(/\{(\w+)\}/g,(_,key)=>String(values[key]??""));
  function setLanguage(language){
    if(!copy[language])return;
    state.language=language;
    document.body.dataset.language=language;
    document.documentElement.lang=language==="bn"?"bn":"en-IN";
    document.querySelectorAll("[data-copy]").forEach((element)=>{
      const key=element.dataset.copy;
      if(copy[language][key])element.textContent=copy[language][key];
    });
    document.querySelectorAll("[data-game-language]").forEach((button)=>{
      button.setAttribute("aria-pressed",String(button.dataset.gameLanguage===language));
    });
    if(state.topic!==null&&!byId("subhaRound").hidden){
      if(!byId("roundResult").hidden)renderResult();
      else renderQuestion();
    }
    if(!byId("subhaRound").hidden&&byId("roundResult").hidden)updateCounters();
  }

  function updateCounters(){
    const total=state.questions.length;
    byId("questionCounter").textContent=fill(uiKey("questionCounter"),{current:state.index+1,total});
    byId("scoreCounter").textContent=fill(uiKey("scoreCounter"),{score:state.score});
    byId("roundProgress").setAttribute("aria-valuenow",String(state.index+(state.answered?1:0)));
    const progressPercent=((state.index+(state.answered?1:0))/total*100);
    byId("roundProgressFill").className="subha-progress-fill progress-"+progressPercent;
  }

  function optionText(option){
    return state.language==="bn"?option[0]:state.language==="en"?option[1]:option[0]+"\n"+option[1];
  }

  function renderQuestion(){
    const question=state.questions[state.index];
    if(!question)return;
    byId("roundTitle").textContent=uiKey(state.topic+"Title");
    byId("roundKicker").textContent=uiKey(state.topic+"Kicker");
    byId("questionBn").textContent=question.bn;
    byId("questionEn").textContent=question.en;
    const options=byId("answerOptions");
    options.replaceChildren();
    question.options.forEach((choice,index)=>{
      const button=document.createElement("button");
      button.type="button";
      button.className="subha-option";
      button.dataset.answer=String(index);
      button.setAttribute("aria-label",optionText(choice).replace(/\n/g,", "));
      const mark=document.createElement("span");
      mark.className="option-mark";
      mark.textContent=String.fromCharCode(65+index);
      const words=document.createElement("span");
      words.className="option-copy";
      const primary=document.createElement("span");
      primary.textContent=choice[0];
      const secondary=document.createElement("small");
      secondary.textContent=choice[1];
      words.append(primary,secondary);
      button.append(mark,words);
      button.addEventListener("click",()=>chooseAnswer(index));
      options.append(button);
    });
    byId("answerFeedback").hidden=true;
    byId("roundResult").hidden=true;
    byId("nextQuestion").disabled=true;
    byId("nextQuestion").textContent=state.index===state.questions.length-1?uiKey("seeResult"):uiKey("nextQuestion");
    updateCounters();
    if(state.answered)restoreAnsweredState();
  }

  function restoreAnsweredState(){
    const question=state.questions[state.index];
    if(!question||state.selectedAnswer===null)return;
    const selected=state.selectedAnswer;
    const correct=selected===question.answer;
    [...byId("answerOptions").querySelectorAll("button")].forEach((button)=>{
      const answer=Number(button.dataset.answer);
      button.disabled=true;
      if(answer===question.answer)button.classList.add("is-correct");
      else if(answer===selected)button.classList.add("is-wrong");
    });
    byId("feedbackTitle").textContent=correct?uiKey("correct"):uiKey("incorrect")+" "+uiKey("feedbackRight")+" "+question.options[question.answer][state.language==="en"?1:0];
    byId("explanationBn").textContent=question.whyBn;
    byId("explanationEn").textContent=question.whyEn;
    byId("answerFeedback").hidden=false;
    byId("nextQuestion").disabled=false;
  }

  function chooseAnswer(selected){
    if(state.answered)return;
    state.answered=true;
    state.selectedAnswer=selected;
    const question=state.questions[state.index];
    if(selected===question.answer)state.score++;
    restoreAnsweredState();
    updateCounters();
  }

  function renderResult(){
    byId("resultTitle").textContent=state.score===state.questions.length?uiKey("resultHigh"):uiKey("resultTitle");
    const template=state.score>=3?uiKey("resultMessage"):uiKey("resultTry");
    byId("resultMessage").textContent=fill(template,{score:state.score});
    byId("resultScore").textContent=state.score+" / "+state.questions.length;
  }

  function finishRound(){
    byId("subhaRound").querySelector(".subha-question-card").hidden=true;
    byId("answerFeedback").hidden=true;
    byId("roundProgress").setAttribute("aria-valuenow",String(state.questions.length));
    byId("roundProgressFill").className="subha-progress-fill progress-100";
    byId("questionCounter").textContent=fill(uiKey("questionCounter"),{current:state.questions.length,total:state.questions.length});
    byId("scoreCounter").textContent=fill(uiKey("scoreCounter"),{score:state.score});
    byId("nextQuestion").disabled=true;
    byId("roundResult").hidden=false;
    renderResult();
    byId("playAgain").focus();
  }

  function startRound(topic){
    if(!questions[topic])return;
    state.topic=topic;
    state.questions=questions[topic].slice();
    state.index=0;
    state.score=0;
    state.answered=false;
    state.selectedAnswer=null;
    document.querySelectorAll("[data-subha-topic]").forEach((button)=>{
      const active=button.dataset.subhaTopic===topic;
      button.setAttribute("aria-pressed",String(active));
    });
    byId("subhaRound").hidden=false;
    byId("subhaRound").querySelector(".subha-question-card").hidden=false;
    renderQuestion();
    byId("subhaRound").scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
  }

  function chooseTopics(){
    byId("subhaRound").hidden=true;
    document.querySelector(".subha-game-grid").querySelectorAll("[data-subha-topic]").forEach((button)=>button.setAttribute("aria-pressed","false"));
    byId("subhaChallenges").scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
  }

  document.querySelectorAll("[data-game-language]").forEach((button)=>{
    button.addEventListener("click",()=>setLanguage(button.dataset.gameLanguage));
  });
  document.querySelectorAll("[data-subha-topic]").forEach((button)=>{
    button.addEventListener("click",()=>startRound(button.dataset.subhaTopic));
  });
  byId("nextQuestion").addEventListener("click",()=>{
    if(!state.answered)return;
    if(state.index===state.questions.length-1){finishRound();return;}
    state.index++;
    state.answered=false;
    state.selectedAnswer=null;
    renderQuestion();
  });
  byId("restartRound").addEventListener("click",()=>{if(state.topic)startRound(state.topic);});
  byId("playAgain").addEventListener("click",()=>{if(state.topic)startRound(state.topic);});
  byId("backToTopics").addEventListener("click",chooseTopics);
  byId("chooseAnother").addEventListener("click",chooseTopics);
  setLanguage("bi");
})();