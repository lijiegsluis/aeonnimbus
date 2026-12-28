(function(){
  var root=document.documentElement, $=function(s){return [].slice.call(document.querySelectorAll(s));};

  /* Theme: shares the 'theme' key with the main site, so the choice carries over */
  var tb=document.getElementById('theme');
  function label(){ tb.textContent=root.classList.contains('light')?'Dark':'Light'; }
  label();
  tb.addEventListener('click',function(){
    var l=root.classList.toggle('light');
    try{ localStorage.setItem('theme',l?'light':'dark'); }catch(e){}
    label();
  });

  /* Menus */
  var bar=document.querySelector('.bar'), ham=document.querySelector('.ham');
  function closeDrops(except){
    $('.drop').forEach(function(d){
      if(d===except) return;
      d.classList.remove('open'); d.querySelector('button').setAttribute('aria-expanded','false');
    });
  }
  $('.drop').forEach(function(d){
    var b=d.querySelector('button');
    b.addEventListener('click',function(){
      closeDrops(d);
      b.setAttribute('aria-expanded',String(d.classList.toggle('open')));
    });
  });
  function setNav(open){ bar.classList.toggle('nav-open',open); ham.setAttribute('aria-expanded',String(open)); if(!open) closeDrops(); }
  ham.addEventListener('click',function(){ setNav(!bar.classList.contains('nav-open')); });
  document.addEventListener('click',function(e){ if(!bar.contains(e.target)) setNav(false); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') setNav(false); });

  /* Highlight the section being read */
  var tabs=$('.tabs a');
  if(tabs.length){
    var secs=tabs.map(function(a){return document.querySelector(a.getAttribute('href'));}), wait=false;
    var mark=function(){
      wait=false;
      var i=-1;
      secs.forEach(function(s,n){ if(s.getBoundingClientRect().top<200) i=n; });
      if(innerHeight+scrollY>=root.scrollHeight-4) i=secs.length-1;
      tabs.forEach(function(a,n){ a.classList.toggle('on',n===i); });
    };
    addEventListener('scroll',function(){ if(!wait){ wait=true; requestAnimationFrame(mark); } },{passive:true});
    mark();
  }

  /* One video at a time */
  $('video').forEach(function(v){ v.addEventListener('play',function(){ $('video').forEach(function(o){ if(o!==v) o.pause(); }); }); });

  $('[data-year]').forEach(function(n){ n.textContent=new Date().getFullYear(); });
})();
