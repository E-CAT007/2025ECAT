/* ECAT Sound Studio
   Original Web Audio tones only. Audio is opt-in; game music never autoplays. */
(() => {
  "use strict";
  if (window.ECATSound) return;
  const storage = {
    read(key,fallback){try{const value=localStorage.getItem(key);return value===null?fallback:value;}catch(_){return fallback;}},
    write(key,value){try{localStorage.setItem(key,value);}catch(_){}}
  };
  let enabled=storage.read("ecat-sound-enabled","false")==="true";
  const savedVolume=Number(storage.read("ecat-sound-volume","68"));
  let volume=Number.isFinite(savedVolume)?Math.max(0,Math.min(100,savedVolume)):68;
  let context=null,master=null,musicTimer=null,musicOn=false,musicStep=0,themeTimer=null,themeOn=false,themeStep=0;
  function getContext(){
    if(context)return context;
    const AudioContext=window.AudioContext||window.webkitAudioContext;
    if(!AudioContext)return null;
    context=new AudioContext();master=context.createGain();master.gain.value=enabled?volume/100:0;master.connect(context.destination);return context;
  }
  function resume(){
    const ctx=getContext();
    if(ctx&&ctx.state==="suspended")ctx.resume().catch(()=>{});
    return ctx;
  }
  function setMaster(){
    if(master&&context)master.gain.setTargetAtTime(enabled?volume/100:0,context.currentTime,.035);
  }
  function tone(frequency,duration,level,type,slideTo,delay){
    const ctx=resume();if(!ctx||!master||document.hidden)return;
    const start=ctx.currentTime+(delay||0),oscillator=ctx.createOscillator(),envelope=ctx.createGain();
    oscillator.type=type||"sine";oscillator.frequency.setValueAtTime(frequency,start);
    if(slideTo)oscillator.frequency.exponentialRampToValueAtTime(slideTo,start+duration);
    envelope.gain.setValueAtTime(.0001,start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002,level),start+Math.min(.018,duration*.25));
    envelope.gain.exponentialRampToValueAtTime(.0001,start+duration);
    oscillator.connect(envelope);envelope.connect(master);oscillator.start(start);oscillator.stop(start+duration+.015);
  }
  function ambientTone(frequency,duration,level,delay){
    const ctx=resume();if(!ctx||!master||document.hidden)return;
    const start=ctx.currentTime+(delay||0),oscillator=ctx.createOscillator(),envelope=ctx.createGain();
    oscillator.type="sine";oscillator.frequency.setValueAtTime(frequency,start);
    envelope.gain.setValueAtTime(.0001,start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.00015,level),start+.22);
    envelope.gain.setValueAtTime(Math.max(.00015,level),start+Math.max(.24,duration-.42));
    envelope.gain.exponentialRampToValueAtTime(.0001,start+duration);
    oscillator.connect(envelope);envelope.connect(master);oscillator.start(start);oscillator.stop(start+duration+.02);
  }
  const patterns={
    click(){tone(760,.045,.038,"sine");tone(1120,.035,.015,"sine",null,.012);},
    navigate(){tone(390,.115,.035,"triangle",710);},
    action(){tone(523.25,.085,.035,"sine");tone(659.25,.095,.027,"sine",null,.055);},
    start(){[392,523.25,659.25,783.99].forEach((n,i)=>tone(n,.12,.04,"triangle",null,i*.065));},
    correct(){[659.25,783.99,987.77].forEach((n,i)=>tone(n,.16,.045,"sine",null,i*.075));},
    wrong(){tone(246.94,.11,.026,"triangle",205);tone(196,.13,.022,"sine",null,.09);},
    victory(){[523.25,659.25,783.99,1046.5,1318.5].forEach((n,i)=>tone(n,.22,.048,"triangle",null,i*.095));},
    notification(){tone(880,.12,.04,"sine");tone(1174.66,.15,.028,"sine",null,.09);},
    error(){tone(293.66,.12,.026,"triangle",220);},
    ai(){[440,587.33,880].forEach((n,i)=>tone(n,.2,.035,"sine",null,i*.11));}
  };
  function play(name){if(!enabled||!patterns[name]||!resume())return false;patterns[name]();return true;}
  function updateControls(){
    const button=document.getElementById("snd"),theme=document.getElementById("ecatThemeToggle"),music=document.getElementById("ecatMusicToggle");
    if(button){button.textContent=enabled?"🔊 Sound on":"🔈 Sound off";button.setAttribute("aria-pressed",String(enabled));button.setAttribute("aria-label",enabled?"Turn website sounds off":"Turn website sounds on");button.title=enabled?"Turn website sounds off":"Turn website sounds on";}
    if(theme){theme.textContent=themeOn?"♫ Theme on":"♫ Calm theme";theme.setAttribute("aria-pressed",String(themeOn));theme.title=themeOn?"Stop the calm ECAT theme":"Play the calm ECAT theme";}
    if(music){music.textContent=musicOn?"♫ Arcade on":"♫ Arcade music";music.setAttribute("aria-pressed",String(musicOn));music.title=musicOn?"Stop arcade background music":"Start optional arcade background music";}
  }
  function stopMusic(){if(musicTimer)clearInterval(musicTimer);musicTimer=null;musicOn=false;updateControls();}
  function stopTheme(){if(themeTimer)clearInterval(themeTimer);themeTimer=null;themeOn=false;updateControls();}
  function setEnabled(value,welcome){
    enabled=Boolean(value);storage.write("ecat-sound-enabled",String(enabled));
    if(!enabled){stopTheme();stopMusic();}else resume();
    setMaster();updateControls();if(enabled&&welcome)play("notification");
  }
  const melody=[523.25,659.25,783.99,659.25,587.33,783.99,880,783.99,523.25,659.25,880,783.99,587.33,659.25,783.99,659.25];
  const bass=[130.81,110,146.83,98];
  function musicTick(){
    if(!musicOn||!enabled||document.hidden)return;
    const beat=musicStep%16;tone(melody[beat],.19,.021,"triangle");
    if(beat%4===0)tone(bass[Math.floor(beat/4)],.34,.025,"sine");
    if(beat%8===0)tone(melody[beat]/2,.52,.013,"sine");
    musicStep=(musicStep+1)%16;
  }
  const calmMelody=[523.25,587.33,659.25,587.33,493.88,587.33,659.25,587.33,523.25,493.88,440,493.88];
  const calmChords=[[261.63,329.63,392],[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66]];
  function themeTick(){
    if(!themeOn||!enabled||document.hidden)return;
    const beat=themeStep%12;
    ambientTone(calmMelody[beat],.95,.008);
    if(beat%3===0)calmChords[Math.floor(beat/3)].forEach((note,index)=>ambientTone(note,2.35,.0045,index*.035));
    themeStep=(themeStep+1)%12;
  }
  function startTheme(){
    if(!enabled)setEnabled(true,false);
    stopMusic();stopTheme();themeOn=true;themeStep=0;themeTick();themeTimer=setInterval(themeTick,700);updateControls();
  }
  const gamePage=/game|arcade|activities|quiz/i.test(location.pathname);
  function startMusic(){
    if(!gamePage)return;
    if(!enabled)setEnabled(true,false);
    stopTheme();stopMusic();musicOn=true;musicStep=0;musicTick();musicTimer=setInterval(musicTick,270);updateControls();
  }
  // Keep audio controls in normal document flow so they never cover page content.
  const dock=document.createElement("div");
  dock.id="ecatSoundDock";
  dock.setAttribute("role","group");
  dock.setAttribute("aria-label","ECAT sound and music controls");

  const toggle=document.createElement("button");
  toggle.id="ecatSoundToggle";
  toggle.type="button";
  toggle.className="ecat-sound-toggle";
  toggle.textContent="♫ Sound settings";
  toggle.setAttribute("aria-expanded","false");
  toggle.setAttribute("aria-controls","ecatSoundControls");

  const controls=document.createElement("div");
  controls.id="ecatSoundControls";
  controls.className="ecat-sound-controls";
  controls.hidden=true;

  let button=document.getElementById("snd");
  if(!button){button=document.createElement("button");button.id="snd";button.type="button";}
  controls.append(button);

  const label=document.createElement("label");
  label.className="ecat-sound-volume";
  label.htmlFor="ecatSoundVolume";
  const caption=document.createElement("span");
  caption.textContent="Volume";
  const slider=document.createElement("input");
  slider.id="ecatSoundVolume";
  slider.type="range";
  slider.min="0";
  slider.max="100";
  slider.step="5";
  slider.value=String(volume);
  slider.setAttribute("aria-label","ECAT sound volume");
  label.append(caption,slider);
  controls.append(label);

  const themeButton=document.createElement("button");
  themeButton.id="ecatThemeToggle";
  themeButton.type="button";
  themeButton.className="ecat-theme-toggle";
  themeButton.textContent="♫ Calm theme";
  themeButton.setAttribute("aria-pressed","false");
  controls.append(themeButton);

  let musicButton=null;
  if(gamePage){
    musicButton=document.createElement("button");
    musicButton.id="ecatMusicToggle";
    musicButton.type="button";
    musicButton.className="ecat-music-toggle";
    musicButton.textContent="♫ Arcade music";
    controls.append(musicButton);
  }

  const state=document.createElement("span");
  state.className="ecat-sound-state";
  state.setAttribute("aria-live","polite");
  controls.append(state);
  dock.append(toggle,controls);
  document.body.append(dock);
  if(document.querySelector(".bar")) document.body.classList.add("ecat-home-sound");

  toggle.addEventListener("click",()=>{
    const expanded=toggle.getAttribute("aria-expanded")!=="true";
    toggle.setAttribute("aria-expanded",String(expanded));
    controls.hidden=!expanded;
  });
  button.addEventListener("click",()=>setEnabled(!enabled,!enabled));
  slider.addEventListener("input",()=>{volume=Number(slider.value);storage.write("ecat-sound-volume",String(volume));setMaster();});
  themeButton.addEventListener("click",()=>{if(themeOn)stopTheme();else startTheme();});
  if(musicButton)musicButton.addEventListener("click",()=>{if(musicOn)stopMusic();else startMusic();});
  function targetFrom(target){return target&&target.closest?target.closest("button,a[href],summary,[role='button'],input[type='button'],input[type='submit']"):null;}
  function playForTarget(target){
    const el=targetFrom(target);if(!el||el.closest("#ecatSoundDock")||el.disabled||el.getAttribute("aria-disabled")==="true")return;
    if(el.matches("#ab,#barMitraOpen")){play("ai");return;}
    if(el.matches("[data-game-topic],.game-category,.quiz-option"))return;
    if(el.matches("a[href^='#'],nav a,.site-nav a")){play("navigate");return;}
    if(el.matches(".btn,.quiz-primary-button,.quiz-secondary-button,.game-link-primary,.game-link-secondary,.arcade-hero-jump")){play("action");return;}
    play("click");
  }
  let lastPointerTarget=null,lastPointerAt=0;
  document.addEventListener("pointerdown",event=>{const el=targetFrom(event.target);if(!el)return;lastPointerTarget=el;lastPointerAt=Date.now();playForTarget(el);},true);
  document.addEventListener("keydown",event=>{
    if(event.key!=="Enter"&&event.key!==" ")return;
    const el=targetFrom(event.target);if(!el||el===lastPointerTarget&&Date.now()-lastPointerAt<500)return;playForTarget(el);
  },true);
  document.addEventListener("visibilitychange",()=>{
    if(!context)return;
    if(document.hidden){if(musicTimer){clearInterval(musicTimer);musicTimer=null;}if(themeTimer){clearInterval(themeTimer);themeTimer=null;}context.suspend().catch(()=>{});}
    else{if(enabled)context.resume().catch(()=>{});if(themeOn&&!themeTimer){themeTick();themeTimer=setInterval(themeTick,700);}if(musicOn&&!musicTimer){musicTick();musicTimer=setInterval(musicTick,270);}}
  });
  window.ECATSound={play,setEnabled(value){setEnabled(value,false);},get enabled(){return enabled;},get volume(){return volume;},get themeOn(){return themeOn;},get musicOn(){return musicOn;}};
  updateControls();
})();
