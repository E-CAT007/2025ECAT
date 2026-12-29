
/* ===== ECAT premium interactions: scroll progress, reveal, card tilt, back-to-top ===== */
(()=>{
  const root=document.documentElement;
  const progress=document.getElementById('pageProgress');
  const topBtn=document.getElementById('toTop');
  let scrollTick=false;
  function onScroll(){
    if(scrollTick)return;
    scrollTick=true;
    requestAnimationFrame(()=>{
      const max=document.documentElement.scrollHeight-innerHeight;
      const pct=max>0?(scrollY/max)*100:0;
      if(progress)progress.style.width=pct+'%';
      if(topBtn)topBtn.classList.toggle('visible',scrollY>480);
      scrollTick=false;
    });
  }
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  if(topBtn)topBtn.addEventListener('click',()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));

  // Reveal sections and learning cards as they enter the viewport.
  const revealTargets=[...document.querySelectorAll('#campus-gallery .gallery-heading,#campus-gallery .programme-slideshow,#showcase .showcase-heading,#showcase .ad-carousel,#classes h2,#classes .card,#classes .grid,#method .method-platform-heading,#method .method-next-panel,#method h2,#method ol li,#route h2,#connect .connect-heading,#connect .connect-card,#connect .review-highlight,#connect .connect-address,#enquiry h2,#enquiry form,footer h2,footer p,.trust-item,.learning-point-card,.mentor-profile-card,.share-shell')];
  revealTargets.forEach((el,i)=>{el.classList.add('reveal');el.classList.add('reveal-delay-'+(i%5));});
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    root.classList.add('reveal-ready');
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}});
    },{threshold:.12,rootMargin:'0px 0px -35px 0px'});
    revealTargets.forEach(el=>observer.observe(el));
  }else{revealTargets.forEach(el=>el.classList.add('is-visible'));}

  // Gentle desktop-only card tilt; no movement on touch devices.
  if(matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.querySelectorAll('#classes .card,.trust-item').forEach(card=>{
      card.addEventListener('pointermove',e=>{
        const r=card.getBoundingClientRect();
        const x=(e.clientX-r.left)/r.width-.5;
        const y=(e.clientY-r.top)/r.height-.5;
        card.style.transform=`perspective(850px) rotateX(${(-y*3).toFixed(2)}deg) rotateY(${(x*3).toFixed(2)}deg) translateY(-5px)`;
      });
      card.addEventListener('pointerleave',()=>{card.style.transform='';});
    });
  }
})();
