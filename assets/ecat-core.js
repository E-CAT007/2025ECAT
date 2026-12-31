
(() => {
  'use strict';

  // ECAT's 13 saved route entries; distances and times are approximate as labelled on the page.
  const routes = [
    ['aM-Mart, Gobindapur','Blue','650 m','about 8 minutes on foot'],
    ['Mohistikari BSM High School','Blue','about 6.5 km','about 14 minutes'],
    ['Danrpur JKS High School','Green','1.1 km','about 4 minutes'],
    ['Babnan High School','Green','2.3 km','about 7 minutes'],
    ['DMBH Collegiate School','Orange','3.4–4.6 km','8–10 minutes'],
    ['Puinan High School','Orange','3.7–6.4 km','10–14 minutes'],
    ['Puinan Girls High School','Orange','5.3–7.9 km','13–17 minutes'],
    ['Senet Blooming Academy','Purple','4.8–7.5 km','9–13 minutes'],
    ['Boso Priyonath High School','Purple','about 6.8 km','12–15 minutes'],
    ['Maheshwarpur High School','Red','3.6 km','about 8 minutes'],
    ['Ati High School, Ganeshpur','Red','about 6.2 km','about 13 minutes'],
    ['Harit High School','Red','8.4 km','17–20 minutes'],
    ['Sarangpur High School','Red','about 9.5 km','about 18 minutes']
  ];
  const routeColours = {Blue:'#2563eb',Green:'#16a34a',Orange:'#ea7a1f',Purple:'#8b3fc4',Red:'#dc2626'};
  const byId = id => document.getElementById(id);
  const addLink = (parent, text, href, className='') => {
    const a=document.createElement('a'); a.textContent=text; a.href=href; a.target='_blank'; a.rel='noopener noreferrer';
    if(className)a.className=className; parent.append(a); return a;
  };

  // Route dropdown and complete collapsible route list.
  const schoolSelect=byId('sc'), routeResult=byId('r'), routeBody=byId('tb');
  if(schoolSelect && routeResult && routeBody){
    schoolSelect.replaceChildren(new Option('Choose a school or landmark…',''));
    ['Blue','Green','Orange','Purple','Red'].forEach(colour=>{
      const group=document.createElement('optgroup'); group.label=colour+' Route';
      routes.forEach((entry,index)=>{if(entry[1]===colour)group.append(new Option(entry[0],String(index)));});
      if(group.children.length)schoolSelect.append(group);
    });
    routeBody.replaceChildren();
    routes.forEach(([name,colour,distance,time])=>{
      const tr=routeBody.insertRow();
      [name,colour,distance,time].forEach(value=>tr.insertCell().textContent=value);
      tr.cells[1].style.color=routeColours[colour]; tr.cells[1].style.fontWeight='800';
    });
    function showRoute(){
      const value=schoolSelect.value;
      routeResult.replaceChildren();
      if(value===''){
        routeResult.textContent='Choose one of the 13 schools or landmarks above to see its saved approximate route information.';
        routeResult.style.setProperty('--c','#f4b82e');
        return;
      }
      const [name,colour,distance,time]=routes[Number(value)];
      routeResult.style.setProperty('--c',routeColours[colour]);
      const title=document.createElement('strong'); title.textContent=name; routeResult.append(title);
      const details=document.createElement('span'); details.textContent=`${distance} · ${time} · ${colour} route`; details.className='route-extra'; routeResult.append(details);
      const origin=encodeURIComponent(name+', Hooghly, West Bengal, India');
      const destination=encodeURIComponent('W59X+QQX, Danrpur Tematha More, Gobindapur, Hooghly, West Bengal 712305, India');
      addLink(routeResult,'Open Google Maps directions ↗',`https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`,'route-go');
    }
    schoolSelect.addEventListener('change',showRoute); showRoute();
  }

  // Desktop / mobile preview switch from the supplied HTML.
  const root=document.documentElement, viewButton=byId('vw'); let forcedView=null;
  function updateView(){
    const hash=location.hash.slice(1);
    if(hash==='mobile'||hash==='desktop')forcedView=hash;
    const mode=forcedView||(innerWidth>=900?'desktop':'mobile');
    root.dataset.view=mode;
    if(viewButton){viewButton.textContent=mode==='mobile'?'🖥 Desktop view':'📱 Mobile view';viewButton.setAttribute('aria-label',mode==='mobile'?'Switch to desktop layout preview':'Switch to mobile layout preview');}
  }
  if(viewButton){viewButton.addEventListener('click',()=>{forcedView=root.dataset.view==='mobile'?'desktop':'mobile';history.replaceState(null,'','#'+forcedView);updateView();});}
  addEventListener('hashchange',updateView); addEventListener('resize',updateView); updateView();

  // Shared site-wide audio controls are implemented in assets/ecat-sound.js.

    // The nine-slide Explore ECAT showcase auto-advances unless paused, hidden, focused or reduced-motion is enabled.
  const carousel=byId('ecatCarousel');
  if(carousel){
    document.querySelectorAll('[data-source]').forEach(img=>{
      const original=document.querySelector(img.dataset.source);
      if(original && original.src)img.src=original.src;
    });
    const images=[...carousel.querySelectorAll('img')];
    images.forEach(img=>img.addEventListener('error',()=>{
      if(img.dataset.failed)return; img.dataset.failed='1';
      const media=img.closest('.slide-media');
      if(media){
        img.hidden=true; media.classList.add('photo-unavailable');
        const note=document.createElement('div'); note.className='photo-unavailable-note';
        const p=document.createElement('p'); p.textContent=img.closest('.google-archive-slide')?'The original Google photo preview could not be loaded here. Open ECAT’s live Google Business photo gallery to see the original centre and visitor photographs.':'The original ECAT image could not be loaded. Open the original ECAT advertisement from the gallery.';
        note.append(p); addLink(note,'Open ECAT’s original Google photos ↗','https://www.google.com/maps/search/?api=1&query=ECAT%20Danrpur%20Hooghly&query_place_id=ChIJ09U2y-SL-DkRdmEpDDVVNIk'); addLink(note,'Open ECAT on Google Maps ↗','https://www.google.com/maps/search/?api=1&query=ECAT%20W59X%2BQQX%20Danrpur%20Gobindapur%20Hooghly&query_place_id=ChIJ09U2y-SL-DkRdmEpDDVVNIk');
        media.append(note);
      }
    }));
    const slides=[...carousel.querySelectorAll('.ad-slide')];
    const dotsRoot=byId('carouselDots'),count=byId('slideCount'),pauseButton=byId('slidePause'),progress=byId('slideProgress'),autoLabel=byId('showcaseAutoLabel');
    let current=0,interval=null,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,touchStartX=0;
    const delay=5000;
    if(dotsRoot){
      dotsRoot.replaceChildren();
      slides.forEach((_,index)=>{
        const dot=document.createElement('button'); dot.type='button'; dot.className='carousel-dot';
        dot.dataset.slideTo=String(index); dot.setAttribute('aria-label',`Show slide ${index+1}`);
        dot.addEventListener('click',()=>{showSlide(index);restart();}); dotsRoot.append(dot);
      });
    }
    const dots=dotsRoot?[...dotsRoot.querySelectorAll('.carousel-dot')]:[];
    function showSlide(index){
      if(!slides.length)return;
      current=(index+slides.length)%slides.length;
      slides.forEach((slide,i)=>{const active=i===current;slide.classList.toggle('active',active);slide.setAttribute('aria-hidden',String(!active));});
      dots.forEach((dot,i)=>{dot.setAttribute('aria-current',String(i===current));dot.setAttribute('aria-label',`Show slide ${i+1}${i===current?' (current)':''}`);});
      if(count)count.textContent=String(current+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
      if(progress){progress.style.animation='none';void progress.offsetWidth;progress.style.animation=paused?'none':`ecatProgress ${delay}ms linear forwards`;}
    }
    function stop(){if(interval){clearInterval(interval);interval=null;}if(progress)progress.style.animationPlayState='paused';}
    function start(){if(!paused&&!document.hidden&&!interval){interval=setInterval(()=>showSlide(current+1),delay);if(progress)progress.style.animationPlayState='running';}}
    function restart(){stop();start();}
    function updatePause(){
      carousel.classList.toggle('is-paused',paused);
      if(pauseButton){pauseButton.textContent=paused?'▶ Play':'Ⅱ Pause';pauseButton.setAttribute('aria-pressed',String(paused));}
      if(autoLabel){autoLabel.textContent=paused?'PAUSED · PRESS PLAY':'AUTO · 5 SEC';autoLabel.classList.toggle('is-paused',paused);}
      if(paused)stop();else{showSlide(current);start();}
    }
    byId('slidePrev')?.addEventListener('click',()=>{showSlide(current-1);restart();});
    byId('slideNext')?.addEventListener('click',()=>{showSlide(current+1);restart();});
    pauseButton?.addEventListener('click',()=>{paused=!paused;updatePause();});
    carousel.addEventListener('keydown',event=>{
      if(event.key==='ArrowRight'){event.preventDefault();showSlide(current+1);restart();}
      if(event.key==='ArrowLeft'){event.preventDefault();showSlide(current-1);restart();}
    });
    carousel.addEventListener('touchstart',event=>{touchStartX=event.changedTouches[0].clientX;},{passive:true});
    carousel.addEventListener('touchend',event=>{const delta=event.changedTouches[0].clientX-touchStartX;if(Math.abs(delta)>45){showSlide(current+(delta<0?1:-1));restart();}},{passive:true});
    // Do not suspend auto-advance on hover; the explicit Pause control is available below the carousel.
    carousel.addEventListener('focusin',stop);carousel.addEventListener('focusout',()=>{if(!paused)start();});
    document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
    showSlide(0);updatePause();
  }

  // The server-backed admission enquiry is handled by assets/contact-form.js.

  // Share / copy: use the existing LIVE GitHub Pages address, not the unenabled short repository.
  const officialUrl='https://e-cat007.github.io/2025ECAT/';
  const copyButton=byId('copyLink'),shareStatus=byId('shareStatus');
  async function copyWebsite(){
    try{
      if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(officialUrl);
      else{const box=document.createElement('textarea');box.value=officialUrl;box.style.position='fixed';box.style.opacity='0';document.body.append(box);box.select();const ok=document.execCommand('copy');box.remove();if(!ok)throw new Error('Copy unavailable');}
      if(shareStatus)shareStatus.textContent='ECAT website link copied. Share it with parents and students.';
      if(copyButton){copyButton.textContent='Copied ✓';setTimeout(()=>copyButton.textContent='Copy link',2200);}
    }catch(error){if(shareStatus)shareStatus.textContent='Copy did not work in this browser. Select the website link above and copy it.';}
  }
  copyButton?.addEventListener('click',copyWebsite);
  byId('nativeShare')?.addEventListener('click',async()=>{
    const data={title:'ECAT · Learning & Admissions Hub',text:'One Destination. Every Academic Dream. Play Group to Class XII · Bengali & English Medium · Danrpur and Puinan, Hooghly.',url:officialUrl};
    if(navigator.share){try{await navigator.share(data);}catch(error){if(error.name!=='AbortError')copyWebsite();}}
    else copyWebsite();
  });

  // Website language selector (the original Bengali + English display is the default).
  const languageSelect=byId('siteLanguage');
  const translations={
    bn:{navClasses:'ক্লাস',navHighlights:'ECAT পরিচিতি',navMethod:'পড়ানোর পদ্ধতি',navRoute:'স্কুলের রুট',navCentres:'শিক্ষাকেন্দ্র',navGuidance:'পরামর্শ',navAdmission:'ভর্তি',navConnect:'যোগাযোগ',languageLabel:'ভাষা',showcaseKicker:'ECAT · অফিসিয়াল পরিচিতি',showcaseTitle:'ECAT-কে জানুন',showcaseIntro:'ভর্তি, Programme, পড়ানোর পদ্ধতি, Google Profile এবং ECAT-এর পুরনো Gallery—সব এক জায়গায়।',classesTitle:'আপনার সন্তানের জন্য সঠিক ক্লাস বেছে নিন',methodTitle:'আমার পড়ানোর পদ্ধতি',routeTitle:'আপনার স্কুল কত দূরে?',routeIntro:'ECAT Danrpur Main Centre পর্যন্ত আনুমানিক দূরত্ব ও সময় দেখতে স্কুল বা Landmark বেছে নিন।',routeLabel:'স্কুল বা Landmark বেছে নিন',routeDirections:'ECAT-এর Directions দেখুন',connectTitle:'ECAT-এর সঙ্গে যুক্ত থাকুন',connectIntro:'Google Profile, Photos, Reviews, Social Media অথবা সরাসরি যোগাযোগ করুন।',enquiryTitle:'ভর্তির বিষয়ে জানতে চান?',studentName:'শিক্ষার্থীর নাম',classCourse:'ক্লাস বা Course',yourQuestion:'আপনার প্রশ্ন',parentEmailLabel:'অভিভাবকের Email',sendSecure:'নিরাপদভাবে পাঠান',sendWhatsApp:'WhatsApp-এ পাঠান',sendEmail:'Email পাঠান',routesAtGlance:'সব ১৩টি স্কুলের Route এক নজরে',centresTitle:'Danrpur-এ আসুন অথবা Online Classes সম্পর্কে জানুন।',centresIntro:'Danrpur হলো ECAT-এর Main Centre এবং সেটিই অগ্রাধিকারপ্রাপ্ত। Danrpur-এ আসুন অথবা Online Classes-এ যোগ দিন। Babnan More-এর Point বর্তমানে শুধুমাত্র জরুরি ক্ষেত্রে ব্যবহার করা হয় এবং সেখানে শিক্ষার্থী নেওয়ার সুযোগ খুবই সীমিত।',mentorTitle:'অভিজ্ঞতার ভিত্তিতে সঠিক পরামর্শ',mentorIntro:'ECAT-এর Senior Guide & Mentor-এর কাছ থেকে Educational Counselling ও Guidance।',shareTitle:'ECAT-এর অফিসিয়াল Link শেয়ার করুন।',shareIntro:'অভিভাবক, শিক্ষার্থী ও পরিচিতদের সঙ্গে ECAT-এর আসল Website Link শেয়ার করুন।'},
    en:{navClasses:'Classes',navHighlights:'Highlights',navMethod:'Method',navRoute:'Route',navCentres:'Centres',navGuidance:'Guidance',navAdmission:'Admission',navConnect:'Connect',languageLabel:'Language',showcaseKicker:'ECAT · OFFICIAL HIGHLIGHTS',showcaseTitle:'Explore ECAT',showcaseIntro:'Admissions, programmes, teaching approach, Google profile and ECAT’s earlier photo gallery in one place.',classesTitle:'Find the right learning stage',methodTitle:'Our teaching approach',routeTitle:'How far is your school?',routeIntro:'Choose a school or landmark to see saved approximate distance and travel time to ECAT’s Danrpur Main Centre.',routeLabel:'Choose a school or landmark',routeDirections:'Get directions to ECAT',connectTitle:'Stay connected with ECAT',connectIntro:'Visit the Google profile, see photos and reviews, follow social updates or contact the team.',enquiryTitle:'Ask about admission',studentName:'Student’s name',classCourse:'Class or course',yourQuestion:'Your question',parentEmailLabel:'Parent / guardian email',sendSecure:'Send securely',sendWhatsApp:'Send on WhatsApp',sendEmail:'Send by email',routesAtGlance:'All 13 school routes at a glance',centresTitle:'Start at Danrpur or ask us about online classes.',centresIntro:'Danrpur is ECAT’s main centre and the recommended option. Please visit Danrpur or ask about online classes. The Babnan More point is currently used only for urgent cases and has very limited capacity.',mentorTitle:'Guidance shaped by experience.',mentorIntro:'Educational counselling and direction from ECAT’s senior guide and mentor.',shareTitle:'Share the official ECAT link.',shareIntro:'Share the live ECAT website with parents, students and your community.'},
    hi:{navClasses:'कक्षाएँ',navHighlights:'ECAT परिचय',navMethod:'पढ़ाने का तरीका',navRoute:'स्कूल का रास्ता',navCentres:'केंद्र',navGuidance:'मार्गदर्शन',navAdmission:'प्रवेश',navConnect:'संपर्क',languageLabel:'भाषा',showcaseKicker:'ECAT · आधिकारिक परिचय',showcaseTitle:'ECAT को जानें',showcaseIntro:'प्रवेश, कार्यक्रम, पढ़ाने का तरीका, Google Profile और ECAT की पुरानी Gallery—एक ही जगह।',classesTitle:'अपनी कक्षा चुनें',methodTitle:'हमारा पढ़ाने का तरीका',routeTitle:'आपका स्कूल कितनी दूर है?',routeIntro:'ECAT Danrpur Main Centre तक अनुमानित दूरी और समय देखने के लिए स्कूल या Landmark चुनें।',routeLabel:'स्कूल या Landmark चुनें',routeDirections:'ECAT तक रास्ता देखें',connectTitle:'ECAT से जुड़े रहें',connectIntro:'Google Profile, Photos, Reviews, Social Media देखें या सीधे संपर्क करें।',enquiryTitle:'प्रवेश के बारे में पूछें',studentName:'विद्यार्थी का नाम',classCourse:'कक्षा या Course',yourQuestion:'आपका प्रश्न',parentEmailLabel:'अभिभावक का Email',sendSecure:'सुरक्षित रूप से भेजें',sendWhatsApp:'WhatsApp पर भेजें',sendEmail:'Email भेजें',routesAtGlance:'सभी 13 स्कूलों के Route एक साथ',centresTitle:'Danrpur Main Centre आएँ या Online Classes के बारे में पूछें।',centresIntro:'Danrpur ECAT का मुख्य केंद्र और प्राथमिक विकल्प है। कृपया Danrpur आएँ या Online Classes के बारे में पूछें। Babnan More का Point फिलहाल केवल जरूरी मामलों में इस्तेमाल होता है और वहाँ विद्यार्थियों की जगह बहुत सीमित है।',mentorTitle:'अनुभव पर आधारित मार्गदर्शन',mentorIntro:'ECAT के Senior Guide & Mentor से Educational Counselling और Guidance।',shareTitle:'ECAT की आधिकारिक Website साझा करें।',shareIntro:'ECAT की Website का लिंक अभिभावकों, विद्यार्थियों और अपने समुदाय के साथ साझा करें.'}
  };

  Object.assign(translations.bn,{
    heroTitle:'ECAT Coaching Centre – Danrpur near Puinan, Hooghly',heroSubtitle:'CBSE · ICSE/CISCE · WBBSE · WBCHSE',methodIntro:'শুধু ভালো রেজাল্ট নয়, বিষয়ের প্রতি আগ্রহ, আত্মবিশ্বাস এবং ভালোবাসা তৈরি করাই লক্ষ্য।',trust1Title:'Play Group – XII',trust1Text:'প্রতিটি স্তরে পড়াশোনার সহায়তা',trust2Title:'৪টি Board',trust2Text:'WBBSE · WBCHSE · CBSE · CISCE',trust3Title:'দুটি Medium',trust3Text:'বাংলা মাধ্যম · English Medium',trust4Title:'Counselling-এর পর ফি',trust4Text:'Free Demo Class available',centresKicker:'DANRPUR MAIN CENTRE · ONLINE CLASSES · সীমিত PUINAN SUPPORT',mainPointLabel:'মূল শিক্ষাকেন্দ্র',specialPointLabel:'জরুরি প্রয়োজন ছাড়া নয় · আসন খুব সীমিত',pointDirections:'রাস্তা দেখুন ↗',pointGoogle:'Google Photos ও Reviews ↗',puinanDesc:'Tarakeswar–Chinsurah রুটের ১৭ ও ১৮ নম্বর রুটের junction-এর কাছে Babnan More-এর Main Road-এ এই Point। বর্তমানে এটি শুধুমাত্র জরুরি ক্ষেত্রে ব্যবহার করা হয়; এটি নিয়মিত Coaching Centre নয়।',puinanLimit:'শিক্ষার্থী নেওয়ার সুযোগ খুবই সীমিত। Babnan More আসার আগে ECAT-এ যোগাযোগ করুন। শিক্ষার্থীদের Danrpur Main Centre-এ আসা অথবা Online Classes-এ যোগ দেওয়ার পরামর্শ দেওয়া হচ্ছে।',findBabnan:'Babnan More খুঁজুন ↗',askPuinan:'জরুরি ক্ষেত্রে সুযোগ আছে কি না জানুন ↗',mentorKicker:'অভিজ্ঞ Mentor ও Guidance',mentorRole:'ECAT · Senior Guide & Mentor',mentorCredentials:'Doctor · Lawyer · Senior Academic Guide',mentorExperience:'৪২+ বছরের Teaching Experience',mentorDetails:'চার দশকেরও বেশি পড়ানোর অভিজ্ঞতার ভিত্তিতে Educational Counselling, Student Direction ও Mentorship।',mentorWhatsApp:'Counselling · WhatsApp ↗',callLabel:'ফোনে যোগাযোগ',contactChoiceLabel:'WhatsApp যোগাযোগ বেছে নিন',learningPointLabel:'পছন্দের শিক্ষাকেন্দ্র',formNote:'আপনার enquiry নিরাপদভাবে ECAT-এ পাঠানো হবে। Submit করার আগে Privacy Policy পড়ুন।',copyLink:'Link Copy করুন',footerTitle:'ECAT · Learning & Admissions Hub',routePlaceholder:'School বা Landmark বেছে নিন…',routeEmpty:'স্কুল বেছে নিলে আনুমানিক দূরত্ব ও সময় এখানে দেখানো হবে।',
    arcadeHeroLink:"শিক্ষামূলক গেম দেখুন ↗",
    arcadeKicker:"ECAT LEARNING ARCADE · খেলি ও শিখি",
    arcadeTitle:"খেলার ছলে নতুন কিছু শিখুন",
    arcadeIntro:"অনুশীলন, নতুন ধারণা ও আত্মবিশ্বাস গড়ে তোলার চারটি পথ। নিজের পছন্দের Game বেছে নিন এবং নিজের গতিতে শিখুন।",
    arcadeWorlds:"টি learning zone",
    arcadeSubhaBadge:"বিশেষ আকর্ষণ · Class I–XII",
    arcadeSubhaTitle:"ECAT Subha Games Library",
    arcadeSubhaText:"স্কুলের বিভিন্ন বিষয়ের matching, sorting, ordering এবং class-wise challenge খেলুন।",
    arcadeSubhaAction:"সম্পূর্ণ Game Library খুলুন",
    arcadeAtomBadge:"১০টি Interactive Activity",
    arcadeAtomTitle:"Atom Lab ও Voice Cards",
    arcadeAtomText:"Atom Lab, voice flashcards, daily missions ও quiz অন্বেষণ করুন।",
    arcadeAtomAction:"Activity দেখুন",
    arcadePrepBadge:"৪টি দ্রুত Revision Game",
    arcadePrepTitle:"ECAT Prep Arcade",
    arcadePrepText:"Physics, Maths, Chemistry, Computer Science ও English-এর ছোট challenge।",
    arcadePrepAction:"Revision শুরু করুন",
    arcadeQuizBadge:"বাংলা · English · দুই ভাষায়",
    arcadeQuizTitle:"Five-question Quiz Arena",
    arcadeQuizText:"বিষয় বেছে নিন, সঙ্গে সঙ্গে feedback পান এবং ব্যাখ্যা থেকে শিখুন।",
    arcadeQuizAction:"একটি ছোট Quiz খেলুন",
    arcadeQuickTitle:"দ্রুত পাঁচ প্রশ্নের Quiz খেলবেন?",
    arcadeQuickText:"একটি বিষয় বেছে নিয়ে সরাসরি ছোট Quiz শুরু করুন।",
    arcadeFooter:"আরও কিছু অন্বেষণ করতে চান? চারটি Game experience এক জায়গায় রয়েছে।",
    arcadeHubAction:"সব ECAT Games একসঙ্গে দেখুন"
  });
  Object.assign(translations.en,{
    heroTitle:'ECAT Coaching Centre – Danrpur near Puinan, Hooghly',heroSubtitle:'CBSE · ICSE/CISCE · WBBSE · WBCHSE',methodIntro:'Our goal is not only good results, but also curiosity, confidence and a love of learning.',trust1Title:'Play Group – Class XII',trust1Text:'Academic support across school stages',trust2Title:'4 board options',trust2Text:'WBBSE · WBCHSE · CBSE · CISCE',trust3Title:'2 mediums',trust3Text:'Bengali medium · English medium',trust4Title:'Fees after counselling',trust4Text:'Free demo classes available',centresKicker:'DANRPUR MAIN CENTRE · ONLINE CLASSES · LIMITED PUINAN SUPPORT',mainPointLabel:'MAIN LEARNING CENTRE',specialPointLabel:'URGENT CASES ONLY · VERY LIMITED CAPACITY',pointDirections:'Get directions ↗',pointGoogle:'Google photos & reviews ↗',puinanDesc:'On the main road at Babnan More, near the junction of Routes 17 and 18 on the Tarakeswar–Chinsurah route. This point is currently used only for urgent cases; it is not a regular coaching centre.',puinanLimit:'Very limited student capacity. Please contact ECAT before travelling. We encourage students to attend at Danrpur Main Centre or join online classes.',findBabnan:'Find Babnan More ↗',askPuinan:'Check urgent-case availability ↗',mentorKicker:'SENIOR GUIDANCE & MENTORSHIP',mentorRole:'ECAT · SENIOR GUIDE & MENTOR',mentorCredentials:'Doctor · Lawyer · Senior Academic Guide',mentorExperience:'42+ YEARS OF TEACHING EXPERIENCE',mentorDetails:'Educational counselling, student direction and mentorship backed by more than four decades of teaching experience.',mentorWhatsApp:'Counselling · WhatsApp ↗',callLabel:'Phone calls',contactChoiceLabel:'Choose the WhatsApp contact',learningPointLabel:'Preferred learning point',formNote:'Your enquiry will be securely sent to ECAT. Please read the Privacy Policy before submitting.',copyLink:'Copy link',footerTitle:'ECAT · Learning & Admissions Hub',routePlaceholder:'Choose a school or landmark…',routeEmpty:'Choose a school to see its approximate distance and travel time here.',
    arcadeHeroLink:"Explore learning games ↗",
    arcadeKicker:"ECAT LEARNING ARCADE · PLAY & PRACTISE",
    arcadeTitle:"Pick a game. Discover something new.",
    arcadeIntro:"Four ways to explore, practise and build confidence. Choose a learning world, play at your own pace and come back for another challenge.",
    arcadeWorlds:"ways to explore",
    arcadeSubhaBadge:"FEATURED · CLASSES I–XII",
    arcadeSubhaTitle:"ECAT Subha Games Library",
    arcadeSubhaText:"Explore class-wise matching, sorting, ordering and subject challenges across school topics.",
    arcadeSubhaAction:"Enter the game library",
    arcadeAtomBadge:"10 INTERACTIVE ACTIVITIES",
    arcadeAtomTitle:"Atom Lab & Voice Cards",
    arcadeAtomText:"Explore the Atom Lab, voice flashcards, daily missions and quizzes.",
    arcadeAtomAction:"Explore the activities",
    arcadePrepBadge:"4 QUICK REVISION GAMES",
    arcadePrepTitle:"ECAT Prep Arcade",
    arcadePrepText:"Short challenges for Physics, Maths, Chemistry, Computer Science and English.",
    arcadePrepAction:"Start a quick revision",
    arcadeQuizBadge:"BENGALI · ENGLISH · BILINGUAL",
    arcadeQuizTitle:"Five-question Quiz Arena",
    arcadeQuizText:"Choose a subject, get instant feedback and learn from short explanations.",
    arcadeQuizAction:"Play a quick round",
    arcadeQuickTitle:"Want a quick five-question round?",
    arcadeQuickText:"Choose a subject and jump straight into a short quiz.",
    arcadeFooter:"Ready to explore more? All four experiences are gathered in one place.",
    arcadeHubAction:"Explore all ECAT games"
  });
  Object.assign(translations.hi,{
    heroTitle:'ECAT Coaching Centre – Danrpur near Puinan, Hooghly',heroSubtitle:'CBSE · ICSE/CISCE · WBBSE · WBCHSE',methodIntro:'लक्ष्य केवल अच्छे परिणाम नहीं, बल्कि विषय के प्रति रुचि, आत्मविश्वास और सीखने का आनंद भी है।',trust1Title:'Play Group – Class XII',trust1Text:'हर स्कूल स्तर पर पढ़ाई में सहायता',trust2Title:'4 Board विकल्प',trust2Text:'WBBSE · WBCHSE · CBSE · CISCE',trust3Title:'2 माध्यम',trust3Text:'बंगाली माध्यम · English Medium',trust4Title:'परामर्श के बाद फीस',trust4Text:'Free Demo Class उपलब्ध',centresKicker:'DANRPUR MAIN CENTRE · ONLINE CLASSES · सीमित PUINAN सहायता',mainPointLabel:'मुख्य शिक्षण केंद्र',specialPointLabel:'केवल जरूरी मामलों में · बहुत सीमित सीटें',pointDirections:'रास्ता देखें ↗',pointGoogle:'Google Photos और Reviews ↗',puinanDesc:'Tarakeswar–Chinsurah मार्ग पर Routes 17 और 18 के junction के पास Babnan More की Main Road पर यह Point है। फिलहाल इसका उपयोग केवल जरूरी मामलों में होता है; यह नियमित Coaching Centre नहीं है।',puinanLimit:'विद्यार्थियों के लिए जगह बहुत सीमित है। Babnan More आने से पहले ECAT से संपर्क करें। विद्यार्थियों को Danrpur Main Centre आने या Online Classes में शामिल होने की सलाह दी जाती है।',findBabnan:'Babnan More खोजें ↗',askPuinan:'जरूरी मामले में उपलब्धता पूछें ↗',mentorKicker:'वरिष्ठ मार्गदर्शन और मेंटरशिप',mentorRole:'ECAT · Senior Guide & Mentor',mentorCredentials:'Doctor · Lawyer · Senior Academic Guide',mentorExperience:'42+ वर्षों का Teaching Experience',mentorDetails:'चार दशकों से अधिक शिक्षण अनुभव के आधार पर Educational Counselling, Student Direction और Mentorship।',mentorWhatsApp:'Counselling · WhatsApp ↗',callLabel:'फोन कॉल',contactChoiceLabel:'WhatsApp संपर्क चुनें',learningPointLabel:'पसंदीदा शिक्षण केंद्र',formNote:'आपकी enquiry सुरक्षित रूप से ECAT को भेजी जाएगी। Submit करने से पहले Privacy Policy पढ़ें।',copyLink:'Link Copy करें',footerTitle:'ECAT · Learning & Admissions Hub',routePlaceholder:'अपना School या Landmark चुनें…',routeEmpty:'स्कूल चुनने पर अनुमानित दूरी और समय यहाँ दिखेगा।',
    arcadeHeroLink:"शैक्षिक गेम देखें ↗",
    arcadeKicker:"ECAT LEARNING ARCADE · खेलें और सीखें",
    arcadeTitle:"एक गेम चुनें, कुछ नया सीखें",
    arcadeIntro:"अभ्यास, नई जानकारी और आत्मविश्वास बढ़ाने के चार तरीके। अपनी पसंद का Learning Zone चुनें और अपनी गति से खेलें।",
    arcadeWorlds:"तरीके",
    arcadeSubhaBadge:"विशेष · कक्षा I–XII",
    arcadeSubhaTitle:"ECAT Subha Games Library",
    arcadeSubhaText:"स्कूल के विषयों पर class-wise matching, sorting, ordering और subject challenges खेलें।",
    arcadeSubhaAction:"Game Library खोलें",
    arcadeAtomBadge:"10 INTERACTIVE ACTIVITIES",
    arcadeAtomTitle:"Atom Lab और Voice Cards",
    arcadeAtomText:"Atom Lab, voice flashcards, daily missions और quizzes देखें।",
    arcadeAtomAction:"Activities देखें",
    arcadePrepBadge:"4 QUICK REVISION GAMES",
    arcadePrepTitle:"ECAT Prep Arcade",
    arcadePrepText:"Physics, Maths, Chemistry, Computer Science और English के छोटे challenges।",
    arcadePrepAction:"Revision शुरू करें",
    arcadeQuizBadge:"বাংলা · English · Bilingual",
    arcadeQuizTitle:"Five-question Quiz Arena",
    arcadeQuizText:"विषय चुनें, तुरंत feedback पाएँ और छोटे explanations से सीखें।",
    arcadeQuizAction:"छोटा Quiz खेलें",
    arcadeQuickTitle:"पाँच सवालों का छोटा Quiz खेलना है?",
    arcadeQuickText:"विषय चुनें और सीधे एक छोटे Quiz में जाएँ।",
    arcadeFooter:"और सीखना चाहते हैं? चारों Game अनुभव एक ही जगह मिलेंगे।",
    arcadeHubAction:"सभी ECAT Games देखें"
  });

  Object.assign(translations.bn,{
    heroTitle:'ECAT Coaching Centre – Danrpur near Puinan, Hooghly',heroSubtitle:'CBSE · ICSE/CISCE · WBBSE · WBCHSE',
    heroSupport:'শুধু পড়াবেন না—আপনার সন্তানকে বুঝে, যত্ন নিয়ে পড়াবেন।',
    heroSummary:'বাংলা ও English মাধ্যম · WBBSE, WBCHSE, CBSE ও CISCE · ফি counselling-এর পর আলোচনা করা হয় · Free demo classes · Small batches',
    navGames:'Games',
    classesTitle:'আপনার সন্তানের জন্য উপযুক্ত ক্লাস ও শিক্ষার ধাপ বেছে নিন',
    batchKicker:'নতুন ব্যাচ · দানরপুর',
    batchTitle:'বাংলা মাধ্যম · সকালের ক্লাস',
    batchCopy:'দানরপুর কেন্দ্রে বাংলা মাধ্যমের সকালের ক্লাস শুরু ২ জানুয়ারি ২০২৭ থেকে। সময়সূচি ও আসনের তথ্য জানতে যোগাযোগ করুন।',
    batchCta:'সময়সূচি ও বিস্তারিত জানতে WhatsApp করুন ↗',
    gamesKicker:'ECAT PREP ARCADE · সহজ revision games',
    gamesTitle:'ECAT Prep Arcade',
    gamesIntro:'গণিত, ইংরেজি, বিজ্ঞান ও সাধারণ জ্ঞানের ছোট revision round খেলুন। একটি বিষয় বেছে নিন অথবা Mixed Challenge চেষ্টা করুন; প্রতিটি উত্তরের পরই feedback ও ব্যাখ্যা পাবেন।',
    gamesRound:'প্রতি রাউন্ডে ৫টি প্রশ্ন',gamesModes:'বাংলা · English · দুই ভাষায়',gamesFeedback:'তাৎক্ষণিক feedback ও ব্যাখ্যা',gamesStart:'চ্যালেঞ্জ শুরু করুন ↗',gamesMixed:'মিশ্র ব্রেন চ্যালেঞ্জ',gamesMixedCopy:'এক রাউন্ডে সব বিষয়ের অনুশীলন',
    gamesMaths:'গণিতের চ্যালেঞ্জ',gamesMathsCopy:'সংখ্যা, ভগ্নাংশ ও সমস্যা সমাধান',
    gamesEnglish:'English Quest',gamesEnglishCopy:'শব্দভাণ্ডার ও Grammar অনুশীলন',
    gamesScience:'বিজ্ঞান অন্বেষণ',gamesScienceCopy:'দৈনন্দিন বিজ্ঞানের ধারণা জানুন',
    gamesGeneral:'সাধারণ জ্ঞানের অভিযান',gamesGeneralCopy:'সাধারণ জ্ঞান ও চারপাশের পৃথিবী',
    gamesAll:'Prep Arcade-এর সব Games দেখুন ↗',
    gamesPrivacy:'কোনও account দরকার নেই। সম্পন্ন Quiz-এর ফল এই device-এ সংরক্ষিত থাকে; ECAT-এ পাঠানো ঐচ্ছিক।',
    methodTitle:'আমাদের শিক্ষাদান পদ্ধতি',
    methodIntro:'আমাদের লক্ষ্য শুধু ভালো ফল নয়; প্রতিটি বিষয়ে আগ্রহ, আত্মবিশ্বাস ও শেখার আনন্দ গড়ে তোলা।',
    routeTitle:'ECAT-এ পৌঁছনোর রাস্তা খুঁজুন',
    routeIntro:'Danrpur Main Centre পর্যন্ত আনুমানিক দূরত্ব ও সময় জানতে স্কুল বা পরিচিত স্থান বেছে নিন।',
    contactDirectoryTitle:'প্রয়োজন অনুযায়ী যোগাযোগ করুন',
    contactDirectoryIntro:'সাধারণ তথ্য, ক্লাস, ব্যাচ বা শিক্ষামূলক পরামর্শের জন্য সঠিক নম্বরে যোগাযোগ করুন।',centresIntro:'Danrpur হলো ECAT-এর Main Centre এবং সেটিই অগ্রাধিকারপ্রাপ্ত। Danrpur-এ আসুন অথবা Online Classes-এ যোগ দিন। Babnan More-এর Point বর্তমানে শুধুমাত্র জরুরি ক্ষেত্রে ব্যবহার করা হয় এবং সেখানে শিক্ষার্থী নেওয়ার সুযোগ খুবই সীমিত।',mitraNote:'Mitra-কে ECAT-এর ক্লাস, ভর্তি, ব্যাচ, শিক্ষাকেন্দ্র, ফি ও যোগাযোগের তথ্য জিজ্ঞাসা করুন। ব্যক্তিগত শিক্ষামূলক পরামর্শের জন্য Coaching বা Counselling টিমের সঙ্গে সরাসরি যোগাযোগ করুন। নিজের ব্যক্তিগত তথ্য দেবেন না।'
  });
  Object.assign(translations.en,{
    heroTitle:'ECAT Coaching Centre – Danrpur near Puinan, Hooghly',heroSubtitle:'CBSE · ICSE/CISCE · WBBSE · WBCHSE',
    heroSupport:'More than teaching: helping your child learn with understanding and care.',
    heroSummary:'Bengali & English medium · WBBSE, WBCHSE, CBSE & CISCE · Fees are discussed after counselling · Free demo classes · Small batches',
    navGames:'Games',
    classesTitle:'Explore classes and learning pathways',
    batchKicker:'NEW BATCH · DANRPUR',
    batchTitle:'Bengali-medium morning classes',
    batchCopy:'Morning classes for Bengali-medium students at the Danrpur Main Centre begin on 2 January 2027. Contact us for the daily schedule and seat availability.',
    batchCta:'Ask for timings & details on WhatsApp ↗',
    gamesKicker:'ECAT PREP ARCADE · EASY REVISION GAMES',
    gamesTitle:'ECAT Prep Arcade',
    gamesIntro:'Quick, friendly revision rounds in Mathematics, English, Science and General Knowledge. Choose a subject or try a mixed challenge, with instant feedback after every answer.',
    gamesRound:'Questions in every round',gamesModes:'Bengali · English · Bilingual',gamesFeedback:'Instant feedback and explanations',gamesStart:'Start challenge ↗',gamesMixed:'Mixed brain challenge',gamesMixedCopy:'A little of every subject in one round',
    gamesMaths:'Maths challenge',gamesMathsCopy:'Numbers, fractions and problem-solving',
    gamesEnglish:'English quest',gamesEnglishCopy:'Vocabulary and grammar practice',
    gamesScience:'Science explorer',gamesScienceCopy:'Explore everyday science',
    gamesGeneral:'Knowledge trail',gamesGeneralCopy:'General knowledge and the world around us',
    gamesAll:'Explore the Prep Arcade ↗',
    gamesPrivacy:'No account is needed. Completed quiz results are saved on this device; sending a result to ECAT is optional.',
    methodTitle:'How we teach',
    methodIntro:'Our aim is not only strong results, but also curiosity, confidence and the enjoyment of learning.',
    routeTitle:'Find your way to ECAT',
    routeIntro:'Choose a school or landmark to see the approximate distance and travel time to our Danrpur Main Centre.',
    contactDirectoryTitle:'Choose the right contact',
    contactDirectoryIntro:'For general information, classes, batches or educational guidance, use the relevant contact number.',centresIntro:'Danrpur is ECAT’s main centre and the recommended option. Please visit Danrpur or ask about online classes. The Babnan More point is currently used only for urgent cases and has very limited capacity.',mitraNote:'Ask Mitra about ECAT classes, admission, batches, learning centres, fees and contacts. For personal academic guidance, contact the Coaching or Counselling team directly. Do not share private information.'
  });
  Object.assign(translations.hi,{
    heroTitle:'ECAT Coaching Centre – Danrpur near Puinan, Hooghly',heroSubtitle:'CBSE · ICSE/CISCE · WBBSE · WBCHSE',
    heroSupport:'सिर्फ पढ़ाना नहीं—आपके बच्चे को समझ और देखभाल के साथ सीखने में मदद करना।',
    heroSummary:'बंगाली और अंग्रेज़ी माध्यम · WBBSE, WBCHSE, CBSE और CISCE · फीस पर चर्चा परामर्श के बाद · निःशुल्क डेमो कक्षाएँ · छोटे बैच',
    navGames:'गेम',
    classesTitle:'अपनी कक्षा और सीखने का सही स्तर चुनें',
    batchKicker:'नई बैच · DANRPUR',
    batchTitle:'बंगाली माध्यम · सुबह की कक्षाएँ',
    batchCopy:'Danrpur Main Centre में बंगाली माध्यम की सुबह की कक्षाएँ 2 जनवरी 2027 से शुरू होंगी। समय-सारणी और सीटों की जानकारी के लिए संपर्क करें।',
    batchCta:'समय और जानकारी के लिए WhatsApp करें ↗',
    gamesKicker:'ECAT PREP ARCADE · आसान revision games',
    gamesTitle:'ECAT Prep Arcade',
    gamesIntro:'गणित, English, विज्ञान और सामान्य ज्ञान के छोटे revision rounds खेलें। कोई विषय चुनें या Mixed Challenge आज़माएँ; हर उत्तर के बाद तुरंत feedback और व्याख्या मिलेगी।',
    gamesRound:'हर राउंड में ५ प्रश्न',gamesModes:'বাংলা · English · दो भाषाओं में',gamesFeedback:'तुरंत feedback और व्याख्या',gamesStart:'चुनौती शुरू करें ↗',gamesMixed:'Mixed Brain Challenge',gamesMixedCopy:'एक राउंड में सभी विषयों का अभ्यास',
    gamesMaths:'गणित चुनौती',gamesMathsCopy:'संख्याएँ, भिन्न और समस्या समाधान',
    gamesEnglish:'English Quest',gamesEnglishCopy:'शब्दावली और Grammar अभ्यास',
    gamesScience:'विज्ञान अन्वेषण',gamesScienceCopy:'रोज़मर्रा के विज्ञान को जानें',
    gamesGeneral:'ज्ञान यात्रा',gamesGeneralCopy:'सामान्य ज्ञान और आसपास की दुनिया',
    gamesAll:'Prep Arcade के सभी Games देखें ↗',
    gamesPrivacy:'Account की ज़रूरत नहीं। पूरे किए गए Quiz के परिणाम इसी device पर सेव रहते हैं; ECAT को भेजना वैकल्पिक है।',
    methodTitle:'हमारा पढ़ाने का तरीका',
    methodIntro:'लक्ष्य केवल अच्छे परिणाम नहीं, बल्कि जिज्ञासा, आत्मविश्वास और सीखने का आनंद भी है।',
    routeTitle:'ECAT तक पहुँचने का रास्ता देखें',
    routeIntro:'Danrpur Main Centre तक अनुमानित दूरी और समय देखने के लिए अपना स्कूल या landmark चुनें।',
    contactDirectoryTitle:'सही संपर्क चुनें',
    contactDirectoryIntro:'सामान्य जानकारी, कक्षाओं, बैच या शैक्षिक मार्गदर्शन के लिए संबंधित नंबर पर संपर्क करें।',centresIntro:'Danrpur ECAT का मुख्य केंद्र और प्राथमिक विकल्प है। कृपया Danrpur आएँ या Online Classes के बारे में पूछें। Babnan More का Point फिलहाल केवल जरूरी मामलों में इस्तेमाल होता है और वहाँ विद्यार्थियों की जगह बहुत सीमित है।',mitraNote:'Mitra से ECAT की कक्षाओं, प्रवेश, बैच, केंद्र, फीस और संपर्क जानकारी पूछें। व्यक्तिगत शैक्षिक मार्गदर्शन के लिए Coaching या Counselling टीम से सीधे संपर्क करें। अपनी निजी जानकारी साझा न करें।'
  });

  Object.assign(translations.bn,{
    contactKicker:'ECAT · যোগাযোগ',
    contactMainLabel:'প্রধান ফোন নম্বর',
    contactMainTitle:'সাধারণ যোগাযোগ',
    contactMainAction:'ECAT-এ ফোন করুন ↗',
    contactCoachingLabel:'ক্লাস ও ব্যাচ সংক্রান্ত',
    contactCoachingTitle:'কোচিং ও ভর্তি সংক্রান্ত',
    contactCoachingAction:'Coaching WhatsApp করুন ↗',
    contactMentorLabel:'কাউন্সেলিং ও মেন্টর গাইডেন্স',
    contactMentorTitle:'হিরণ্ময় চট্টোপাধ্যায়',
    contactMentorAction:'Counselling WhatsApp করুন ↗',
    contactExtraLabel:'অতিরিক্ত ফোন নম্বর',
    contactExtraTitle:'সরাসরি ফোনে যোগাযোগ',
    contactExtraAction:'এই নম্বরে ফোন করুন ↗'
  });
  Object.assign(translations.en,{
    contactKicker:'CONTACT ECAT',
    contactMainLabel:'MAIN CALL LINE',
    contactMainTitle:'General enquiries',
    contactMainAction:'Call ECAT ↗',
    contactCoachingLabel:'COACHING & BATCHES',
    contactCoachingTitle:'Class and admission enquiries',
    contactCoachingAction:'WhatsApp the coaching team ↗',
    contactMentorLabel:'COUNSELLING & MENTOR GUIDANCE',
    contactMentorTitle:'Hiranmoy Chatterjee',
    contactMentorAction:'WhatsApp for counselling ↗',
    contactExtraLabel:'ADDITIONAL PHONE',
    contactExtraTitle:'Direct phone contact',
    contactExtraAction:'Call this number ↗'
  });
  Object.assign(translations.hi,{
    contactKicker:'ECAT · संपर्क',
    contactMainLabel:'मुख्य फोन नंबर',
    contactMainTitle:'सामान्य जानकारी',
    contactMainAction:'ECAT को कॉल करें ↗',
    contactCoachingLabel:'कक्षाएँ और बैच',
    contactCoachingTitle:'कोचिंग और प्रवेश संबंधी पूछताछ',
    contactCoachingAction:'Coaching WhatsApp करें ↗',
    contactMentorLabel:'काउंसलिंग और मेंटर मार्गदर्शन',
    contactMentorTitle:'Hiranmoy Chatterjee',
    contactMentorAction:'Counselling WhatsApp करें ↗',
    contactExtraLabel:'अतिरिक्त फोन नंबर',
    contactExtraTitle:'सीधे फोन पर संपर्क',
    contactExtraAction:'इस नंबर पर कॉल करें ↗'
  });

  Object.assign(translations.bn,{navPhotos:'গ্যালারি'});

  Object.assign(translations.bn,{
    galleryKicker:'ইক্যাটের শেখার অভিজ্ঞতা',
    galleryTitle:'প্রতিটি ধাপে শেখার বিকাশ।',
    galleryIntro:'মজবুত ভিত্তি ও বোর্ড পরীক্ষার প্রস্তুতি থেকে বিষয়ভিত্তিক অনুশীলন এবং ব্যক্তিগত দিকনির্দেশনা—ইক্যাটের শিক্ষার বিভিন্ন দিক আবিষ্কার করুন।',
    galleryExploreLink:'ক্লাস ও শিক্ষার কর্মসূচি দেখুন',
    galleryFoundationTitle:'মজবুত ভিত্তি',
    galleryFoundationText:'কৌতূহল, সহজ ব্যাখ্যা ও নিয়মিত অনুশীলনে আত্মবিশ্বাস গড়ে তুলুন।',
    galleryMentoringTitle:'ব্যক্তিগত দিকনির্দেশনা',
    galleryMentoringText:'মনোযোগী সহায়তা, বিষয়ের স্পষ্ট ধারণা ও ধারাবাহিক অগ্রগতি।',
    galleryScienceTitle:'অনুসন্ধানের মাধ্যমে শেখা',
    galleryScienceText:'প্রশ্ন, অনুশীলন ও বাস্তব প্রয়োগের সঙ্গে বিষয়কে যুক্ত করুন।',
    gallerySlideEarly:'প্রাথমিক শিক্ষা',
    gallerySlideEarlySub:'খেলুন · জানুন · এগিয়ে যান',
    gallerySlideSchool:'স্কুল ও বোর্ডের ক্লাস',
    gallerySlideSchoolSub:'মজবুত ভিত্তি গড়ে তুলুন',
    gallerySlideEntrance:'প্রবেশিকা পরীক্ষার প্রস্তুতি',
    gallerySlideEntranceSub:'লক্ষ্যভিত্তিক মনোযোগী পড়াশোনা',
    gallerySlideMaths:'গণিতের অনুশীলন',
    gallerySlideMathsSub:'ভাবুন · সমাধান করুন · বুঝুন',
    gallerySlideScience:'বিজ্ঞানের অনুসন্ধান',
    gallerySlideScienceSub:'প্রশ্ন · পরীক্ষা · আবিষ্কার',
    gallerySlideDigital:'ডিজিটাল শিক্ষা',
    gallerySlideDigitalSub:'জানুন · তৈরি করুন · শিখুন',
    gallerySlideGuided:'শিক্ষকের নির্দেশনায় শেখা',
    gallerySlideGuidedSub:'একসঙ্গে শিখুন · এগিয়ে চলুন'
});

  
  Object.assign(translations.en,{navPhotos:'Gallery'});

  Object.assign(translations.en,{
    galleryKicker:'THE ECAT LEARNING EXPERIENCE',
    galleryTitle:'Learning at every stage.',
    galleryIntro:'Discover ECAT’s learning pathways—from strong foundations and school-board preparation to focused subject practice and individual guidance.',
    galleryExploreLink:'Explore classes and programmes',
    galleryFoundationTitle:'Strong foundations',
    galleryFoundationText:'Build confidence through curiosity, clear explanations and guided practice.',
    galleryMentoringTitle:'Personal guidance',
    galleryMentoringText:'Focused attention, concept clarity and steady academic progress.',
    galleryScienceTitle:'Learning through discovery',
    galleryScienceText:'Connect concepts with questions, practice and real-world application.',
    gallerySlideEarly:'Early learning',
    gallerySlideEarlySub:'Play · Explore · Grow',
    gallerySlideSchool:'School & board classes',
    gallerySlideSchoolSub:'Build strong foundations',
    gallerySlideEntrance:'Entrance preparation',
    gallerySlideEntranceSub:'Focused, goal-led study',
    gallerySlideMaths:'Mathematics in action',
    gallerySlideMathsSub:'Think · Solve · Understand',
    gallerySlideScience:'Science exploration',
    gallerySlideScienceSub:'Question · Experiment · Discover',
    gallerySlideDigital:'Digital learning',
    gallerySlideDigitalSub:'Explore · Create · Learn',
    gallerySlideGuided:'Guided classroom learning',
    gallerySlideGuidedSub:'Learn together · Grow together'
});

  
  Object.assign(translations.hi,{navPhotos:'गैलरी'});

  Object.assign(translations.hi,{
    galleryKicker:'ECAT में सीखने का अनुभव',
    galleryTitle:'हर चरण में सीखने का विकास।',
    galleryIntro:'मजबूत बुनियाद और बोर्ड परीक्षा की तैयारी से लेकर विषय-अभ्यास और व्यक्तिगत मार्गदर्शन तक—ECAT की शैक्षणिक यात्रा को जानें।',
    galleryExploreLink:'कक्षाएँ और शैक्षणिक कार्यक्रम देखें',
    galleryFoundationTitle:'मजबूत बुनियाद',
    galleryFoundationText:'जिज्ञासा, स्पष्ट समझाइश और निर्देशित अभ्यास से आत्मविश्वास बढ़ाएँ।',
    galleryMentoringTitle:'व्यक्तिगत मार्गदर्शन',
    galleryMentoringText:'व्यक्तिगत ध्यान, विषयों की स्पष्ट समझ और निरंतर प्रगति।',
    galleryScienceTitle:'खोज के माध्यम से सीखना',
    galleryScienceText:'प्रश्नों, अभ्यास और वास्तविक उपयोग से अवधारणाएँ समझें।',
    gallerySlideEarly:'प्रारंभिक शिक्षा',
    gallerySlideEarlySub:'खेलें · जानें · आगे बढ़ें',
    gallerySlideSchool:'स्कूल और बोर्ड कक्षाएँ',
    gallerySlideSchoolSub:'मजबूत बुनियाद बनाएँ',
    gallerySlideEntrance:'प्रवेश परीक्षा की तैयारी',
    gallerySlideEntranceSub:'लक्ष्य के साथ केंद्रित अध्ययन',
    gallerySlideMaths:'गणित का अभ्यास',
    gallerySlideMathsSub:'सोचें · हल करें · समझें',
    gallerySlideScience:'विज्ञान की खोज',
    gallerySlideScienceSub:'प्रश्न · प्रयोग · खोज',
    gallerySlideDigital:'डिजिटल शिक्षा',
    gallerySlideDigitalSub:'जानें · बनाएँ · सीखें',
    gallerySlideGuided:'शिक्षक के मार्गदर्शन में सीखना',
    gallerySlideGuidedSub:'साथ सीखें · साथ आगे बढ़ें'
});

  


  // ECAT teaching-method copy: distinct Bengali, English and Hindi versions.
  Object.assign(translations.bn,{
    methodTitle:'আমাদের পড়ানোর পদ্ধতি',
    methodKicker:'ECAT-এ আমরা যেভাবে পড়াই',
    methodIntro:'প্রতিটি শিক্ষার্থী যেন বিষয়টি বুঝে, নিজে অনুশীলন করে এবং ভুল থেকে উন্নতি করতে পারে—আমাদের ক্লাস সেই লক্ষ্যেই সাজানো।',
    methodPill:'বোঝা · অনুশীলন · মূল্যায়ন · উন্নতি',
    methodGamesCta:'Prep Arcade-এ অনুশীলন করুন ↗',
    methodMitraCta:'ECAT সম্পর্কে Mitra-কে জিজ্ঞাসা করুন',
    methodContactCta:'শিক্ষক দলের সঙ্গে WhatsApp-এ কথা বলুন ↗',
    methodNote:'Mitra-তে ECAT, ক্লাস, ভর্তি ও কেন্দ্র সম্পর্কে সাধারণ তথ্য পাবেন। বিষয়ভিত্তিক পড়াশোনার সাহায্যের জন্য শিক্ষক দলের সঙ্গে যোগাযোগ করুন।',
    methodStep1Title:'বিষয়টি সহজভাবে বোঝা',
    methodStep1Desc:'নতুন অধ্যায় ছোট ছোট ধাপে, সহজ ভাষায় এবং পরিচিত উদাহরণ দিয়ে বোঝানো হয়।',
    methodStep2Title:'নিজে অনুশীলন করা',
    methodStep2Desc:'প্রশ্নোত্তর ও লিখিত কাজের মাধ্যমে শিক্ষার্থীরা ক্লাসে শেখা বিষয় নিজে প্রয়োগ করে।',
    methodStep3Title:'শেখা যাচাই ও পুনরালোচনা',
    methodStep3Desc:'ছোট পরীক্ষা ও রিভিশনের মাধ্যমে কোন বিষয় ভালো হয়েছে এবং কোথায় আরও চর্চা দরকার তা দেখা হয়।',
    methodStep4Title:'খাতা দেখে পরামর্শ',
    methodStep4Desc:'উত্তরের নির্ভুলতা, ধাপ ও উপস্থাপনা দেখে ভুল চিহ্নিত করে সংশোধনের পরামর্শ দেওয়া হয়।',
    methodStep5Title:'ব্যক্তিগত দিকনির্দেশনা',
    methodStep5Desc:'যে বিষয়ে বাড়তি সাহায্য দরকার, শিক্ষার্থীর প্রয়োজন অনুযায়ী পরবর্তী অনুশীলন ঠিক করা হয়।'
  });
  Object.assign(translations.en,{
    methodTitle:'How we support learning',
    methodKicker:'THE ECAT CLASSROOM APPROACH',
    methodIntro:'Each learner should understand the topic, practise independently and know what to improve next. Our lessons are organised around these five steps.',
    methodPill:'Understand · Practise · Review · Improve',
    methodGamesCta:'Practise with Prep Arcade ↗',
    methodMitraCta:'Ask Mitra about ECAT',
    methodContactCta:'Talk to our teaching team on WhatsApp ↗',
    methodNote:'Mitra provides general information about ECAT, classes, admission and centres. For school-subject support, please contact the teaching team.',
    methodStep1Title:'Understand the topic clearly',
    methodStep1Desc:'New chapters are explained in simple language, in small steps and with familiar examples.',
    methodStep2Title:'Practise independently',
    methodStep2Desc:'Questions and written exercises help learners apply what they have studied in class.',
    methodStep3Title:'Check learning and revise',
    methodStep3Desc:'Short assessments and revision show what is understood and where more practice is needed.',
    methodStep4Title:'Receive notebook feedback',
    methodStep4Desc:'Written answers are reviewed for accuracy, working and presentation, with clear suggestions for correction.',
    methodStep5Title:'Get individual guidance',
    methodStep5Desc:'Where extra help is needed, the next practice tasks are chosen around the learner’s needs.'
  });
  Object.assign(translations.hi,{
    methodTitle:'हम पढ़ाई में कैसे मदद करते हैं',
    methodKicker:'ECAT में पढ़ाने का तरीका',
    methodIntro:'हर विद्यार्थी विषय को समझे, स्वयं अभ्यास करे और जाने कि आगे क्या सुधारना है—इसी उद्देश्य से हमारी कक्षाएँ इन पाँच चरणों में चलती हैं।',
    methodPill:'समझें · अभ्यास करें · दोहराएँ · सुधारें',
    methodGamesCta:'Prep Arcade पर अभ्यास करें ↗',
    methodMitraCta:'ECAT के बारे में Mitra से पूछें',
    methodContactCta:'शिक्षण टीम से WhatsApp पर बात करें ↗',
    methodNote:'Mitra, ECAT, कक्षाओं, प्रवेश और केंद्रों की सामान्य जानकारी देता है। स्कूल के विषयों में सहायता के लिए शिक्षण टीम से संपर्क करें।',
    methodStep1Title:'विषय को सरलता से समझें',
    methodStep1Desc:'नए अध्याय सरल भाषा, छोटे चरणों और परिचित उदाहरणों से समझाए जाते हैं।',
    methodStep2Title:'स्वयं अभ्यास करें',
    methodStep2Desc:'प्रश्नों और लिखित अभ्यास से विद्यार्थी कक्षा में सीखी बातों का उपयोग करते हैं।',
    methodStep3Title:'सीखने की जाँच और दोहराव',
    methodStep3Desc:'छोटे मूल्यांकन और revision से समझ आता है कि क्या स्पष्ट है और कहाँ अधिक अभ्यास चाहिए।',
    methodStep4Title:'कॉपी देखकर सुझाव',
    methodStep4Desc:'उत्तर की सटीकता, हल के चरण और प्रस्तुति देखकर गलतियाँ बताई जाती हैं और सुधार के सुझाव मिलते हैं।',
    methodStep5Title:'व्यक्तिगत मार्गदर्शन',
    methodStep5Desc:'जहाँ अतिरिक्त सहायता चाहिए, वहाँ विद्यार्थी की आवश्यकता के अनुसार अभ्यास तय किया जाता है।'
  });


  // Current, collision-free copy for the teaching approach and learning-gallery guidance.
  Object.assign(translations.bn,{
    galleryHowTo:'এই অংশটি কীভাবে দেখবেন? একটি learning card বেছে নিয়ে সংক্ষিপ্ত বিবরণ পড়ুন, তারপর ক্লাস, অনুশীলন বা পরামর্শের সংশ্লিষ্ট লিংকে যান।',
    galleryCardClasses:'ক্লাস ও বোর্ডের বিস্তারিত দেখুন ↗',galleryCardGuidance:'ব্যক্তিগত পরামর্শ নিন ↗',galleryCardScience:'বিজ্ঞানের কুইজ খেলুন ↗',
    methodV2Kicker:'ECAT-এ আমরা যেভাবে পড়াই',methodV2Title:'বুঝে শেখা থেকে নিজের উন্নতি',
    methodV2Intro:'প্রতিটি পাঠে শিক্ষার্থী যেন বিষয়টি বুঝতে পারে, নিজে অনুশীলন করতে পারে এবং কোথায় আরও উন্নতি দরকার তা জানতে পারে—সেই লক্ষ্যেই আমাদের পড়ানোর ধাপগুলো সাজানো।',
    methodV2Flow1:'বুঝি',methodV2Flow2:'অনুশীলন করি',methodV2Flow3:'যাচাই করি',methodV2Flow4:'উন্নতি করি',
    methodV2Step1Title:'বিষয়টি স্পষ্টভাবে বোঝা',methodV2Step1Text:'কঠিন ধারণা সহজ ভাষায়, ছোট ছোট ধাপে এবং পরিচিত উদাহরণ দিয়ে বোঝানো হয়—যাতে শুধু মুখস্থ নয়, বিষয়টি সত্যিই বোঝা যায়।',
    methodV2Step2Title:'শিক্ষকের সহায়তায় অনুশীলন',methodV2Step2Text:'ক্লাসের প্রশ্নোত্তর, উদাহরণ ও লিখিত কাজের মাধ্যমে নতুন শেখা বিষয় প্রয়োগ করার সুযোগ দেওয়া হয়।',
    methodV2Step3Title:'শেখা যাচাই ও পুনরালোচনা',methodV2Step3Text:'পড়ানো অংশ থেকে প্রশ্ন, ছোট মূল্যায়ন ও রিভিশনের মাধ্যমে কোন বিষয় ভালোভাবে হয়েছে আর কোথায় আরও চর্চা দরকার তা দেখা হয়।',
    methodV2Step4Title:'খাতা দেখে নির্দিষ্ট মতামত',methodV2Step4Text:'উত্তরের নির্ভুলতা, ধাপ, উপস্থাপনা ও লেখার ধরন দেখে ভুলগুলো চিহ্নিত করা হয় এবং সংশোধনের পরামর্শ দেওয়া হয়।',
    methodV2Step5Title:'প্রয়োজন অনুযায়ী ব্যক্তিগত দিকনির্দেশনা',methodV2Step5Text:'যে বিষয়ে শিক্ষার্থীর বাড়তি সাহায্য দরকার, তার ভিত্তিতে পরবর্তী অনুশীলন ও উন্নতির জন্য পরামর্শ দেওয়া হয়।',
    methodV2NextKicker:'শেখার পরের ধাপ',methodV2NextTitle:'শিখুন, অনুশীলন করুন, প্রয়োজনে কথা বলুন',
    methodV2NextText:'ছোট কুইজে নিজের প্রস্তুতি যাচাই করুন, Mitra-র কাছে ECAT সম্পর্কে জানুন, অথবা পড়াশোনার সহায়তার জন্য শিক্ষক দলের সঙ্গে কথা বলুন।',
    methodV2Games:'Prep Arcade-এ অনুশীলন করুন ↗',methodV2Mitra:'Mitra-কে ECAT সম্পর্কে জিজ্ঞাসা করুন',
    methodV2WhatsApp:'শিক্ষক দলের সঙ্গে WhatsApp-এ কথা বলুন ↗',methodV2Note:'Mitra-র কাছে ECAT, ক্লাস, ভর্তি ও কেন্দ্র সম্পর্কে সাধারণ তথ্য পাওয়া যাবে। নির্দিষ্ট বিষয়ের পড়াশোনায় সাহায্যের জন্য শিক্ষক দলের সঙ্গে যোগাযোগ করুন।',
    mitraNote:'Mitra-তে ECAT-এর ক্লাস, ভর্তি, ফি, ব্যাচ, কেন্দ্র ও যোগাযোগ সম্পর্কে তথ্য পাবেন। Advanced AI চালু থাকলে স্কুলের বিষয় বুঝতেও সাহায্য করতে পারে; গুরুত্বপূর্ণ উত্তরের জন্য শিক্ষক দলের সঙ্গে মিলিয়ে নিন। ব্যক্তিগত তথ্য শেয়ার করবেন না।'
  });
  Object.assign(translations.en,{
    galleryHowTo:'How to explore: Choose a learning card, read its short guide, then open the relevant class, practice or guidance link.',
    galleryCardClasses:'Explore classes and boards ↗',galleryCardGuidance:'Ask for personal guidance ↗',galleryCardScience:'Try a Science quiz ↗',
    methodV2Kicker:'ECAT’S TEACHING APPROACH',methodV2Title:'Understand first. Improve with every step.',
    methodV2Intro:'Each lesson is planned so that students understand the topic, practise independently and know where they can improve next.',
    methodV2Flow1:'Understand',methodV2Flow2:'Practise',methodV2Flow3:'Review',methodV2Flow4:'Improve',
    methodV2Step1Title:'Understand the concept clearly',methodV2Step1Text:'Difficult ideas are explained in simple language, in small steps and with familiar examples—so students learn to understand, not only memorise.',
    methodV2Step2Title:'Practise with teacher support',methodV2Step2Text:'Classroom questions, examples and written exercises help students apply what they have just learned.',
    methodV2Step3Title:'Check learning and revise',methodV2Step3Text:'Questions, short assessments and revision show what is clear and which topics need more practice.',
    methodV2Step4Title:'Receive specific notebook feedback',methodV2Step4Text:'We review accuracy, steps, presentation and written work, identify mistakes and suggest how to correct them.',
    methodV2Step5Title:'Get guidance for individual needs',methodV2Step5Text:'Further practice and next steps are suggested according to the areas where each learner needs extra support.',
    methodV2NextKicker:'YOUR NEXT STEP',methodV2NextTitle:'Learn, practise and ask when you need help',
    methodV2NextText:'Check your preparation with a short quiz, ask Mitra for general information about ECAT, or speak with the teaching team about academic support.',
    methodV2Games:'Practise in Prep Arcade ↗',methodV2Mitra:'Ask Mitra about ECAT',
    methodV2WhatsApp:'Talk to the teaching team on WhatsApp ↗',methodV2Note:'Mitra provides general information about ECAT, classes, admission and centres. For help with school subjects, contact the teaching team.',
    mitraNote:'Mitra provides information about ECAT classes, admission, fees, batches, centres and contacts. With Advanced AI on, it can also help explain school topics; please verify important answers with the teaching team. Do not share private information.'
  });
  Object.assign(translations.hi,{
    galleryHowTo:'इस भाग को कैसे देखें: कोई learning card चुनें, उसका छोटा विवरण पढ़ें और फिर कक्षा, अभ्यास या मार्गदर्शन का संबंधित लिंक खोलें।',
    galleryCardClasses:'कक्षाएँ और बोर्ड देखें ↗',galleryCardGuidance:'व्यक्तिगत मार्गदर्शन पूछें ↗',galleryCardScience:'विज्ञान की Quiz आज़माएँ ↗',
    methodV2Kicker:'ECAT में पढ़ाने का हमारा तरीका',methodV2Title:'समझकर सीखें और हर कदम पर बेहतर बनें',
    methodV2Intro:'हर पाठ इस तरह बनाया जाता है कि विद्यार्थी विषय समझें, स्वयं अभ्यास करें और जानें कि आगे कहाँ सुधार करना है।',
    methodV2Flow1:'समझें',methodV2Flow2:'अभ्यास करें',methodV2Flow3:'जाँचें',methodV2Flow4:'सुधारें',
    methodV2Step1Title:'विषय को स्पष्ट रूप से समझें',methodV2Step1Text:'कठिन विचारों को सरल भाषा, छोटे चरणों और परिचित उदाहरणों से समझाया जाता है—ताकि विद्यार्थी केवल रटें नहीं, वास्तव में समझें।',
    methodV2Step2Title:'शिक्षक की सहायता से अभ्यास',methodV2Step2Text:'कक्षा के प्रश्न, उदाहरण और लिखित अभ्यास विद्यार्थियों को नई सीखी बातों का उपयोग करना सिखाते हैं।',
    methodV2Step3Title:'सीख की जाँच और दोहराव',methodV2Step3Text:'प्रश्न, छोटे मूल्यांकन और पुनरावृत्ति से पता चलता है कि क्या स्पष्ट है और कहाँ अधिक अभ्यास चाहिए।',
    methodV2Step4Title:'कॉपी पर स्पष्ट प्रतिक्रिया',methodV2Step4Text:'उत्तर की शुद्धता, चरण, प्रस्तुति और लिखावट देखकर गलतियाँ बताई जाती हैं और सुधार के सुझाव दिए जाते हैं।',
    methodV2Step5Title:'ज़रूरत के अनुसार व्यक्तिगत मार्गदर्शन',methodV2Step5Text:'जहाँ विद्यार्थी को अतिरिक्त सहायता चाहिए, उसी के अनुसार आगे का अभ्यास और सुधार के सुझाव दिए जाते हैं।',
    methodV2NextKicker:'सीखने का अगला कदम',methodV2NextTitle:'सीखें, अभ्यास करें और ज़रूरत पर बात करें',
    methodV2NextText:'छोटी Quiz से अपनी तैयारी जाँचें, ECAT की सामान्य जानकारी के लिए Mitra से पूछें या पढ़ाई में सहायता के लिए शिक्षण टीम से बात करें।',
    methodV2Games:'Prep Arcade में अभ्यास करें ↗',methodV2Mitra:'ECAT के बारे में Mitra से पूछें',
    methodV2WhatsApp:'शिक्षण टीम से WhatsApp पर बात करें ↗',methodV2Note:'Mitra, ECAT, कक्षाओं, प्रवेश और केंद्रों की सामान्य जानकारी देता है। स्कूल के विषयों में सहायता के लिए शिक्षण टीम से संपर्क करें।',
    mitraNote:'Mitra से ECAT की कक्षाओं, प्रवेश, फीस, बैच, केंद्रों और संपर्क की जानकारी पाएँ। Advanced AI चालू होने पर यह स्कूल के विषय समझने में भी मदद कर सकता है; महत्वपूर्ण उत्तरों की पुष्टि शिक्षण टीम से करें। निजी जानकारी साझा न करें।'
  });

  Object.assign(translations.bn,{
    heroTitle:'ECAT Coaching Centre',
    heroSubtitle:'দানরপুর, হুগলি · Play Group – Class XII'
  });
  Object.assign(translations.en,{
    heroTitle:'ECAT Coaching Centre',
    heroSubtitle:'Danrpur, Hooghly · Play Group – Class XII'
  });
  Object.assign(translations.hi,{
    heroTitle:'ECAT Coaching Centre',
    heroSubtitle:'दानरपुर, हुगली · Play Group – कक्षा XII'
  });

  function setWebsiteLanguage(lang){
    const dict=translations[lang];
    document.documentElement.lang=lang==='bn'?'bn':lang==='hi'?'hi':'en';
    const textLang=lang==='bn'?'bn':lang==='hi'?'hi':'en';
    const methodSection=byId('method');if(methodSection)methodSection.lang=textLang;
    const heroTitleText=byId('heroTitleText'),heroSubtitleText=byId('heroSubtitleText');
    if(heroTitleText)heroTitleText.lang='en';
    if(heroSubtitleText)heroSubtitleText.lang=textLang;
    document.querySelectorAll('[data-i18n]').forEach(el=>{
      const key=el.dataset.i18n;if(dict&&dict[key])el.textContent=dict[key];
    });
    const routeSelect=byId('sc'),routeResult=byId('r');
    if(routeSelect&&routeSelect.options.length)routeSelect.options[0].textContent=dict&&dict.routePlaceholder||'Choose a school or landmark…';
    if(routeSelect&&routeResult&&routeSelect.value==='')routeResult.textContent=dict&&dict.routeEmpty||'Choose one of the 13 schools or landmarks above to see its saved approximate route information.';
    if(languageSelect)languageSelect.value=lang;
    try{localStorage.setItem('ecat-language',lang);}catch(error){}
  }
  function resetHeroHorizontalScroll(){
    const hero=document.querySelector('header.hero');
    if(hero)hero.scrollLeft=0;
    window.scrollTo({left:0,top:window.scrollY,behavior:'instant'});
  }
  if(languageSelect){
    try{
      const saved=localStorage.getItem('ecat-language');
      if(saved&&['bi','bn','en','hi'].includes(saved))languageSelect.value=saved;
    }catch(error){}
    languageSelect.addEventListener('change',()=>{
      if(languageSelect.value==='bi'){
        document.querySelectorAll('[data-i18n]').forEach(el=>{
          const original=el.dataset.defaultText;
          if(original)el.textContent=original;
        });
        const routeSelect=byId('sc'),routeResult=byId('r');
        if(routeSelect&&routeSelect.options.length)routeSelect.options[0].textContent='Choose a school or landmark…';
        if(routeSelect&&routeResult&&routeSelect.value==='')routeResult.textContent='Choose one of the 13 schools or landmarks above to see its saved approximate route information.';
        document.documentElement.lang='en';
        const methodSection=byId('method');
        if(methodSection)methodSection.lang='bn';
        const heroTitleText=byId('heroTitleText'),heroSubtitleText=byId('heroSubtitleText');
        if(heroTitleText)heroTitleText.lang='en';
        if(heroSubtitleText)heroSubtitleText.lang='en';
        try{localStorage.setItem('ecat-language','bi');}catch(error){}
      }else{
        setWebsiteLanguage(languageSelect.value);
      }
      resetHeroHorizontalScroll();
    });
    document.querySelectorAll('[data-i18n]').forEach(el=>{
      el.dataset.defaultText=el.textContent;
    });
    if(languageSelect.value!=='bi')setWebsiteLanguage(languageSelect.value);
  }

  // Mitra: guided bilingual/trilingual FAQ with optional speech input and spoken replies.
  const helpPanel=byId('chat'),helpButton=byId('ab'),helpLog=byId('log'),helpInput=byId('ci'),helpLang=byId('helpLang'),helpStatus=byId('helpStatus');
  let recognition=null;
  const answers={
    bi:{welcome:'নমস্কার! ECAT Mitra-তে স্বাগত। ক্লাস, ভর্তি, ফি, ব্যাচ, কেন্দ্র ও guidance সম্পর্কে জানতে লিখুন। স্কুলের কোনও বিষয় বুঝতে বা প্রশ্ন সমাধান করতে চাইলে Coaching WhatsApp-এ আমাদের teaching team-এর সঙ্গে কথা বলুন।',admission:'ECAT-এ admission fee নেই। Play Group থেকে Class XII পর্যন্ত বাংলা ও English Medium-এ WBBSE, WBCHSE, CBSE ও CISCE-এর learning support রয়েছে। Danrpur Main Centre-এ আসা অথবা Online Classes-এ যোগ দেওয়া অগ্রাধিকারপ্রাপ্ত। Babnan More-এর Point শুধুমাত্র জরুরি ক্ষেত্রে এবং আসন খুব সীমিত। নিচের form-এ student name, class/course ও পছন্দের option দিন। Coaching WhatsApp 8101375578 বা Main line 7003818850-এ যোগাযোগ করুন। Fees counselling-এর পর আলোচনা করা হয়।',about:'ECAT-এর পুরো নাম Excellence Centre for Academic Transformation। Danrpur Main Centre হলো আমাদের প্রধান ও অগ্রাধিকারপ্রাপ্ত শিক্ষাকেন্দ্র। Online Classes-ও রয়েছে। Babnan More-এর ECAT · Puinan Point বর্তমানে শুধুমাত্র জরুরি ক্ষেত্রে ব্যবহার করা হয় এবং সেখানে শিক্ষার্থী নেওয়ার সুযোগ খুবই সীমিত।',fees:'ECAT-এ admission fee নেই। Fees নিয়ে বিস্তারিত counselling-এর পর আলোচনা করা হয়। আর্থিকভাবে অসচ্ছল বা genuine need থাকা শিক্ষার্থীরা assessment-এর পর বিনামূল্যে পড়াশোনার সহায়তা পেতে পারে। Counselling: 8900032981। Free demo সম্পর্কে জানতে 8101375578।',classes:'Play Group থেকে Class XII পর্যন্ত Bengali ও English Medium-এ পড়াশোনার সহায়তা। WBBSE, WBCHSE, CBSE ও CISCE Board। Science, Commerce ও Arts-এর learning support এবং নির্বাচিত Entrance preparation রয়েছে। Online Classes-ও available।',timing:'Danrpur Bengali Medium-এর morning batch 2 January 2027 থেকে শুরু হচ্ছে। Exact reporting time, class suitability ও seat confirmation-এর জন্য Coaching WhatsApp 8101375578-এ যোগাযোগ করুন। যাওয়ার আগে timing confirm করুন।',location:'Danrpur Main Centre: Danrpur Tematha More, Gobindapur, Polba-Dadpur, Hooghly, West Bengal 712305 · Google Plus Code: W59X+QQX। Danrpur Main Centre-কে অগ্রাধিকার দিন অথবা Online Classes সম্পর্কে জানুন। ECAT · Puinan (Babnan More) শুধুমাত্র urgent cases-এর জন্য; এটি regular coaching centre নয় এবং capacity খুব সীমিত। সেখানে যাওয়ার আগে 8101375578-এ যোগাযোগ করুন।',route:'ECAT-এর Route Finder দেখতে এই পেজের Route section খুলুন। ১৩টি school বা landmark-এর তালিকা থেকে একটি বেছে নিলে Danrpur Main Centre-এর approximate distance ও travel time দেখা যাবে। Google Maps directions-ও সেখান থেকে খুলতে পারবেন।',demo:'Free Demo Class চাইলে student-এর নাম ও class লিখে Coaching WhatsApp 8101375578-এ message করুন।',mentor:'ECAT-এর Senior Guide & Mentor হলেন Hiranmoy Chatterjee। Mentor counselling ও guidance-এর জন্য WhatsApp 8900032981। Subha Chatterjee ECAT-এর teaching ও mentoring team-এর অংশ; academic/coaching query-র জন্য 8101375578-এ যোগাযোগ করুন।',entrance:'Entrance support: IIT-JEE Foundation, WBJEE, NEET Foundation, JENPAS-UG, CLAT, CUET, CAT, MAT ও CMAT। কোন batch চালু আছে তা WhatsApp-এ নিশ্চিত করুন।',project:'School project ও homework assistance নিয়ে জানতে Coaching WhatsApp 8101375578-এ যোগাযোগ করুন।',contact:'Coaching ও Free Demo: 8101375578 (WhatsApp)। Main phone: 7003818850। Counselling ও Hiranmoy Chatterjee mentor guidance: 8900032981 (WhatsApp)। Additional phone: 9800487785। Email: chatterjee.subha24@gmail.com.',googlePhotos:'ECAT-এর আসল centre photos ও visitor photos দেখতে official Google Business Profile খুলুন।',unknown:'এই প্রশ্নের জন্য ECAT Team-এর ব্যক্তিগত উত্তর দরকার। নিচের Coaching অথবা Counselling WhatsApp-এ যোগাযোগ করুন।'},
    bn:{welcome:'নমস্কার! ECAT Mitra-তে স্বাগত। ক্লাস, ভর্তি, ফি, ব্যাচ, কেন্দ্র ও guidance সম্পর্কে জানতে লিখুন। স্কুলের কোনও বিষয় বুঝতে বা প্রশ্ন সমাধান করতে চাইলে Coaching WhatsApp-এ আমাদের teaching team-এর সঙ্গে কথা বলুন।',admission:'ECAT-এ admission fee নেই। Play Group থেকে Class XII পর্যন্ত বাংলা ও English Medium-এ WBBSE, WBCHSE, CBSE ও CISCE-এর learning support রয়েছে। Danrpur Main Centre-এ আসা অথবা Online Classes-এ যোগ দেওয়া অগ্রাধিকারপ্রাপ্ত। Babnan More-এর Point শুধুমাত্র জরুরি ক্ষেত্রে এবং আসন খুব সীমিত। নিচের form-এ student name, class/course ও পছন্দের option দিন। Coaching WhatsApp 8101375578 বা Main line 7003818850-এ যোগাযোগ করুন। Fees counselling-এর পর আলোচনা করা হয়।',about:'ECAT-এর পুরো নাম Excellence Centre for Academic Transformation। Danrpur Main Centre হলো আমাদের প্রধান ও অগ্রাধিকারপ্রাপ্ত শিক্ষাকেন্দ্র। Online Classes-ও রয়েছে। Babnan More-এর ECAT · Puinan Point বর্তমানে শুধুমাত্র জরুরি ক্ষেত্রে ব্যবহার করা হয় এবং সেখানে শিক্ষার্থী নেওয়ার সুযোগ খুবই সীমিত।',fees:'ECAT-এ admission fee নেই। Fees নিয়ে বিস্তারিত counselling-এর পর আলোচনা করা হয়। আর্থিকভাবে অসচ্ছল বা genuine need থাকা শিক্ষার্থীরা assessment-এর পর বিনামূল্যে পড়াশোনার সহায়তা পেতে পারে। Counselling: 8900032981। Free demo সম্পর্কে জানতে 8101375578।',classes:'Play Group থেকে Class XII পর্যন্ত Bengali ও English Medium-এ পড়াশোনার সহায়তা। WBBSE, WBCHSE, CBSE ও CISCE Board। Science, Commerce ও Arts-এর পড়াশোনা এবং Online Classes রয়েছে।',timing:'Danrpur Bengali Medium-এর morning batch 2 January 2027 থেকে শুরু হচ্ছে। Exact time ও seat availability জানতে Coaching WhatsApp 8101375578-এ যোগাযোগ করুন।',location:'Danrpur Main Centre: Danrpur Tematha More, Gobindapur, Polba-Dadpur, Hooghly, West Bengal 712305 · W59X+QQX। Danrpur-এ আসুন অথবা Online Classes নিন। ECAT · Puinan (Babnan More) শুধুমাত্র জরুরি ক্ষেত্রের জন্য; regular coaching centre নয়। যাওয়ার আগে Coaching WhatsApp 8101375578-এ যোগাযোগ করুন।',route:'ECAT-এর Route Finder ব্যবহার করতে এই পেজের Route section-এ যান। ১৩টি school বা landmark-এর মধ্যে একটি বেছে নিলে Danrpur Main Centre-এর approximate distance ও travel time দেখাবে।',demo:'Free Demo Class-এর জন্য student-এর নাম ও class লিখে Coaching WhatsApp 8101375578-এ পাঠান।',mentor:'Hiranmoy Chatterjee ECAT-এর Senior Guide & Mentor। Counselling WhatsApp: 8900032981। Subha Chatterjee-র teaching ও mentoring support-এর জন্য Coaching WhatsApp 8101375578-এ যোগাযোগ করুন।',entrance:'Entrance support: IIT-JEE Foundation, WBJEE, NEET Foundation, JENPAS-UG, CLAT, CUET, CAT, MAT ও CMAT।',project:'School project ও homework assistance সম্পর্কে জানতে Coaching WhatsApp 8101375578-এ যোগাযোগ করুন।',contact:'Coaching ও Free Demo WhatsApp: 8101375578। Main phone: 7003818850। Counselling ও Mentor Guidance WhatsApp: 8900032981। Additional phone: 9800487785। Email: chatterjee.subha24@gmail.com।',googlePhotos:'ECAT-এর আসল centre photos ও visitor photos দেখতে official Google Business Profile খুলুন।',unknown:'এই প্রশ্নের জন্য ECAT Team-এর ব্যক্তিগত উত্তর দরকার। Coaching অথবা Counselling WhatsApp-এ যোগাযোগ করুন।'},
    en:{welcome:'Welcome to ECAT Mitra. Ask about ECAT classes, admission, fees, batches, learning centres and guidance. For help understanding a school subject or solving a question, contact our teaching team on Coaching WhatsApp.',admission:'ECAT does not charge an admission fee. Learning support is available from Play Group to Class XII in Bengali and English medium for WBBSE, WBCHSE, CBSE and CISCE. Visiting the Danrpur Main Centre or joining online classes is recommended. The Babnan More point is for urgent cases only and has very limited capacity. Complete the enquiry form with the student name, class/course and preferred option. Contact Coaching WhatsApp 8101375578 or the main call line 7003818850. Fees are discussed after counselling.',about:'ECAT stands for Excellence Centre for Academic Transformation. Danrpur Main Centre is our main and recommended learning centre. Online classes are also available. The ECAT · Puinan point at Babnan More is currently used only for urgent cases and has very limited student capacity.',fees:'ECAT does not charge an admission fee. Fees are discussed only after counselling. Students with genuine financial need, including students from poor or financially weaker backgrounds, may receive free educational support after assessment. For counselling, contact 8900032981. For a free demo, contact 8101375578.',classes:'Academic support from Play Group to Class XII in Bengali and English medium, for WBBSE, WBCHSE, CBSE and CISCE. Science, Commerce and Arts streams, selected entrance preparation and online classes are available.',timing:'The Danrpur Bengali-medium morning batch starts on 2 January 2027. For the exact reporting time, class suitability and seat confirmation, contact Coaching WhatsApp 8101375578 before visiting.',location:'Danrpur Main Centre: Danrpur Tematha More, Gobindapur, Polba-Dadpur, Hooghly, West Bengal 712305 · Plus Code W59X+QQX. Please prefer Danrpur or ask about online classes. ECAT · Puinan at Babnan More is for urgent cases only, is not a regular coaching centre and has very limited capacity. Contact 8101375578 before travelling there.',route:'Open the Route Finder section on this page. Choose one of the 13 listed schools or landmarks to view the approximate distance and travel time to Danrpur Main Centre. You can also open Google Maps directions there.',demo:'To request a free demo class, send the student’s name and class to Coaching WhatsApp 8101375578.',mentor:'Hiranmoy Chatterjee is ECAT’s Senior Guide & Mentor. For mentor counselling, WhatsApp 8900032981. Subha Chatterjee is part of ECAT’s teaching and mentoring team; for academic and coaching guidance, contact 8101375578.',entrance:'Entrance support includes IIT-JEE Foundation, WBJEE, NEET Foundation, JENPAS-UG, CLAT, CUET, CAT, MAT and CMAT. Contact ECAT to confirm current batches.',project:'For school project and homework assistance, contact Coaching WhatsApp 8101375578.',contact:'Coaching and free demo WhatsApp: 8101375578. Main phone: 7003818850. Counselling and mentor-guidance WhatsApp: 8900032981. Additional phone: 9800487785. Email: chatterjee.subha24@gmail.com.',googlePhotos:'Open ECAT’s official Google Business Profile to see the real centre photos and visitor photos.',unknown:'This question needs a personal reply from ECAT. Please use the Coaching or Counselling WhatsApp links below.'},
    hi:{welcome:'ECAT Mitra में आपका स्वागत है। ECAT की कक्षाओं, प्रवेश, फीस, बैच, केंद्र और मार्गदर्शन के बारे में पूछें। स्कूल के किसी विषय को समझने या प्रश्न हल करने के लिए हमारी teaching team से Coaching WhatsApp पर संपर्क करें।',admission:'ECAT में admission fee नहीं है। Play Group से Class XII तक Bengali और English Medium में WBBSE, WBCHSE, CBSE और CISCE के लिए learning support उपलब्ध है। Danrpur Main Centre आना या Online Classes में शामिल होना प्राथमिक विकल्प है। Babnan More का Point केवल जरूरी मामलों के लिए है और वहाँ सीटें बहुत सीमित हैं। Enquiry form में विद्यार्थी का नाम, कक्षा/course और पसंदीदा विकल्प भरें। Coaching WhatsApp 8101375578 या मुख्य नंबर 7003818850 पर संपर्क करें। फीस पर counselling के बाद चर्चा होती है।',about:'ECAT का पूरा नाम Excellence Centre for Academic Transformation है। Danrpur Main Centre हमारा मुख्य और प्राथमिक शिक्षण केंद्र है। Online Classes भी उपलब्ध हैं। Babnan More का ECAT · Puinan Point फिलहाल केवल जरूरी मामलों में इस्तेमाल होता है और वहाँ विद्यार्थियों के लिए जगह बहुत सीमित है।',fees:'ECAT में admission fee नहीं है। फीस पर चर्चा केवल counselling के बाद होती है। वास्तविक आर्थिक आवश्यकता वाले और कमजोर आर्थिक पृष्ठभूमि के विद्यार्थियों को मूल्यांकन के बाद निःशुल्क शैक्षणिक सहायता मिल सकती है। Counselling: 8900032981। Free demo: 8101375578।',classes:'Play Group से Class XII तक Bengali और English Medium में पढ़ाई की सहायता। WBBSE, WBCHSE, CBSE और CISCE Board। Science, Commerce और Arts streams तथा Online Classes उपलब्ध हैं।',timing:'Danrpur Bengali-medium morning batch 2 January 2027 से शुरू हो रहा है। सही समय, class suitability और seat confirmation के लिए आने से पहले Coaching WhatsApp 8101375578 पर संपर्क करें।',location:'Danrpur Main Centre: Danrpur Tematha More, Gobindapur, Polba-Dadpur, Hooghly, West Bengal 712305 · Plus Code W59X+QQX। Danrpur को प्राथमिकता दें या Online Classes के बारे में पूछें। ECAT · Puinan (Babnan More) केवल जरूरी मामलों के लिए है, regular coaching centre नहीं है और वहाँ जगह बहुत सीमित है। वहाँ जाने से पहले 8101375578 पर संपर्क करें।',route:'इस page के Route Finder section को खोलें। 13 listed schools या landmarks में से एक चुनें; Danrpur Main Centre तक की अनुमानित दूरी और समय दिखाई देगा। वहीं से Google Maps directions भी खोल सकते हैं।',demo:'Free Demo Class के लिए विद्यार्थी का नाम और कक्षा Coaching WhatsApp 8101375578 पर भेजें।',mentor:'Hiranmoy Chatterjee ECAT के Senior Guide & Mentor हैं। Mentor counselling के लिए WhatsApp 8900032981। Subha Chatterjee ECAT की teaching और mentoring team का हिस्सा हैं; academic और coaching guidance के लिए 8101375578 पर संपर्क करें।',entrance:'Entrance support: IIT-JEE Foundation, WBJEE, NEET Foundation, JENPAS-UG, CLAT, CUET, CAT, MAT और CMAT।',project:'School project और homework assistance के लिए Coaching WhatsApp 8101375578 पर संपर्क करें।',contact:'Coaching और Free Demo WhatsApp: 8101375578। Main phone: 7003818850। Counselling और Mentor Guidance WhatsApp: 8900032981। Additional phone: 9800487785। Email: chatterjee.subha24@gmail.com।',googlePhotos:'ECAT की असली centre और visitor photos देखने के लिए official Google Business Profile खोलें।',unknown:'इस प्रश्न के लिए ECAT Team से व्यक्तिगत उत्तर चाहिए। Coaching या Counselling WhatsApp पर संपर्क करें।'}
  };
  const quickLabels={bi:['About ECAT','Admission / ভর্তি','Fees / ফি','Classes / ক্লাস','Batch timing','Location','Free demo','Mentor','Entrance','Study help'],bn:['ECAT পরিচিতি','ভর্তি','ফি','ক্লাস','ব্যাচের সময়','ঠিকানা','ডেমো ক্লাস','মেন্টর','Entrance','পড়াশোনার সাহায্য'],en:['About ECAT','Admission','Fees','Classes','Batch timing','Location','Free demo','Mentor','Entrance','Study help'],hi:['ECAT परिचय','प्रवेश','फीस','कक्षाएँ','बैच का समय','केंद्र','Demo Class','मार्गदर्शक','प्रवेश परीक्षा','पढ़ाई में मदद']};
  const academicQuickLabels={bi:['Explain a topic / বুঝিয়ে দাও','Solve a question','Exam answer','Project / homework','Grammar help','Maths & Science','Board syllabus','Current affairs'],bn:['বিষয় বুঝিয়ে দাও','প্রশ্ন সমাধান','পরীক্ষার উত্তর','প্রজেক্ট / হোমওয়ার্ক','ব্যাকরণ','অঙ্ক ও বিজ্ঞান','বোর্ডের সিলেবাস','সাম্প্রতিক ঘটনা'],en:['Explain a topic','Solve a question','Exam-style answer','Project / homework','Grammar help','Maths & Science','Board syllabus','Current affairs'],hi:['विषय समझाएँ','प्रश्न हल करें','परीक्षा का उत्तर','प्रोजेक्ट / होमवर्क','व्याकरण','गणित और विज्ञान','बोर्ड पाठ्यक्रम','समसामयिक घटनाएँ']};
  function helpLanguage(){return helpLang?.value||'bi';}
  function addMessage(text,isUser=false){
    const p=document.createElement('p');p.textContent=text;p.className=isUser?'me':'bot-message';helpLog?.append(p);if(isUser)byId('q')?.classList.add('mitra-quick-used');if(helpLog)helpLog.scrollTop=helpLog.scrollHeight;return p;
  }
  function speakReply(text){
    if(!byId('speakReplies')?.checked||!('speechSynthesis'in window))return;
    speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);
    const lang=helpLanguage();utterance.lang=lang==='hi'?'hi-IN':lang==='en'?'en-IN':'bn-IN';utterance.rate=.95;utterance.pitch=1.02;speechSynthesis.speak(utterance);
  }
  function addSectionLink(key){
    const targets={
      admission:['Open the admission enquiry form ↗','#enquiry'],
      fees:['Ask about fees ↗','#enquiry'],
      classes:['Explore classes and courses ↗','#classes'],
      timing:['Ask about current batch timings ↗','#enquiry'],
      demo:['Request a free demo class ↗','https://wa.me/918101375578?text='+encodeURIComponent('Hello ECAT, I would like to request a free demo class.')],
      about:['Explore ECAT programmes ↗','#classes'],
      location:['View ECAT learning centres ↗','#learning-points'],
      route:['Open the ECAT Route Finder ↗','#route'],
      mentor:['Ask for mentor guidance ↗','https://wa.me/918900032981?text='+encodeURIComponent('Hello ECAT, I would like counselling and mentor guidance.')],
      entrance:['Explore entrance preparation ↗','#classes'],
      project:['Ask the teaching team about study support ↗','https://wa.me/918101375578?text='+encodeURIComponent('Hello ECAT, I need help with a school project or homework.')]
    };
    const target=targets[key];if(!target)return;
    const box=document.createElement('div');box.className='mitra-handoff';
    const a=document.createElement('a');a.textContent=target[0];a.href=target[1];
    if(/^https:\/\//.test(target[1])){a.target='_blank';a.rel='noopener noreferrer';}
    box.append(a);helpLog?.append(box);if(helpLog)helpLog.scrollTop=helpLog.scrollHeight;
  }
  function addHandoff(){
    const box=document.createElement('div');box.className='mitra-handoff';
    addLink(box,'Coaching · 8101375578','https://wa.me/918101375578?text='+encodeURIComponent('Hello ECAT, I need help with classes / admission details.'));
    addLink(box,'Counselling · 8900032981','https://wa.me/918900032981?text='+encodeURIComponent('Hello ECAT, I need counselling and mentor guidance from Hiranmoy Chatterjee.'));
    helpLog?.append(box);if(helpLog)helpLog.scrollTop=helpLog.scrollHeight;
  }
  function addAdmissionHandoff(lang){
    const labels={
      bi:{whatsapp:'Coaching WhatsApp · 8101375578',call:'Call ECAT · 7003818850'},
      bn:{whatsapp:'Coaching WhatsApp করুন · 8101375578',call:'ECAT-এ ফোন করুন · 7003818850'},
      en:{whatsapp:'WhatsApp for admission · 8101375578',call:'Call ECAT · 7003818850'},
      hi:{whatsapp:'Admission के लिए WhatsApp · 8101375578',call:'ECAT को कॉल करें · 7003818850'}
    };
    const copy=labels[lang]||labels.en;
    const box=document.createElement('div');box.className='mitra-handoff';
    addLink(box,copy.whatsapp,'https://wa.me/918101375578?text='+encodeURIComponent('Hello ECAT, I would like admission information.'));
    const call=document.createElement('a');
    call.textContent=copy.call;call.href='tel:+917003818850';call.className='mitra-contact-call';
    box.append(call);
    helpLog?.append(box);if(helpLog)helpLog.scrollTop=helpLog.scrollHeight;
  }
  function answerKey(question){
    const q=String(question??'').toLowerCase().replace(/\s+/g,' ').trim();

    if(/fee|fees|tuition charge|cost|payment|scholarship|financial support|ফি|বেতন|টাকা|বিনামূল্যে|ফ্রি|शुल्क|फीस|निःशुल्क|मुफ्त/.test(q))return 'fees';
    if(/free demo|demo class|trial class|ডেমো ক্লাস|ফ্রি ডেমো|डेमो क्लास|मुफ्त डेमो/.test(q))return 'demo';
    if(/hir[a]?nmoy|subha chatterjee|mentor|guide|doctor|lawyer|counselling|counseling|মেন্টর|গাইড|কাউন্সেলিং|হিরণ্ময়|डॉक्टर|वकील|परामर्श|मार्गदर्शक/.test(q))return 'mentor';
    if(/route finder|find my route|directions to ecat|distance to ecat|travel time to ecat|school route|landmark route|রুট ফাইন্ডার|রুট দেখাও|পথ দেখাও|मार्ग खोजें|रूट फाइंडर/.test(q))return 'route';
    if(/w59x|712305|danrpur|danpur|gobindapur|babnan|puinan|address|location|where is ecat|কোথায়|ঠিকানা|দানরপুর|গোবিন্দপুর|পুয়িনান|বাবনান|पता|कहाँ|दानरपुर|पुइनान|बाबन/.test(q))return 'location';
    if(/2 jan(?:uary)? 2027|2nd jan(?:uary)? 2027|morning batch|bangla medium batch|bengali medium batch|batch timing|batch time|batch schedule|batch availability|available batch|current batch|batch details|ব্যাচের সময়|ব্যাচ|সকালের ব্যাচ|बैच की जानकारी|बैच का समय|২ জানুয়ারি ২০২৭|2 जनवरी 2027|सुबह का बैच/.test(q))return 'timing';
    if(/phone number|contact number|mobile number|whatsapp|call ecat|phone|telephone|email|যোগাযোগ|ফোন|নম্বর|হোয়াটসঅ্যাপ|संपर्क|फोन|नंबर|व्हाट्सऐप/.test(q))return 'contact';
    if(/admission|enrol|enrollment|apply|application|register|join|ভর্তি|ভর্তির নিয়ম|दाखिला|प्रवेश/.test(q))return 'admission';
    if(/about ecat|what is ecat|who are ecat|your mission|ecat mission|ইক্যাট কী|আপনারা কারা|পরিচিতি|ecat পরিচিতি|परिचय|ईकैट क्या है/.test(q))return 'about';
    if(/entrance preparation|entrance exam|jee|neet|clat|cuet|wbjee|jenpas|প্রবেশিকা|প্রবেশ পরীক্ষা|प्रवेश परीक्षा/.test(q))return 'entrance';
    if(/\b(?:photo|photos|google|gallery)\b|ছবি|গুগল|फोटो|गूगल/.test(q))return 'googlePhotos';

    // Concept, subject and homework questions must not be mistaken for a class-offering enquiry.
    const studyIntent=/\b(?:explain|define|solve|derive|why|how\s+does|how\s+do|formula|law|difference\s+between|summary|summarize|meaning|calculate|compute|prove|demonstrate|describe|discuss|homework|assignment|exercise|numerical|theorem|equation|photosynthesis|calculus|algebra|trigonometry|geometry|physics|chemistry|biology|grammar|literature|electricity|voltage|current|resistance|force|momentum|ohm'?s)\b/i;
    if(studyIntent.test(q))return 'unknown';

    // Only classify a question as "classes" when it asks what ECAT offers or supports.
    // Merely mentioning a school level (for example, "Class 10") is not enough.
    const offeringIntent=/\b(?:what|which|do you have|does ecat have|do you offer|does ecat offer|do you teach|does ecat teach|are there|is there|tell me|list|available|offered|offer|provide|support|supported)\b/i;
    const programmeTerms=/\b(?:class(?:es)?|grades?|courses?|streams?|boards?|mediums?|wbbse|wbchse|cbse|cisce|icse|isc|play group|playgroup|ukg|science|commerce|arts|bengali medium|bangla medium|english medium|অনলাইন ক্লাস|কোন ক্লাস|কোন শ্রেণি|বাংলা মাধ্যম|ইংরেজি মাধ্যম|কোন বোর্ড|কোন মাধ্যম|कौन सी कक्षा|कौन सा बोर्ड|बंगाली माध्यम|अंग्रेज़ी माध्यम|कौन सा माध्यम)\b/i;
    if(offeringIntent.test(q)&&programmeTerms.test(q))return 'classes';

    return 'unknown';
  }
  let inappropriateAttempts=0;
  function askMitra(question){
    const message=String(question??'').replace(/[\u0000-\u001F\u007F]/g,' ').replace(/\s+/g,' ').trim().slice(0,300);
    if(message.length<2){if(helpStatus)helpStatus.textContent='Please enter at least two characters.';return;}
    const q=message;
    const lang=helpLanguage();
    const abusive=/(\b(?:fuck|fucking|motherfucker|bitch|bastard|asshole|cunt|dickhead|slut|whore|nigger|faggot|madarchod|bhenchod|behenchod|chutiya|gaand|gandu|harami|randi|bhosd)\b|চোদা|চুদ|খানকি|মাগি|বোকাচোদা|হারামজাদা)/i.test(q);
    addMessage(message,true);
    if(abusive){
      inappropriateAttempts++;
      const warning=lang==='hi'
        ?'आधिकारिक चेतावनी: यह एक शैक्षणिक मंच है। अपमानजनक, अश्लील, धमकी भरी या भेदभावपूर्ण भाषा स्वीकार्य नहीं है। इस संदेश का उत्तर नहीं दिया जाएगा। कृपया सम्मानपूर्वक बात करें और पढ़ाई से जुड़ा प्रश्न पूछें। बार-बार दुरुपयोग करने पर यह चैट बंद की जा सकती है।'
        :lang==='en'
          ?'OFFICIAL WARNING: This is an educational learning platform. Abusive, obscene, threatening or discriminatory language is not acceptable. This message will not be answered. Please communicate respectfully and ask an academic or learning-related question. Repeated misuse may result in this chat being disabled.'
          :'OFFICIAL WARNING: এটি একটি শিক্ষামূলক প্ল্যাটফর্ম। অশালীন, অপমানজনক, হুমকিমূলক বা বৈষম্যমূলক ভাষা গ্রহণযোগ্য নয়। এই বার্তার উত্তর দেওয়া হবে না। অনুগ্রহ করে ভদ্রভাবে কথা বলুন এবং পড়াশোনা-সংক্রান্ত প্রশ্ন করুন। বারবার অপব্যবহার করলে এই চ্যাট বন্ধ করা হতে পারে।';
      addMessage(warning);speakReply(warning);
      if(inappropriateAttempts>=3){if(helpInput)helpInput.disabled=true;if(helpStatus)helpStatus.textContent='Chat disabled after repeated misuse. Please contact ECAT respectfully for academic support.';}
      return;
    }
    const key=answerKey(q),answer=answers[lang][key]||answers.en.unknown;
    addMessage(answer);
    // Keep each Mitra reply focused on the student's actual question.
    if(key==='unknown'||key==='contact')addHandoff();
    addSectionLink(key);
    if(key==='admission')addAdmissionHandoff(lang);
    if(key==='googlePhotos'){const box=document.createElement('div');box.className='mitra-handoff';addLink(box,'Open ECAT Google photos ↗','https://www.google.com/maps/search/?api=1&query=ECAT%20Danrpur%20Hooghly&query_place_id=ChIJ09U2y-SL-DkRdmEpDDVVNIk');helpLog?.append(box);}
    speakReply(answer);
  }
  // Standard ECAT questions are answered here before Mitra loads Turnstile or contacts a Worker.
  window.ECAT_MITRA_LOCAL_ANSWER = function(question){
    const text=String(question??'').trim();
    const key=answerKey(text);
    const abusive=/\\b(?:fuck|fucking|motherfucker|bitch|bastard|asshole|cunt|dickhead|slut|whore|nigger|faggot|madarchod|bhenchod|behenchod|chutiya|gaand|gandu|harami|randi|bhosd)\\b|চোদা|চুদ|খানকি|মাগি|বোকাচোদা|হারামজাদা/i.test(text);
    if(key==='unknown'&&!abusive)return false;
    askMitra(text);
    return true;
  };
  window.ECAT_MITRA_LOCAL_FALLBACK = window.ECAT_MITRA_LOCAL_ANSWER;
  window.ECAT_MITRA_LOCAL_HANDOFF = function(question){
    askMitra(String(question??'').trim());
    return true;
  };
  function buildQuickQuestions(){
    const holder=byId('q');if(!holder)return;holder.replaceChildren();
    ((window.ECAT_MITRA_AI_ENABLED?academicQuickLabels:quickLabels)[helpLanguage()]||(window.ECAT_MITRA_AI_ENABLED?academicQuickLabels:quickLabels).bi).forEach(label=>{
      const button=document.createElement('button');button.type='button';button.textContent=label;
      button.addEventListener('click',()=>{if(!window.ECAT_MITRA_AI_ENABLED)askMitra(label);});holder.append(button);
    });
  }
  function openHelp(){if(!helpPanel)return;helpPanel.hidden=false;helpButton?.setAttribute('aria-expanded','true');byId('barMitraOpen')?.setAttribute('aria-expanded','true');if(!helpLog.children.length)addMessage(answers[helpLanguage()].welcome);buildQuickQuestions();helpInput?.focus();}
  function closeHelp(){if(!helpPanel)return;helpPanel.hidden=true;helpButton?.setAttribute('aria-expanded','false');byId('barMitraOpen')?.setAttribute('aria-expanded','false');if(recognition){try{recognition.stop();}catch(error){}recognition=null;}if('speechSynthesis'in window)speechSynthesis.cancel();}
  helpButton?.addEventListener('click',()=>{if(helpPanel.hidden)openHelp();else closeHelp();});
  byId('barMitraOpen')?.addEventListener('click',openHelp);
  byId('methodMitraOpen')?.addEventListener('click',openHelp);
  byId('helpClose')?.addEventListener('click',closeHelp);
  helpLang?.addEventListener('change',()=>{buildQuickQuestions();if(helpStatus)helpStatus.textContent='Language changed.';});
  byId('cf')?.addEventListener('submit',event=>{
    event.preventDefault();
    if(window.ECAT_MITRA_AI_ENABLED)return;
    if(helpInput?.value.trim()){askMitra(helpInput.value);helpInput.value='';}
  });
  byId('voiceStop')?.addEventListener('click',()=>{if(recognition){try{recognition.stop();}catch(error){}recognition=null;}if('speechSynthesis'in window)speechSynthesis.cancel();if(helpStatus)helpStatus.textContent='Voice stopped.';});
  byId('voiceAsk')?.addEventListener('click',()=>{
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){if(helpStatus)helpStatus.textContent='Voice input is not available in this browser. Please type your question.';return;}
    if(recognition){try{recognition.stop();}catch(error){}}
    recognition=new SR();recognition.lang=helpLanguage()==='hi'?'hi-IN':helpLanguage()==='en'?'en-IN':'bn-IN';recognition.interimResults=false;recognition.maxAlternatives=1;
    if(helpStatus)helpStatus.textContent='Listening… Speak now.';
    recognition.onresult=event=>{const heard=event.results[0][0].transcript;if(helpInput)helpInput.value=heard;askMitra(heard);if(helpInput)helpInput.value='';};
    recognition.onerror=event=>{if(helpStatus)helpStatus.textContent='Microphone: '+event.error+'. You can type your question instead.';};
    recognition.onend=()=>{recognition=null;if(helpStatus)helpStatus.textContent='Voice input ended. Text help is ready.';};
    try{recognition.start();}catch(error){if(helpStatus)helpStatus.textContent='Microphone could not start. Check browser permission.';}
  });
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&helpPanel&&!helpPanel.hidden)closeHelp();});
  document.addEventListener('pointerdown',event=>{if(helpPanel&&!helpPanel.hidden&&!helpPanel.contains(event.target)&&!helpButton?.contains(event.target))closeHelp();});
  buildQuickQuestions();
})();
