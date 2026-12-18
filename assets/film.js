/* PAMOS – filmy z gotowego domu:
   [data-film-inline]  okładka → wideo po kliknięciu (data-src / data-poster, domyślnie film z domu),
   [data-film-open]    wideo w okienku (/dom/),
   [data-film-loop]    wyciszone wideo w pętli, gra tylko gdy jest na ekranie. */
(function(){
  var SRC='/assets/video/celinow-dom.mp4', POSTER='/assets/video/celinow-dom-poster.jpg';
  var EN=(document.documentElement.lang||'').indexOf('en')===0;
  function makeVideo(src,poster){
    var v=document.createElement('video');
    v.src=src||SRC; v.poster=poster||POSTER; v.controls=true; v.playsInline=true; v.preload='auto';
    v.setAttribute('playsinline',''); v.setAttribute('controlslist','nodownload');
    return v;
  }
  function play(v){ var p=v.play(); if(p&&p.catch) p.catch(function(){}); }
  function track(place){ if(window.dataLayer) window.dataLayer.push({event:'film_play',film_place:place}); }

  // 1) okładka → wideo w miejscu
  document.querySelectorAll('[data-film-inline]').forEach(function(box){
    var btn=box.querySelector('.film__start');
    if(!btn) return;
    btn.addEventListener('click',function(){
      var v=makeVideo(box.getAttribute('data-src'),box.getAttribute('data-poster'));
      box.innerHTML=''; box.appendChild(v); play(v);
      track(box.getAttribute('data-film-inline')||'home');
    });
  });

  // 2) okienko z wideo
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
    play(vid); track('dom');
  }
  document.querySelectorAll('[data-film-open]').forEach(function(b){
    b.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); open(); });
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });

  // 3) wyciszona pętla – start na ekranie, pauza poza nim; bez autoodtwarzania przy „ogranicz ruch”
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-film-loop]').forEach(function(box){
    var v=box.querySelector('video'), snd=box.querySelector('.ext__snd');
    if(!v) return;
    var visible=false;
    function sync(){ if(visible && (!reduce || !v.muted)) play(v); else v.pause(); }
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ visible=es[0].isIntersecting; sync(); },{threshold:.35}).observe(box);
    } else { visible=true; sync(); }
    if(snd) snd.addEventListener('click',function(){
      v.muted=!v.muted;
      snd.setAttribute('aria-pressed',String(!v.muted));
      if(!v.muted){ v.currentTime=0; play(v); track('bryla'); } else sync();
    });
  });
})();
