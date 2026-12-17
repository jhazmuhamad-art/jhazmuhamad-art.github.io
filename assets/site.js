/* JHAZ — small enhancements. The site works without this file. */
(function(){
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* clock in the bar: Rotterdam time */
  function tick(){ var ck = document.querySelector('.clock time'); if(!ck) return; try{ ck.textContent = new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Amsterdam'}).format(new Date()) }catch(e){} }
  tick(); if(!window.__ck){ window.__ck = setInterval(tick, 20000) }

  /* reveal on scroll */
  var rv = [].slice.call(document.querySelectorAll('.rv'));
  if(RM || !('IntersectionObserver' in window)){ rv.forEach(function(e){e.classList.add('in')}) }
  else{
    var io = new IntersectionObserver(function(es){ es.forEach(function(x){ if(x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target) } }) },{rootMargin:'0px 0px -8% 0px'});
    rv.forEach(function(e){ io.observe(e) });
  }

  /* overview: play a card's clip on hover (mouse only, never with reduced motion) */
  if(FINE && !RM){
    [].forEach.call(document.querySelectorAll('.card[data-clip]'), function(c){
      var v;
      c.addEventListener('mouseenter', function(){
        if(!v){ v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('aria-hidden','true'); v.preload = 'auto'; v.src = c.getAttribute('data-clip'); c.querySelector('.media').appendChild(v) }
        var p = v.play(); if(p && p.then) p.then(function(){ c.classList.add('playing') }).catch(function(){});
      });
      c.addEventListener('mouseleave', function(){ if(v){ v.pause(); c.classList.remove('playing') } });
    });
  }

  /* case videos: play only while visible; with reduced motion they show controls instead */
  var vids = [].slice.call(document.querySelectorAll('video[data-auto]'));
  if(RM){ vids.forEach(function(v){ v.removeAttribute('autoplay'); v.controls = true; v.pause && v.pause() }) }
  else if('IntersectionObserver' in window){
    vids.forEach(function(v){ v.controls = false });
    var vo = new IntersectionObserver(function(es){ es.forEach(function(x){ var v = x.target; if(x.isIntersecting){ if(v.preload==='none') v.preload='auto'; var p=v.play(); if(p&&p.catch) p.catch(function(){}) } else v.pause() }) },{threshold:.25});
    vids.forEach(function(v){ vo.observe(v) });
  }

  /* contact: copy address, compose into the visitor's own mail app */
  var MAIL = document.body.getAttribute('data-mail');
  function copy(txt, btn, ok){
    var o = btn.textContent;
    function done(m){ btn.textContent = m; setTimeout(function(){ btn.textContent = o }, 1800) }
    if(navigator.clipboard){ navigator.clipboard.writeText(txt).then(function(){ done(ok) }, function(){ done('Select it manually') }) } else done('Select it manually');
  }
  [].forEach.call(document.querySelectorAll('[data-copy]'), function(b){ b.hidden = false; b.addEventListener('click', function(){ copy(MAIL, b, 'Copied') }) });
  var f = document.getElementById('cf');
  if(f){
    var n = f.querySelector('#cfN'), m = f.querySelector('#cfM'), st = f.querySelector('#cfS');
    f.addEventListener('submit', function(e){ e.preventDefault(); if(!m.value.trim()){ st.textContent = 'Write something first.'; m.focus(); return }
      location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Hello from ' + (n.value || 'someone')) + '&body=' + encodeURIComponent(m.value) });
  }
})();
