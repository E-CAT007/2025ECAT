(() => {
"use strict";
function markUnavailableImages(){
  document.querySelectorAll("img[data-local-artwork]").forEach((image)=>{
    const unavailable=()=>{
      const frame=image.closest(".ecat-image-frame");
      if(!frame)return;
      image.hidden=true;
      image.setAttribute("aria-hidden","true");
      frame.classList.add("is-pending");
    };
    image.addEventListener("error",unavailable,{once:true});
    if(image.complete&&image.naturalWidth===0)unavailable();
  });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",markUnavailableImages,{once:true});
else markUnavailableImages();
})();