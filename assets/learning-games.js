/* ECAT Learning Games & Quizzes. All questions run locally; no score or student data is sent anywhere. */
(() => {
  "use strict";

  const questionBank = {
    mathematics: [
      { bn:"১২ × ৮ = কত?", en:"What is 12 × 8?", choices:[["৮৬","86"],["৯৬","96"],["১০৬","106"],["১১৬","116"]], answer:1, explainBn:"১২-কে ৮ দিয়ে গুণ করলে ৯৬ হয়।", explainEn:"Multiplying 12 by 8 gives 96." },
      { bn:"২০-এর ৩/৪ অংশ কত?", en:"What is three-quarters of 20?", choices:[["১০","10"],["১২","12"],["১৫","15"],["১৮","18"]], answer:2, explainBn:"২০ ÷ ৪ = ৫; তারপর ৫ × ৩ = ১৫।", explainEn:"Divide 20 by 4 to get 5, then multiply by 3 to get 15." },
      { bn:"একটি বর্গের এক বাহুর দৈর্ঘ্য ৫ সেমি। পরিসীমা কত?", en:"A square has a side of 5 cm. What is its perimeter?", choices:[["১০ সেমি","10 cm"],["১৫ সেমি","15 cm"],["২০ সেমি","20 cm"],["২৫ সেমি","25 cm"]], answer:2, explainBn:"বর্গের পরিসীমা = ৪ × বাহু = ৪ × ৫ = ২০ সেমি।", explainEn:"A square's perimeter is 4 × side, so 4 × 5 = 20 cm." },
      { bn:"x + ৭ = ১৫ হলে x-এর মান কত?", en:"If x + 7 = 15, what is the value of x?", choices:[["৬","6"],["৭","7"],["৮","8"],["৯","9"]], answer:2, explainBn:"দুই পাশ থেকে ৭ বিয়োগ করলে x = ১৫ − ৭ = ৮।", explainEn:"Subtract 7 from both sides: x = 15 − 7 = 8." },
      { bn:"০.২৫-কে সাধারণ ভগ্নাংশে লিখলে কী হবে?", en:"What is 0.25 as a common fraction in its simplest form?", choices:[["১/২","1/2"],["১/৩","1/3"],["১/৪","1/4"],["১/৫","1/5"]], answer:2, explainBn:"০.২৫ = ২৫/১০০ = ১/৪।", explainEn:"0.25 = 25/100, which simplifies to 1/4." }
    ],
    english: [
      { bn:"“Child” শব্দটির plural কী?", en:"What is the plural of “child”?", choices:[["Childs","Childs"],["Children","Children"],["Childes","Childes"],["Childrens","Childrens"]], answer:1, explainBn:"“Child”-এর সঠিক plural হলো “children”।", explainEn:"The correct plural form of “child” is “children”." },
      { bn:"“The bright star shines.” বাক্যে adjective কোনটি?", en:"In “The bright star shines”, which word is the adjective?", choices:[["The","The"],["Bright","Bright"],["Star","Star"],["Shines","Shines"]], answer:1, explainBn:"“Bright” শব্দটি star-এর বৈশিষ্ট্য বোঝায়, তাই এটি adjective।", explainEn:"“Bright” describes the star, so it is the adjective." },
      { bn:"“Rapid” শব্দের কাছাকাছি অর্থের ইংরেজি শব্দ কোনটি?", en:"Which word is closest in meaning to “rapid”?", choices:[["Slow","Slow"],["Quick","Quick"],["Quiet","Quiet"],["Weak","Weak"]], answer:1, explainBn:"“Rapid” শব্দের অর্থ দ্রুত; “quick” তার কাছাকাছি অর্থের শব্দ।", explainEn:"“Rapid” means fast; “quick” is a close synonym." },
      { bn:"ব্যাকরণ অনুযায়ী কোন ইংরেজি বাক্যটি সঠিক?", en:"Choose the grammatically correct sentence.", choices:[["She have finished her work.","She have finished her work."],["She has finished her work.","She has finished her work."],["She is finish her work.","She is finish her work."],["She finishing her work.","She finishing her work."]], answer:1, explainBn:"“She”-এর সঙ্গে present perfect tense-এ “has finished” ব্যবহার হয়।", explainEn:"Present perfect uses “has” with “she”: “She has finished her work.”" },
      { bn:"“Ancient” শব্দের বিপরীত অর্থ কোনটি?", en:"What is the opposite of “ancient”?", choices:[["Historic","Historic"],["Modern","Modern"],["Old","Old"],["Early","Early"]], answer:1, explainBn:"“Ancient” অর্থ প্রাচীন; এর বিপরীত “modern”।", explainEn:"“Ancient” means very old; its opposite is “modern”." }
    ],
    science: [
      { bn:"উদ্ভিদ সালোকসংশ্লেষের জন্য কোন শক্তি ব্যবহার করে?", en:"Which source of energy do plants use for photosynthesis?", choices:[["চাঁদের আলো","Moonlight"],["সূর্যের আলো","Sunlight"],["শব্দ","Sound"],["বাতাস","Wind"]], answer:1, explainBn:"উদ্ভিদ সূর্যের আলোর শক্তি ব্যবহার করে খাদ্য তৈরি করে।", explainEn:"Plants use energy from sunlight to make food during photosynthesis." },
      { bn:"সমুদ্রপৃষ্ঠে বিশুদ্ধ জল প্রায় কত ডিগ্রি সেলসিয়াসে ফুটে?", en:"At sea level, at about what temperature does pure water boil?", choices:[["০°C","0°C"],["৫০°C","50°C"],["১০০°C","100°C"],["১৫০°C","150°C"]], answer:2, explainBn:"স্বাভাবিক বায়ুচাপে বিশুদ্ধ জল প্রায় ১০০°C তাপমাত্রায় ফোটে।", explainEn:"At standard atmospheric pressure, pure water boils at about 100°C." },
      { bn:"বল-এর SI একক কী?", en:"What is the SI unit of force?", choices:[["জুল","Joule"],["নিউটন","Newton"],["ওয়াট","Watt"],["পাস্কাল","Pascal"]], answer:1, explainBn:"বল-এর SI একক নিউটন (N)।", explainEn:"The SI unit of force is the newton (N)." },
      { bn:"মানবদেহে হৃদপিণ্ডের প্রধান কাজ কী?", en:"What is the main function of the human heart?", choices:[["খাদ্য হজম করা","Digest food"],["রক্ত পাম্প করা","Pump blood"],["হাড় তৈরি করা","Build bones"],["বাতাস ছেঁকে নেওয়া","Filter air"]], answer:1, explainBn:"হৃদপিণ্ড সারা শরীরে রক্ত পাম্প করে।", explainEn:"The heart pumps blood around the body." },
      { bn:"পৃথিবীর আবর্তনের ফলে কী ঘটে?", en:"What is mainly caused by the Earth's rotation?", choices:[["ঋতু পরিবর্তন","Seasons"],["দিন ও রাত","Day and night"],["জোয়ার-ভাটা","Tides"],["গ্রহণ","Eclipses"]], answer:1, explainBn:"নিজ অক্ষের উপর পৃথিবীর আবর্তনের ফলে দিন ও রাত হয়।", explainEn:"The Earth's rotation on its axis causes day and night." }
    ],
    general: [
      { bn:"পশ্চিমবঙ্গের রাজধানী কোনটি?", en:"What is the capital of West Bengal?", choices:[["দুর্গাপুর","Durgapur"],["শিলিগুড়ি","Siliguri"],["কলকাতা","Kolkata"],["হাওড়া","Howrah"]], answer:2, explainBn:"কলকাতা পশ্চিমবঙ্গের রাজধানী।", explainEn:"Kolkata is the capital of West Bengal." },
      { bn:"ভারতের সংবিধান কবে কার্যকর হয়?", en:"When did the Constitution of India come into effect?", choices:[["১৫ আগস্ট ১৯৪৭","15 August 1947"],["২৬ জানুয়ারি ১৯৫০","26 January 1950"],["২৬ নভেম্বর ১৯৪৯","26 November 1949"],["২ অক্টোবর ১৯৫০","2 October 1950"]], answer:1, explainBn:"ভারতের সংবিধান ২৬ জানুয়ারি ১৯৫০ তারিখে কার্যকর হয়।", explainEn:"The Constitution of India came into effect on 26 January 1950." },
      { bn:"ভারতের জাতীয় জলজ প্রাণী কোনটি?", en:"What is India's national aquatic animal?", choices:[["নীল তিমি","Blue whale"],["গঙ্গার ডলফিন","Ganges river dolphin"],["কচ্ছপ","Turtle"],["হাঙর","Shark"]], answer:1, explainBn:"গঙ্গার ডলফিন ভারতের জাতীয় জলজ প্রাণী।", explainEn:"The Ganges river dolphin is India's national aquatic animal." },
      { bn:"সৌরজগতের বৃহত্তম গ্রহ কোনটি?", en:"Which is the largest planet in our Solar System?", choices:[["পৃথিবী","Earth"],["শনি","Saturn"],["বৃহস্পতি","Jupiter"],["মঙ্গল","Mars"]], answer:2, explainBn:"বৃহস্পতি (Jupiter) সৌরজগতের বৃহত্তম গ্রহ।", explainEn:"Jupiter is the largest planet in the Solar System." },
      { bn:"ভারতের জাতীয় পাখি কোনটি?", en:"What is India's national bird?", choices:[["ময়ূর","Peacock"],["ঈগল","Eagle"],["টিয়া","Parrot"],["রাজহাঁস","Swan"]], answer:0, explainBn:"ভারতের জাতীয় পাখি ভারতীয় ময়ূর।", explainEn:"India's national bird is the Indian peacock." }
    ]
  };

  // Mixed Brain Challenge: one question from each subject area plus a second maths check.
  questionBank.mixed = [
    questionBank.mathematics[0],
    questionBank.english[1],
    questionBank.science[0],
    questionBank.general[0],
    questionBank.mathematics[2]
  ];

  const labels = {
    mathematics:{bn:"গণিতের চ্যালেঞ্জ",en:"Maths Challenge"},
    english:{bn:"ইংরেজি কুইজ",en:"English Quest"},
    science:{bn:"বিজ্ঞান অন্বেষণ",en:"Science Explorer"},
    general:{bn:"সাধারণ জ্ঞান",en:"Knowledge Trail"},
    mixed:{bn:"মিশ্র ব্রেন চ্যালেঞ্জ",en:"Mixed Brain Challenge"}
  };
  const ui = {
    bi:{start:"Start challenge",next:"Next question",check:"Choose an answer",correct:"Correct! Well done.",incorrect:"Not quite. Read the explanation and try the next one.",question:"Question",of:"of",score:"Score",finished:"Round complete!",again:"Play this subject again",another:"Choose another subject",excellent:"Excellent work! Keep challenging yourself.",good:"Good effort. Review the explanations and try again.",practice:"Every attempt is practice. Keep learning."},
    bn:{start:"চ্যালেঞ্জ শুরু করুন",next:"পরের প্রশ্ন",check:"একটি উত্তর বেছে নিন",correct:"সঠিক উত্তর! খুব ভালো।",incorrect:"উত্তরটি সঠিক নয়। ব্যাখ্যাটি পড়ে পরের প্রশ্নে এগিয়ে যান।",question:"প্রশ্ন",of:"মোট",score:"স্কোর",finished:"রাউন্ড সম্পূর্ণ!",again:"আবার খেলুন",another:"অন্য বিষয় বেছে নিন",excellent:"দারুণ! নতুন চ্যালেঞ্জও চেষ্টা করুন।",good:"ভালো চেষ্টা। ব্যাখ্যাগুলি দেখে আবার অনুশীলন করুন।",practice:"প্রতিটি চেষ্টা থেকেই শেখা যায়। অনুশীলন চালিয়ে যান।"},
    en:{start:"Start challenge",next:"Next question",check:"Choose an answer",correct:"Correct! Well done.",incorrect:"Not quite. Read the explanation and try the next one.",question:"Question",of:"of",score:"Score",finished:"Round complete!",again:"Play this subject again",another:"Choose another subject",excellent:"Excellent work! Keep challenging yourself.",good:"Good effort. Review the explanations and try again.",practice:"Every attempt is practice. Keep learning."}
  };

  const categories = document.getElementById("gameCategories");
  const panel = document.getElementById("quizPanel");
  const categoryLabel = document.getElementById("quizCategoryLabel");
  const quizTitle = document.getElementById("quizTitle");
  const questionBn = document.getElementById("questionBengali");
  const questionEn = document.getElementById("questionEnglish");
  const options = document.getElementById("quizOptions");
  const counter = document.getElementById("questionCounter");
  const scoreCounter = document.getElementById("scoreCounter");
  const progress = document.getElementById("quizProgress");
  const progressFill = document.getElementById("quizProgressFill");
  const feedback = document.getElementById("quizFeedback");
  const feedbackTitle = document.getElementById("feedbackTitle");
  const feedbackExplanation = document.getElementById("feedbackExplanation");
  const nextButton = document.getElementById("nextQuestionButton");
  const restartButton = document.getElementById("restartQuizButton");
  const result = document.getElementById("quizResult");
  const languageButtons = [...document.querySelectorAll("[data-quiz-language]")];

  if (!categories || !panel || !options || !nextButton) return;

  let language = "bi";
  let activeTopic = "";
  let questionIndex = 0;
  let score = 0;
  let answered = false;
  let selectedAnswer = null;
  let roundSaved = false;
  let savedAttemptId = "";

  const copy = () => ui[language] || ui.bi;

  function updateLanguageButtons() {
    languageButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.quizLanguage === language));
    });
  }

  function updateCounters() {
    const total = questionBank[activeTopic].length;
    const c = copy();
    const completed = questionIndex + (answered ? 1 : 0);
    counter.textContent = c.question + " " + Math.min(questionIndex + 1, total) + " " + c.of + " " + total;
    scoreCounter.textContent = c.score + ": " + score;
    progress.setAttribute("aria-valuenow", String(completed));
    progressFill.style.width = (completed / total * 100) + "%";
  }

  function paintAnsweredState() {
    const question = questionBank[activeTopic][questionIndex];
    const correct = selectedAnswer === question.answer;
    const buttons = [...options.querySelectorAll("button")];
    buttons.forEach((option, index) => {
      option.disabled = true;
      if (index === question.answer) option.classList.add("is-correct");
      else if (index === selectedAnswer) option.classList.add("is-wrong");
    });
    buttons[selectedAnswer]?.setAttribute("aria-pressed", "true");
    feedback.hidden = false;
    feedback.classList.toggle("is-incorrect", !correct);
    feedbackTitle.textContent = correct ? copy().correct : copy().incorrect;
    feedbackExplanation.textContent = language === "en"
      ? question.explainEn
      : language === "bn"
        ? question.explainBn
        : question.explainBn + " " + question.explainEn;
    nextButton.disabled = false;
    nextButton.textContent = questionIndex === questionBank[activeTopic].length - 1
      ? (language === "bn" ? "ফলাফল দেখুন" : language === "en" ? "See results" : "ফলাফল দেখুন · See results")
      : copy().next;
    updateCounters();
  }

  function selectAnswer(choiceIndex) {
    if (answered) return;
    answered = true;
    selectedAnswer = choiceIndex;
    const isCorrect = choiceIndex === questionBank[activeTopic][questionIndex].answer;
    if (isCorrect) score += 1;
    if (window.ECATSound) window.ECATSound.play(isCorrect ? "correct" : "wrong");
    paintAnsweredState();
  }

  function renderQuestion() {
    const question = questionBank[activeTopic][questionIndex];
    const c = copy();
    quizTitle.textContent = labels[activeTopic][language === "en" ? "en" : "bn"];
    categoryLabel.textContent = language === "en" ? "YOUR CHALLENGE" : language === "bn" ? "আপনার চ্যালেঞ্জ" : "আপনার চ্যালেঞ্জ · YOUR CHALLENGE";
    questionBn.textContent = question.bn;
    questionEn.textContent = question.en;
    questionBn.hidden = language === "en";
    questionEn.hidden = language === "bn";
    options.replaceChildren();
    question.choices.forEach((choice, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option";
      const indexBadge = document.createElement("span");
      indexBadge.className = "quiz-option-index";
      indexBadge.textContent = String.fromCharCode(65 + index);
      const text = document.createElement("span");
      text.textContent = language === "en" ? choice[1] : language === "bn" ? choice[0] : choice[0] === choice[1] ? choice[0] : choice[0] + " · " + choice[1];
      button.append(indexBadge, text);
      button.addEventListener("click", () => selectAnswer(index));
      options.append(button);
    });
    answered = false;
    selectedAnswer = null;
    feedback.hidden = true;
    feedback.classList.remove("is-incorrect");
    nextButton.disabled = true;
    nextButton.textContent = c.check;
    updateCounters();
  }


  function saveCompletedAttempt() {
    if (roundSaved) return;
    roundSaved = true;
    savedAttemptId = "ecat-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    const attempt = {
      id: savedAttemptId,
      topic: activeTopic,
      topicLabel: labels[activeTopic].en,
      score,
      total: questionBank[activeTopic].length,
      completedAt: new Date().toISOString(),
      studentName: "",
      studentClass: ""
    };
    try {
      const history = JSON.parse(localStorage.getItem("ecatQuizHistory") || "[]");
      const safeHistory = Array.isArray(history) ? history : [];
      safeHistory.unshift(attempt);
      localStorage.setItem("ecatQuizHistory", JSON.stringify(safeHistory.slice(0, 100)));
    } catch (error) {
      // Private browsing or storage restrictions must not block the quiz result.
    }
  }

  function shareCompletedAttempt() {
    const nameInput = document.getElementById("studentResultName");
    const classInput = document.getElementById("studentResultClass");
    const status = document.getElementById("quizShareStatus");
    const name = String(nameInput?.value || "").replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
    const studentClass = String(classInput?.value || "").replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, 30);
    if (name.length < 2) {
      if (status) status.textContent = "Please enter the student's name before sharing the result.";
      nameInput?.focus();
      return;
    }
    try {
      const history = JSON.parse(localStorage.getItem("ecatQuizHistory") || "[]");
      if (Array.isArray(history)) {
        const saved = history.find(item => item && item.id === savedAttemptId);
        if (saved) {
          saved.studentName = name;
          saved.studentClass = studentClass;
          localStorage.setItem("ecatQuizHistory", JSON.stringify(history.slice(0, 100)));
        }
      }
    } catch (error) {
      // Continue to WhatsApp even if local result history is unavailable.
    }
    const total = questionBank[activeTopic].length;
    const percent = Math.round((score / total) * 100);
    const message = [
      "ECAT PREP ARCADE · QUIZ RESULT",
      "Student: " + name,
      studentClass ? "Class: " + studentClass : "",
      "Challenge: " + labels[activeTopic].en,
      "Score: " + score + " / " + total + " (" + percent + "%)",
      "Date: " + new Date().toLocaleString("en-IN"),
      "Please record my quiz result."
    ].filter(Boolean).join("\n");
    const url = "https://wa.me/918101375578?text=" + encodeURIComponent(message);
    const opened = window.open(url, "_blank");
    if (opened) opened.opener = null;
    if (!opened && status) {
      status.textContent = "Your browser blocked the new tab. Use this link to open WhatsApp: ";
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Open WhatsApp with my result ↗";
      status.append(link);
    } else if (status) {
      status.textContent = "WhatsApp opened with your result. Please press Send to deliver it to ECAT.";
    }
  }

  function finishRound() {
    if (window.ECATSound) window.ECATSound.play("victory");
    saveCompletedAttempt();
    const total = questionBank[activeTopic].length;
    const t = copy();
    panel.querySelector("#questionCard").hidden = true;
    feedback.hidden = true;
    nextButton.hidden = true;
    restartButton.hidden = true;
    result.hidden = false;
    progress.setAttribute("aria-valuenow", String(total));
    progressFill.style.width = "100%";
    counter.textContent = t.finished;
    scoreCounter.textContent = t.score + ": " + score;
    document.getElementById("resultTitle").textContent = t.finished;
    document.getElementById("resultSummary").textContent = labels[activeTopic][language === "en" ? "en" : "bn"];
    document.getElementById("resultScore").textContent = score + " / " + total;
    document.getElementById("resultEncouragement").textContent =
      score === total ? t.excellent : score >= 3 ? t.good : t.practice;
    document.getElementById("playAgainButton").textContent = t.again;
    document.getElementById("chooseNewSubjectButton").textContent = t.another;
    result.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
  }

  function startGame(topic) {
    if (!questionBank[topic]) return;
    if (window.ECATSound) window.ECATSound.play("start");
    activeTopic = topic;
    questionIndex = 0;
    score = 0;
    roundSaved = false;
    savedAttemptId = "";
    panel.hidden = false;
    panel.querySelector("#questionCard").hidden = false;
    nextButton.hidden = false;
    restartButton.hidden = false;
    result.hidden = true;
    renderQuestion();
    panel.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  function restartGame() {
    if (activeTopic) startGame(activeTopic);
  }

  function showCategories() {
    panel.hidden = true;
    categories.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  categories.addEventListener("click", (event) => {
    const button = event.target.closest("[data-game-topic]");
    if (button) startGame(button.dataset.gameTopic);
  });

  languageButtons.forEach((button) => button.addEventListener("click", () => {
    const wasAnswered = answered;
    const savedAnswer = selectedAnswer;
    language = button.dataset.quizLanguage || "bi";
    updateLanguageButtons();
    if (activeTopic && !panel.hidden) {
      if (result.hidden) {
        renderQuestion();
        if (wasAnswered && savedAnswer !== null) {
          answered = true;
          selectedAnswer = savedAnswer;
          paintAnsweredState();
        }
      } else finishRound();
    }
  }));

  nextButton.addEventListener("click", () => {
    if (!answered) return;
    if (questionIndex >= questionBank[activeTopic].length - 1) {
      finishRound();
      return;
    }
    questionIndex += 1;
    renderQuestion();
  });
  restartButton.addEventListener("click", restartGame);
  document.getElementById("playAgainButton").addEventListener("click", restartGame);
  document.getElementById("shareResultButton")?.addEventListener("click", shareCompletedAttempt);
  document.getElementById("chooseNewSubjectButton").addEventListener("click", showCategories);
  document.getElementById("changeTopicButton").addEventListener("click", showCategories);

  const initialTopic = new URLSearchParams(window.location.search).get("topic");
  if (initialTopic && questionBank[initialTopic]) startGame(initialTopic);
  updateLanguageButtons();
})();
