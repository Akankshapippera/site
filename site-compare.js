/* Before vs After: Dataset 1 (2025 original) vs Dataset 2 (2026 simulated). All values calculated from the data. */
(function(){
  var X = window.TSX, $ = X.$, $$ = X.$$;
  if (!$('#cmp')) return;
  var a = X.kpi(X.rows('D1')), b = X.kpi(X.rows('D2'));
  var DEF = [
    {k:'k1', n:'KPI 1', t:'Unattributed revenue rate', f:function(v){return v.toFixed(1)+'%';}, mode:'pts', good:-1},
    {k:'k2', n:'KPI 2', t:'Profit per order', f:function(v){return X.money(v,2);}, mode:'pct', good:1},
    {k:'k3', n:'KPI 3', t:'Marketing return on spend', f:function(v){return v.toFixed(2);}, mode:'pct', good:1},
    {k:'k4', n:'KPI 4 · control', t:'Discount give-away rate', f:function(v){return v.toFixed(2)+'%';}, mode:'pts', good:0},
    {k:'k5', n:'KPI 5 · control', t:'Repeat customer rate', f:function(v){return v.toFixed(1)+'%';}, mode:'pts', good:0}
  ];
  function delta(d){
    var diff = b[d.k] - a[d.k], rel = diff / a[d.k] * 100, s = function(v){ return (v > 0 ? '+' : '−'); };
    if (d.mode === 'pts') return s(diff) + Math.abs(diff).toFixed(d.k === 'k4' ? 2 : 1) + ' pts' + (d.k === 'k1' ? ' (' + s(rel) + Math.abs(rel).toFixed(1) + '%)' : '');
    return s(rel) + Math.abs(rel).toFixed(1) + '%';
  }
  $('#cmp').innerHTML = DEF.map(function(d){
    var mx = Math.max(a[d.k], b[d.k]), cls = d.good === 0 ? 'flat' : 'good';
    return '<article class="cmpc reveal" data-k="'+d.k+'"><div class="kn">'+d.n+'</div><h4>'+d.t+'</h4><div class="bars">' +
      '<div class="barrow"><span>2025</span><div class="track"><div class="fill b" data-w="'+(a[d.k]/mx*100).toFixed(1)+'" data-v="'+a[d.k]+'" data-k="'+d.k+'">'+d.f(a[d.k])+'</div></div></div>' +
      '<div class="barrow"><span>2026</span><div class="track"><div class="fill a" data-w="'+(b[d.k]/mx*100).toFixed(1)+'" data-v="'+b[d.k]+'" data-k="'+d.k+'">'+d.f(b[d.k])+'</div></div></div></div>' +
      '<div class="delta '+cls+'">'+delta(d)+'<small>'+(d.good === 0 ? 'Control: stays about the same' : d.good < 0 ? 'Lower is better' : 'Higher is better')+'</small></div></article>';
  }).join('');
  var dP = b.prof - a.prof, dM = b.mkt - a.mkt;
  $('#valueRow').innerHTML =
    '<div class="card glow reveal"><div class="ic"><i data-lucide="piggy-bank"></i></div><h4>Total profit</h4><div class="bf" style="display:flex;gap:10px;align-items:baseline;flex-wrap:wrap"><s style="color:var(--dim)">'+X.money(a.prof,2)+'</s><b style="font-family:var(--head);font-size:24px;color:#fff">'+X.money(b.prof,2)+'</b></div><p class="small" style="margin-top:6px">'+(dP>=0?'+':'−')+X.money(Math.abs(dP),2)+' in the simulation, helped by lower marketing cost.</p></div>' +
    '<div class="card glow reveal"><div class="ic"><i data-lucide="megaphone"></i></div><h4>Marketing cost</h4><div style="display:flex;gap:10px;align-items:baseline;flex-wrap:wrap"><s style="color:var(--dim)">'+X.money(a.mkt,2)+'</s><b style="font-family:var(--head);font-size:24px;color:#fff">'+X.money(b.mkt,2)+'</b></div><p class="small" style="margin-top:6px">'+(dM>=0?'+':'−')+X.money(Math.abs(dM),2)+' from the two 9% budget cuts.</p></div>' +
    '<div class="card glow reveal"><div class="ic"><i data-lucide="search-check"></i></div><h4>Orders with no known source</h4><div style="display:flex;gap:10px;align-items:baseline;flex-wrap:wrap"><s style="color:var(--dim)">'+X.num(a.unN)+'</s><b style="font-family:var(--head);font-size:24px;color:#fff">'+X.num(b.unN)+'</b></div><p class="small" style="margin-top:6px">'+X.num(a.unN-b.unN)+' orders traced to a channel by the checkout question.</p></div>';

  var played = false;
  function play(){
    $$('#cmp .fill').forEach(function(f, i){
      var w = f.dataset.w + '%';
      if (!window.gsap || X.reduced){ f.style.width = w; return; }
      gsap.fromTo(f, {width:'0%'}, {width:w, duration:1.1, delay:.08 * i, ease:'power3.out'});
    });
    if (!window.gsap || X.reduced) return;
    $$('#cmp .delta').forEach(function(d, i){ gsap.fromTo(d, {opacity:0, y:12}, {opacity:1, y:0, duration:.6, delay:.5 + i * .08}); });
  }
  var cb = {};
  function charts(){
    if (cb.built || !window.Chart) return; cb.built = true;
    var b1 = X.byCh(X.rows('D1')), b2 = X.byCh(X.rows('D2')), ch = [0,1,2];
    var ax = function(xt, yt){ var t = function(s){return {display:true, text:s, color:'#4b5a80', font:{weight:'600'}};}; return {x:{title:t(xt), grid:{display:false}}, y:{title:t(yt), beginAtZero:true}}; };
    cb.c1 = new Chart($('#cb1'), {type:'bar', data:{labels:ch.map(function(c){return X.CHL[c];}), datasets:[{label:'2025 original', data:ch.map(function(c){return b1[c].roi;}), backgroundColor:'#8fa6ff', borderRadius:6},{label:'2026 simulated', data:ch.map(function(c){return b2[c].roi;}), backgroundColor:'#0891b2', borderRadius:6}]}, options:{responsive:true, maintainAspectRatio:false, animation:{duration:1200, easing:'easeOutQuart'}, scales:ax('Channel with marketing cost','Profit per $1 of marketing cost'), plugins:{legend:{position:'bottom'}, tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+c.parsed.y.toFixed(2);}}}}}});
    var m1 = X.monthly(X.rows('D1'), function(r){return X.kpi(r).k1;}), m2 = X.monthly(X.rows('D2'), function(r){return X.kpi(r).k1;});
    cb.c2 = new Chart($('#cb2'), {type:'line', data:{labels:X.MON, datasets:[{label:'2025 original', data:m1, borderColor:'#8fa6ff', backgroundColor:'#8fa6ff', borderDash:[6,5], tension:.35, pointRadius:3},{label:'2026 simulated', data:m2, borderColor:'#0891b2', backgroundColor:'#0891b2', tension:.35, borderWidth:3, pointRadius:3}]}, options:{responsive:true, maintainAspectRatio:false, interaction:{mode:'index', intersect:false}, animation:{duration:1400, easing:'easeOutQuart'}, scales:ax('Month','Unattributed revenue (% of net revenue)'), plugins:{legend:{position:'bottom'}, tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+c.parsed.y.toFixed(1)+'%';}}}}}});
  }
  window.TSCompare = {play:function(){ play(); charts(); }, a:a, b:b};
  $('#replay').onclick = function(){ play(); if (cb.c1){ cb.c1.reset(); cb.c1.update(); cb.c2.reset(); cb.c2.update(); } };
  if (!('IntersectionObserver' in window)){ play(); charts(); return; }
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting && !played){ played = true; play(); charts(); io.disconnect(); } }); }, {threshold:.15});
  io.observe($('#cmp'));
})();
