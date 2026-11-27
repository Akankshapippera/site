/* Loader, hero, particles, scroll animations, navigation, tabs, lightbox, app embed. */
(function(){
  var X = window.TSX, $ = X.$, $$ = X.$$, reduced = X.reduced, hasG = !!window.gsap;
  if (reduced) document.documentElement.classList.add('reduced');
  if (!hasG) document.documentElement.classList.remove('js');
  if (window.lucide) try { lucide.createIcons(); } catch (e) {}
  if (hasG && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger, window.ScrollToPlugin);

  /* counters */
  function fmtC(n, o){ return (o.prefix || '') + Number(n).toLocaleString('en-US', {minimumFractionDigits:o.dec, maximumFractionDigits:o.dec}) + (o.suffix || ''); }
  function counter(node){
    if (node.dataset.done) return; node.dataset.done = 1;
    var o = {dec:+(node.dataset.dec || 0), suffix:node.dataset.suffix || '', prefix:node.dataset.prefix || ''}, to = +node.dataset.count;
    if (!hasG || reduced){ node.textContent = fmtC(to, o); return; }
    var v = {n:0}; gsap.to(v, {n:to, duration:1.8, ease:'power2.out', onUpdate:function(){ node.textContent = fmtC(v.n, o); }, onComplete:function(){ node.textContent = fmtC(to, o); }});
  }
  $$('[data-count]').forEach(function(n){ n.textContent = fmtC(0, {dec:+(n.dataset.dec || 0), suffix:n.dataset.suffix || '', prefix:n.dataset.prefix || ''}); });

  /* particles */
  (function(){
    var cv = $('#particles'), ctx = cv.getContext('2d'), P = [], W, H, run = true, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size(){ W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener('resize', size);
    var n = reduced ? 0 : Math.min(70, Math.round(innerWidth / 22));
    for (var i = 0; i < n; i++) P.push({x:Math.random() * W, y:Math.random() * H, r:Math.random() * 1.8 + .6, vx:(Math.random() - .5) * .25, vy:(Math.random() - .5) * .25, c:['#3b82f6', '#8b5cf6', '#0891b2'][i % 3]});
    function tick(){
      if (!run){ return; }
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++){
        var p = P[i]; p.x += p.vx; p.y += p.vy; if (p.x < 0) p.x = W; if (p.x > W) p.x = 0; if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath(); ctx.fillStyle = p.c; ctx.globalAlpha = .55; ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        for (var j = i + 1; j < P.length; j++){ var q = P[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy; if (d < 14000){ ctx.globalAlpha = (1 - d / 14000) * .18; ctx.strokeStyle = '#4f6fe0'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } }
      }
      requestAnimationFrame(tick);
    }
    document.addEventListener('visibilitychange', function(){ run = !document.hidden; if (run) tick(); });
    if (n) tick();
  })();

  /* hero entrance */
  function hero(){
    var word = $('#heroWord'), txt = word.textContent; word.setAttribute('aria-hidden', 'true');
    if (!hasG || reduced){ return; }
    word.innerHTML = txt.split('').map(function(c){ return '<span class="ch" style="display:inline-block">' + c + '</span>'; }).join('');
    word.style.background = 'none'; word.style.webkitTextFillColor = 'initial';
    var Wd = word.offsetWidth;
    $$('#heroWord .ch').forEach(function(s){ s.style.backgroundImage = 'linear-gradient(120deg,#2563eb,#7c3aed 55%,#0891b2)'; s.style.backgroundSize = Wd + 'px 100%'; s.style.backgroundPosition = (-s.offsetLeft) + 'px 0'; s.style.webkitBackgroundClip = 'text'; s.style.backgroundClip = 'text'; s.style.color = 'transparent'; });
    var tl = gsap.timeline({defaults:{ease:'power4.out'}});
    tl.from('.hero-kicker', {y:20, opacity:0, duration:.7})
      .from('#heroWord .ch', {yPercent:110, rotateX:-70, opacity:0, duration:1, stagger:.045}, '-=.35')
      .from('#tagline', {y:30, opacity:0, duration:.8}, '-=.5')
      .from('.hero p.intro, .hero > .hero-grid p.small', {y:24, opacity:0, duration:.7, stagger:.1}, '-=.5')
      .from('.team span', {y:20, opacity:0, scale:.9, duration:.5, stagger:.08}, '-=.4')
      .from('.hero-cta > *', {y:20, opacity:0, duration:.5, stagger:.08}, '-=.3')
      .from('.hstat', {y:30, opacity:0, duration:.6, stagger:.08}, '-=.3')
      .from('#scene > *', {scale:.6, opacity:0, duration:1.2, stagger:.1, ease:'back.out(1.4)'}, 0.3)
      .from('.top', {yPercent:-100, opacity:0, duration:.7}, 0.2)
      .add(function(){ $$('.hstat [data-count]').forEach(counter); }, '-=1');
  }

  /* loader */
  var t0 = performance.now(), loaded = false;
  function hideLoader(){
    if (loaded) return; loaded = true;
    var L = $('#loader'), done = function(){ L.style.display = 'none'; };
    if (hasG && !reduced){ gsap.to(L, {opacity:0, duration:.6, delay:Math.max(0, .9 - (performance.now() - t0) / 1000), ease:'power2.inOut', onComplete:done}); } else done();
    hero();
    if (!hasG) $$('[data-count]').forEach(counter);
  }
  if (document.readyState === 'complete') hideLoader(); else addEventListener('load', hideLoader);
  setTimeout(hideLoader, 3500);

  /* scroll animations */
  if (hasG && window.ScrollTrigger && !reduced){
    $$('.reveal').forEach(function(el){
      ScrollTrigger.create({trigger:el, start:'top 90%', once:true, onEnter:function(){ el.classList.add('in'); }});
    });
    $$('.sec-head h2').forEach(function(h){ gsap.from(h, {clipPath:'inset(0 100% 0 0)', duration:1.1, ease:'power3.inOut', scrollTrigger:{trigger:h, start:'top 90%', once:true}}); });
    $$('[data-count]').forEach(function(n){ if (n.closest('.hstat')) return; ScrollTrigger.create({trigger:n, start:'top 92%', once:true, onEnter:function(){ counter(n); }}); });
    gsap.to('.orb.o1', {y:-220, scrollTrigger:{trigger:document.body, start:'top top', end:'bottom bottom', scrub:1.2}});
    gsap.to('.orb.o2', {y:260, scrollTrigger:{trigger:document.body, start:'top top', end:'bottom bottom', scrub:1.2}});
    gsap.to('.grid-bg', {backgroundPositionY:'400px', ease:'none', scrollTrigger:{trigger:document.body, start:'top top', end:'bottom bottom', scrub:true}});
    gsap.to('.hero-grid', {y:-80, opacity:.25, ease:'none', scrollTrigger:{trigger:'#home', start:'top top', end:'bottom top', scrub:true}});
    gsap.to('#timeline', {'--tl':'100%', ease:'none', scrollTrigger:{trigger:'#timeline', start:'top 70%', end:'bottom 70%', scrub:true}});
    var sc = $('#scene');
    if (sc && matchMedia('(pointer:fine)').matches){ $('#home').addEventListener('mousemove', function(e){ var x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5); gsap.to(sc, {rotateY:x * 14, rotateX:-y * 10, duration:.8, ease:'power2.out'}); gsap.to('.orb.o1', {x:x * 60, duration:1.2}); }); }
    $$('.card, .btn, .kpi').forEach(function(c){ c.addEventListener('mousemove', function(e){ var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); }); });
  } else { $$('[data-count]').forEach(counter); $$('.reveal').forEach(function(e){ e.classList.add('in'); }); }

  /* nav highlighting from scroll position */
  var secs = window.TS_SECS || $$('main > section'), links = $$('.navlinks a, #railwrap a, #drawerList a');
  function setActive(id){ links.forEach(function(a){ a.classList.toggle('on', a.getAttribute('href') === '#' + id); }); }
  if ('IntersectionObserver' in window){
    var vis = {}, io = new IntersectionObserver(function(es){ es.forEach(function(e){ vis[e.target.id] = e.intersectionRatio; }); var best = null, bv = 0; Object.keys(vis).forEach(function(k){ if (vis[k] > bv){ bv = vis[k]; best = k; } }); if (best) setActive(best); }, {threshold:[0, .1, .25, .5, .75, 1], rootMargin:'-20% 0px -40% 0px'});
    secs.forEach(function(s){ io.observe(s); });
  }
  addEventListener('scroll', function(){ $('#top').classList.toggle('scrolled', scrollY > 30); }, {passive:true});

  /* smooth anchor scrolling */
  $$('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){
      var id = a.getAttribute('href').slice(1), t = id && document.getElementById(id); if (!t) return;
      e.preventDefault(); closeDrawer();
      if (hasG && window.ScrollToPlugin && !reduced) gsap.to(window, {scrollTo:{y:t, offsetY:56}, duration:1.1, ease:'power3.inOut'}); else t.scrollIntoView({behavior:reduced ? 'auto' : 'smooth'});
      history.replaceState(null, '', '#' + id);
    });
  });

  /* drawer */
  var drawer = $('#drawer');
  function openDrawer(b){ drawer.classList.add('open'); document.documentElement.style.overflow = 'hidden'; $$('#menuBtn,#allBtn').forEach(function(x){ x.setAttribute('aria-expanded', 'true'); }); $('#drawerClose').focus(); }
  function closeDrawer(){ drawer.classList.remove('open'); document.documentElement.style.overflow = ''; $$('#menuBtn,#allBtn').forEach(function(x){ x.setAttribute('aria-expanded', 'false'); }); }
  $('#menuBtn').onclick = openDrawer; $('#allBtn').onclick = openDrawer; $('#drawerClose').onclick = closeDrawer;
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape'){ closeDrawer(); closeLb(); } });

  /* tabs for dataset docs */
  $$('#dtabs button').forEach(function(b){ b.onclick = function(){ $$('#dtabs button').forEach(function(x){ x.classList.remove('on'); }); b.classList.add('on'); $$('.panel').forEach(function(p){ p.classList.toggle('on', p.id === b.dataset.p); }); }; });

  /* lightbox */
  var lb = $('#lightbox');
  function openLb(src){ $('#lbImg').src = src; lb.classList.add('open'); document.documentElement.style.overflow = 'hidden'; $('#lbClose').focus(); }
  function closeLb(){ if (!lb.classList.contains('open')) return; lb.classList.remove('open'); document.documentElement.style.overflow = ''; }
  $$('[data-zoom]').forEach(function(d){ d.onclick = function(){ openLb(d.dataset.zoom); }; d.onkeydown = function(e){ if (e.key === 'Enter') openLb(d.dataset.zoom); }; });
  $('#lbClose').onclick = closeLb;

  /* lazy embed of the working prototype */
  var fr = $('#appFrame');
  if (fr){
    var load = function(){ if (!fr.src || fr.src === location.href) fr.src = fr.dataset.src; };
    if ('IntersectionObserver' in window){ new IntersectionObserver(function(es, o){ if (es[0].isIntersecting){ load(); o.disconnect(); } }, {rootMargin:'400px'}).observe(fr); } else load();
  }

  /* refresh icons after dynamic content */
  if (window.lucide) try { lucide.createIcons(); } catch (e) {}
  if (window.ScrollTrigger) addEventListener('load', function(){ ScrollTrigger.refresh(); });
})();
