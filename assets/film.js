/* PAMOS – film z gotowego domu: odtwarzanie w sekcji (strona główna) i w okienku (/dom/). */
(function(){
  var SRC='/assets/video/celinow-dom.mp4', POSTER='/assets/video/celinow-dom-poster.jpg';
  var EN=(document.documentElement.lang||'').indexOf('en')===0;
  function makeVideo(){
    var v=document.createElement('video');
    v.src=SRC; v.poster=POSTER; v.controls=true; v.playsInline=true; v.preload='auto';
    v.setAttribute('playsinline',''); v.setAttribute('controlslist','nodownload');
    return v;
  }
  function track(action){
    if(window.dataLayer) window.dataLayer.push({event:'film_play',film_place:action});
  }
  // 1) sekcja na stronie głównej – klik w okładkę podmienia ją na wideo
  document.querySelectorAll('[data-film-inline]').forEach(function(box){
    var btn=box.querySelector('.film__start');
    if(!btn) return;
    btn.addEventListener('click',function(){
      var v=makeVideo();
      box.innerHTML=''; box.appendChild(v);
      var p=v.play(); if(p&&p.catch) p.catch(function(){});
      track('home');
    });
  });
  // 2) okienko z wideo (np. przycisk na galerii /dom/)
  var vlb=null, vid=null;
  function close(){ if(!vlb) return; vlb.classList.remove('open'); if(vid){vid.pause();} document.body.style.overflow=''; }
  function open(){
    if(!vlb){
      vlb=document.createElement('div'); vlb.className='vlb';
      vlb.setAttribute('role','dialog'); vlb.setAttribute('aria-modal','true');
      vlb.setAttribute('aria-label',EN?'Video: the finished house':'Film: gotowy dom');
      var x=document.createElement('button'); x.className='vlb__x'; x.type='button'; x.innerHTML='&times;';
      x.setAttribute('aria-label',EN?'Close':'Zamknij'); x.addEventListener('click',close);
      var box=document.createElement('div'); box.className='vlb__box';
      vid=makeVideo(); box.appendChild(vid);
      vlb.appendChild(x); vlb.appendChild(box);
      vlb.addEventListener('click',function(e){ if(e.target===vlb) close(); });
      document.body.appendChild(vlb);
    }
    vlb.classList.add('open'); document.body.style.overflow='hidden';
    var p=vid.play(); if(p&&p.catch) p.catch(function(){});
    track('dom');
  }
  document.querySelectorAll('[data-film-open]').forEach(function(b){
    b.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); open(); });
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });
})();
