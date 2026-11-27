/* Presentation Mode: six slides, progress indicators, keyboard navigation, previous/next. No timer. */
(function(){
  var X = window.TSX, $ = X.$, $$ = X.$$, pres = $('#pres');
  if (!pres) return;
  var slides = $$('#pStage .slide'), cur = 0, openState = false, lastFocus = null, built = {};
  $('#pProg').innerHTML = slides.map(function(s, i){ return '<button role="tab" aria-label="Slide ' + (i + 1) + ': ' + s.dataset.t + '" data-i="' + i + '"><i></i></button>'; }).join('');
  $('#pSeg').innerHTML = slides.map(function(s, i){ return '<span data-i="' + i + '">' + s.dataset.t + '</span>'; }).join('');
  $$('#pProg button').forEach(function(b){ b.onclick = function(){ go(+b.dataset.i); }; });

  function slideCharts(i){
    if (!window.Chart || built[i]) return;
    var a = X.kpi(X.rows('D1')), b = X.kpi(X.rows('D2')), t = function(s){ return {display:true, text:s, color:'#4b5a80', font:{weight:'600'}}; };
    if (i === 2){
      var bc = X.byCh(X.rows('D1')), cm = 0, pf = 0; bc.forEach(function(x){ cm += x.mkt; pf += x.prof; });
      new Chart($('#pc1'), {type:'bar', data:{labels:X.CHL, datasets:[{label:'Share of marketing cost', data:bc.map(function(x){return x.mkt / cm * 100;}), backgroundColor:'#8b5cf6', borderRadius:5},{label:'Share of profit', data:bc.map(function(x){return x.prof / pf * 100;}), backgroundColor:'#0891b2', borderRadius:5}]}, options:{responsive:true, maintainAspectRatio:false, animation:{duration:1000}, scales:{x:{title:t('Channel'), grid:{display:false}, ticks:{font:{size:10}}}, y:{title:t('Share of total (%)'), beginAtZero:true}}, plugins:{legend:{position:'bottom'}, tooltip:{callbacks:{label:function(c){return c.dataset.label + ': ' + c.parsed.y.toFixed(1) + '%';}}}}}});
      var m1 = X.monthly(X.rows('D1'), function(r){return X.kpi(r).k1;}), m2 = X.monthly(X.rows('D2'), function(r){return X.kpi(r).k1;});
      new Chart($('#pc2'), {type:'line', data:{labels:X.MON, datasets:[{label:'2025 original', data:m1, borderColor:'#8fa6ff', backgroundColor:'#8fa6ff', borderDash:[6,5], tension:.35, pointRadius:2},{label:'2026 simulated', data:m2, borderColor:'#0891b2', backgroundColor:'#0891b2', tension:.35, borderWidth:3, pointRadius:2}]}, options:{responsive:true, maintainAspectRatio:false, animation:{duration:1200}, interaction:{mode:'index', intersect:false}, scales:{x:{title:t('Month'), grid:{display:false}}, y:{title:t('Unattributed revenue (%)'), beginAtZero:true}}, plugins:{legend:{position:'bottom'}}}});
    }
    if (i === 4){
      var K = [['k1','KPI 1 Unattributed','%',1],['k2','KPI 2 Profit/order','$',2],['k3','KPI 3 Return','',2],['k4','KPI 4 Give-away','%',2],['k5','KPI 5 Repeat','%',1]];
      var f = function(k, v){ return (k[2] === '$' ? '$' : '') + v.toFixed(k[3]) + (k[2] === '%' ? '%' : ''); };
      new Chart($('#pc3'), {type:'bar', data:{labels:K.map(function(k){return k[1];}), datasets:[{label:'Relative change, 2026 vs 2025 (%)', data:K.map(function(k){return (b[k[0]] - a[k[0]]) / a[k[0]] * 100;}), backgroundColor:K.map(function(k, j){return j < 3 ? '#0891b2' : '#94a3b8';}), borderRadius:6}]}, options:{indexAxis:'y', responsive:true, maintainAspectRatio:false, animation:{duration:1200}, scales:{x:{title:t('Relative change vs 2025 (%)')}, y:{title:t('KPI'), grid:{display:false}, ticks:{font:{size:11}}}}, plugins:{legend:{display:false}, tooltip:{callbacks:{label:function(c){var k = K[c.dataIndex]; return f(k, a[k[0]]) + ' → ' + f(k, b[k[0]]) + ' (' + (c.parsed.x > 0 ? '+' : '−') + Math.abs(c.parsed.x).toFixed(1) + '%)';}}}}}});
      $('#pcmp').innerHTML = '<h4 style="margin-bottom:12px">2025 original → 2026 simulated</h4>' + K.map(function(k, j){ return '<div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--line);font-size:18px"><span style="color:#cdd8ff">' + k[1] + (j > 2 ? ' <span class="tag a">control</span>' : '') + '</span><b style="color:#fff;white-space:nowrap">' + f(k, a[k[0]]) + ' → ' + f(k, b[k[0]]) + '</b></div>'; }).join('');
    }
    built[i] = true;
  }
  function go(i){
    i = Math.max(0, Math.min(slides.length - 1, i)); cur = i;
    slides.forEach(function(s, j){ s.classList.toggle('on', j === i); });
    $$('#pProg button').forEach(function(b, j){ b.classList.toggle('done', j < i); b.classList.toggle('cur', j === i); b.setAttribute('aria-selected', j === i); });
    $$('#pSeg span').forEach(function(s, j){ s.classList.toggle('cur', j === i); });
    $('#pCount').textContent = 'Slide ' + (i + 1) + ' of ' + slides.length;
    $('#pPrev').disabled = i === 0; $('#pNext').disabled = i === slides.length - 1;
    $('#pPrev').style.opacity = i === 0 ? .4 : 1; $('#pNext').style.opacity = i === slides.length - 1 ? .4 : 1;
    slideCharts(i);
    if (window.gsap && !X.reduced){
      var kids = $$('.sno, h2, .cols > *, .lg, ul, p', slides[i]);
      gsap.fromTo(kids, {opacity:0, y:22}, {opacity:1, y:0, duration:.6, stagger:.06, ease:'power3.out', overwrite:true});
    }
    $('#pStage').scrollTop = 0;
  }
  function open(){
    if (openState) return; openState = true; lastFocus = document.activeElement;
    pres.classList.add('open'); document.documentElement.style.overflow = 'hidden';
    ['main', '#top', 'footer'].forEach(function(s){ var n = $(s); if (n) n.setAttribute('aria-hidden', 'true'); });
    if (window.lucide) lucide.createIcons();
    go(0); $('#pClose').focus();
  }
  function close(){
    if (!openState) return; openState = false; pres.classList.remove('open'); document.documentElement.style.overflow = '';
    ['main', '#top', 'footer'].forEach(function(s){ var n = $(s); if (n) n.removeAttribute('aria-hidden'); });
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $('#presBtn').onclick = open; $('#pClose').onclick = close;
  $('#pPrev').onclick = function(){ go(cur - 1); }; $('#pNext').onclick = function(){ go(cur + 1); };
  document.addEventListener('keydown', function(e){
    if (!openState) return;
    var k = e.key;
    if (k === 'Escape'){ close(); }
    else if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && document.activeElement && document.activeElement.tagName !== 'BUTTON')){ e.preventDefault(); go(cur + 1); }
    else if (k === 'ArrowLeft' || k === 'PageUp'){ e.preventDefault(); go(cur - 1); }
    else if (k === 'Home'){ e.preventDefault(); go(0); }
    else if (k === 'End'){ e.preventDefault(); go(slides.length - 1); }
    else if (/^[1-6]$/.test(k)){ go(+k - 1); }
    else if (k === 'Tab'){ var f = $$('button:not([disabled])', pres); if (!f.length) return; var first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); } }
  });
  window.TSPres = {open:open, close:close, go:go};
})();
