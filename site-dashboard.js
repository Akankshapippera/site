/* Interactive analytics dashboard. Everything is calculated live from the synthetic datasets. */
(function(){
  var X = window.TSX, $ = X.$, $$ = X.$$;
  if (!$('#charts') || !window.Chart) return;
  var CH = X.CH, CHL = X.CHL, COL = X.COL, MON = X.MON;
  var S = {set:'D1', m0:0, m1:11, dev:-1, reg:-1, ch:new Set([0,1,2,3,4])};
  var built = false, charts = {}, shown = {};
  var yearOf = {D1:'2025', D2:'2026'};

  /* ---------- filter UI ---------- */
  var mOpts = MON.map(function(m,i){return '<option value="'+i+'">'+X.MFULL[i]+'</option>';}).join('');
  $('#fM0').innerHTML = mOpts; $('#fM1').innerHTML = mOpts; $('#fM1').value = 11;
  X.DEV.forEach(function(d,i){ $('#fDev').insertAdjacentHTML('beforeend','<option value="'+i+'">'+d+'</option>'); });
  X.REG.forEach(function(d,i){ $('#fReg').insertAdjacentHTML('beforeend','<option value="'+i+'">'+d+'</option>'); });
  $('#fCh').innerHTML = CH.map(function(c,i){return '<button class="chip on" data-c="'+i+'" aria-pressed="true"><span class="dot" style="background:'+COL[i]+'"></span>'+CHL[i]+'</button>';}).join('');
  $$('#fSet button').forEach(function(b){ b.onclick = function(){ $$('#fSet button').forEach(function(x){x.classList.remove('on');}); b.classList.add('on'); S.set = b.dataset.v; update(); }; });
  $('#fM0').onchange = function(){ S.m0 = +this.value; if (S.m0 > S.m1){ S.m1 = S.m0; $('#fM1').value = S.m1; } update(); };
  $('#fM1').onchange = function(){ S.m1 = +this.value; if (S.m1 < S.m0){ S.m0 = S.m1; $('#fM0').value = S.m0; } update(); };
  $('#fDev').onchange = function(){ S.dev = +this.value; update(); };
  $('#fReg').onchange = function(){ S.reg = +this.value; update(); };
  $$('#fCh .chip').forEach(function(b){ b.onclick = function(){
    var i = +b.dataset.c;
    if (S.ch.has(i)){ if (S.ch.size === 1) return; S.ch.delete(i); } else S.ch.add(i);
    b.classList.toggle('on', S.ch.has(i)); b.setAttribute('aria-pressed', S.ch.has(i)); update();
  }; });
  $('#fReset').onclick = function(){
    S = {set:'D1', m0:0, m1:11, dev:-1, reg:-1, ch:new Set([0,1,2,3,4])};
    $('#fM0').value = 0; $('#fM1').value = 11; $('#fDev').value = -1; $('#fReg').value = -1; $('#fSearch').value = '';
    $$('#fCh .chip').forEach(function(b){ b.classList.add('on'); b.setAttribute('aria-pressed','true'); });
    $$('#fSet button').forEach(function(x,i){ x.classList.toggle('on', i === 0); });
    update();
  };
  $('#fSearch').oninput = function(){ drawOrders(); };

  /* ---------- KPI cards ---------- */
  var KDEF = [
    {id:'k1', n:'KPI 1', t:'Unattributed revenue rate', unit:'%', d:1, b:'Lower is better', dir:-1, mode:'pts'},
    {id:'k2', n:'KPI 2', t:'Profit per order', unit:'$', d:2, b:'Higher is better', dir:1, mode:'pct'},
    {id:'k3', n:'KPI 3', t:'Marketing return on spend', unit:'', d:2, b:'Higher is better', dir:1, mode:'pct'},
    {id:'k4', n:'KPI 4 · control', t:'Discount give-away rate', unit:'%', d:2, b:'Should stay about the same', dir:0, mode:'pts'},
    {id:'k5', n:'KPI 5 · control', t:'Repeat customer rate', unit:'%', d:1, b:'Should stay about the same', dir:0, mode:'pts'}
  ];
  $('#kpiRow').innerHTML = KDEF.map(function(k){
    return '<div class="kpi" id="kc-'+k.id+'"><div class="kn">'+k.n+'</div><div class="kt">'+k.t+'</div><div class="kv" data-v>0</div><div class="kb">'+k.b+'</div><span class="kd flat" data-d></span></div>';
  }).join('');
  var shownK = {};
  function fmtK(k, v){ return (k.unit === '$' ? '$' : '') + Number(v).toFixed(k.d) + (k.unit === '%' ? '%' : ''); }
  function setK(k, v){
    var node = $('#kc-'+k.id+' [data-v]'), from = shownK[k.id] == null ? 0 : shownK[k.id];
    shownK[k.id] = v;
    if (!window.gsap || X.reduced){ node.textContent = fmtK(k, v); return; }
    var o = {v:from};
    gsap.to(o, {v:v, duration:.9, ease:'power2.out', overwrite:true, onUpdate:function(){ node.textContent = fmtK(k, o.v); }, onComplete:function(){ node.textContent = fmtK(k, v); }});
  }

  /* ---------- helpers ---------- */
  function filt(set, withCh){ return X.rows(set, {m0:S.m0, m1:S.m1, dev:S.dev, reg:S.reg, ch: withCh === false ? null : S.ch}); }
  function pct(v, d){ return Number(v).toFixed(d == null ? 1 : d) + '%'; }
  function scaleOpts(xt, yt, extra){
    var o = {
      x:{title:{display:true, text:xt, color:'#4b5a80', font:{weight:'600'}}, grid:{display:false}, ticks:{maxRotation:0, autoSkip:true}},
      y:{title:{display:true, text:yt, color:'#4b5a80', font:{weight:'600'}}, beginAtZero:true}
    };
    if (extra) Object.keys(extra).forEach(function(k){ Object.assign(o[k], extra[k]); });
    return o;
  }
  function base(extra){
    var o = {responsive:true, maintainAspectRatio:false, interaction:{mode:'index', intersect:false}, animation:{duration:800, easing:'easeOutQuart'}, plugins:{legend:{position:'bottom'}}};
    return Object.assign(o, extra || {});
  }
  function setText(id, t){ var n = $('#'+id); if (n) n.textContent = t; }
  function mk(id, cfg){ charts[id] = new Chart($('#'+id), cfg); }

  /* ---------- build charts (first time visible) ---------- */
  function build(){
    mk('c1', {type:'line', data:{labels:[], datasets:[
      {label:'2025 original', data:[], borderColor:'#8fa6ff', backgroundColor:'#8fa6ff', borderDash:[6,5], tension:.35, pointRadius:3, spanGaps:true},
      {label:'2026 simulated', data:[], borderColor:'#0891b2', backgroundColor:'#0891b2', tension:.35, pointRadius:3, borderWidth:3, spanGaps:true}]},
      options:base({scales:scaleOpts('Month','Unattributed revenue (% of net revenue)'), plugins:{legend:{position:'bottom'}, tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+(c.parsed.y == null ? 'n/a' : c.parsed.y.toFixed(1)+'%');}}}}})});
    mk('c2', {type:'bar', data:{labels:[], datasets:[
      {label:'Share of marketing cost', data:[], backgroundColor:'#8b5cf6', borderRadius:6},
      {label:'Share of profit', data:[], backgroundColor:'#0891b2', borderRadius:6}]},
      options:base({scales:scaleOpts('Channel','Share of total (%)'), plugins:{legend:{position:'bottom'}, tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+c.parsed.y.toFixed(1)+'%';}}}}})});
    mk('c3', {type:'doughnut', data:{labels:[], datasets:[{data:[], backgroundColor:[], borderColor:'#ffffff', borderWidth:3, hoverOffset:12}]},
      options:base({cutout:'62%', interaction:{mode:'nearest', intersect:true}, plugins:{legend:{position:'bottom'}, tooltip:{callbacks:{label:function(c){var t = c.dataset.data.reduce(function(a,b){return a+b;},0); return c.label+': '+X.num(c.parsed)+' orders ('+(c.parsed/t*100).toFixed(1)+'%)';}}}}})});
    mk('c4', {type:'line', data:{labels:[], datasets:[]}, options:base({scales:scaleOpts('Month','Net revenue ($)', {y:{stacked:true}}), plugins:{legend:{position:'bottom'}, tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+X.money(c.parsed.y);}}}}})});
    mk('c6', {type:'bar', data:{labels:[], datasets:[{label:'Orders', data:[], backgroundColor:'#3b82f6', borderRadius:5, categoryPercentage:.95, barPercentage:.95}]},
      options:base({scales:scaleOpts('Profit per order band ($)','Number of orders'), plugins:{legend:{display:false}, tooltip:{callbacks:{label:function(c){return X.num(c.parsed.y)+' orders';}}}}})});
    mk('c7', {type:'bar', data:{labels:[], datasets:[
      {label:'2025 original', data:[], backgroundColor:'#8fa6ff', borderRadius:6},
      {label:'2026 simulated', data:[], backgroundColor:'#0891b2', borderRadius:6}]},
      options:base({scales:scaleOpts('Channel with marketing cost','Profit per $1 of marketing cost'), plugins:{legend:{position:'bottom'}, tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+c.parsed.y.toFixed(2);}}}}})});
    mk('c8', {type:'bar', data:{labels:[], datasets:[{label:'Repeat rate', data:[], backgroundColor:[], borderRadius:6}]},
      options:base({indexAxis:'y', scales:{x:{beginAtZero:true, title:{display:true, text:'Repeat customer rate (%)', color:'#4b5a80', font:{weight:'600'}}}, y:{title:{display:true, text:'Channel', color:'#4b5a80', font:{weight:'600'}}, grid:{display:false}}}, plugins:{legend:{display:false}, tooltip:{callbacks:{label:function(c){return c.parsed.x.toFixed(1)+'% repeat orders';}}}}})});
    built = true;
  }

  /* ---------- update ---------- */
  function update(){
    var A = filt(S.set), k = X.kpi(A);
    var otherSet = S.set === 'D1' ? 'D2' : 'D1', K2 = X.kpi(filt(otherSet));
    $('#fSummary').textContent = 'Showing ' + X.num(A.length) + ' orders · ' + yearOf[S.set] + (S.set === 'D1' ? ' original' : ' simulated') + ' · ' + X.MFULL[S.m0] + (S.m0 === S.m1 ? '' : ' to ' + X.MFULL[S.m1]) + ' · ' + (S.dev < 0 ? 'all devices' : X.DEV[S.dev]) + ' · ' + (S.reg < 0 ? 'all regions' : S.reg >= 0 ? X.REG[S.reg] + ' region' : '') + ' · ' + (S.ch.size === 5 ? 'all channels' : Array.from(S.ch).sort().map(function(i){return CHL[i];}).join(', ')) + '. Synthetic data.';
    KDEF.forEach(function(d){
      setK(d, k[d.id]);
      var node = $('#kc-'+d.id+' [data-d]');
      if (S.set === 'D1'){ node.className = 'kd flat'; node.textContent = 'Baseline (2025)'; return; }
      var diff = k[d.id] - K2[d.id], txt, good;
      if (!K2[d.id]) { node.className = 'kd flat'; node.textContent = 'n/a'; return; }
      if (d.mode === 'pts'){ txt = (diff > 0 ? '+' : '−') + Math.abs(diff).toFixed(d.id === 'k4' ? 2 : 1) + ' pts vs 2025'; }
      else { var p = diff / K2[d.id] * 100; txt = (p > 0 ? '+' : '−') + Math.abs(p).toFixed(1) + '% vs 2025'; diff = p; }
      good = d.dir === 0 ? 'flat' : (diff * d.dir > 0 ? 'good' : 'bad');
      if (d.dir !== 0 && Math.abs(diff) < .05) good = 'flat';
      node.className = 'kd ' + good; node.textContent = txt + (d.dir === 0 ? ' (control)' : '');
    });
    drawScore(A); drawOrders();
    if (!built) return;
    var i, labels;

    /* c1 */
    var m1a = X.monthly(filt('D1', false), function(r){return r.length ? X.kpi(r).k1 : null;});
    var m1b = X.monthly(filt('D2', false), function(r){return r.length ? X.kpi(r).k1 : null;});
    labels = MON.slice(S.m0, S.m1 + 1);
    charts.c1.data.labels = labels;
    charts.c1.data.datasets[0].data = m1a.slice(S.m0, S.m1 + 1);
    charts.c1.data.datasets[1].data = m1b.slice(S.m0, S.m1 + 1);
    charts.c1.update();
    var ka = X.kpi(filt('D1', false)), kb = X.kpi(filt('D2', false));
    var seg = m1a.slice(S.m0, S.m1 + 1), mx = -1, mxi = 0; seg.forEach(function(v, j){ if (v != null && v > mx){ mx = v; mxi = j; } });
    setText('r1', 'Over the selected months unattributed revenue is ' + pct(ka.k1) + ' in 2025 and ' + pct(kb.k1) + ' in 2026 (' + (kb.k1 - ka.k1 < 0 ? '−' : '+') + Math.abs(kb.k1 - ka.k1).toFixed(1) + ' pts). The 2025 peak is ' + MON[S.m0 + mxi] + ' at ' + pct(mx) + '.');

    /* c2 */
    var bc = X.byCh(A), totM = 0, totP = 0, sel = Array.from(S.ch).sort();
    bc.forEach(function(x){ totM += x.mkt; totP += x.prof; });
    charts.c2.data.labels = sel.map(function(c){return CHL[c];});
    charts.c2.data.datasets[0].data = sel.map(function(c){return totM ? bc[c].mkt / totM * 100 : 0;});
    charts.c2.data.datasets[1].data = sel.map(function(c){return totP > 0 ? bc[c].prof / totP * 100 : 0;});
    charts.c2.update();
    var worst = -1, wg = -1e9;
    sel.forEach(function(c){ var g = (totM ? bc[c].mkt / totM * 100 : 0) - (totP > 0 ? bc[c].prof / totP * 100 : 0); if (g > wg){ wg = g; worst = c; } });
    setText('r2', totM ? CHL[worst] + ' takes ' + pct(bc[worst].mkt / totM * 100) + ' of marketing cost but earns ' + pct(totP > 0 ? bc[worst].prof / totP * 100 : 0) + ' of profit (gap ' + wg.toFixed(1) + ' pts). Total marketing cost in view: ' + X.money(totM) + '.' : 'The selected channels carry no marketing cost, so there is no cost share to compare.');

    /* c3 */
    charts.c3.data.labels = sel.map(function(c){return CHL[c];});
    charts.c3.data.datasets[0].data = sel.map(function(c){return bc[c].n;});
    charts.c3.data.datasets[0].backgroundColor = sel.map(function(c){return COL[c];});
    charts.c3.update();
    var big = sel.slice().sort(function(a, b){return bc[b].n - bc[a].n;})[0];
    setText('r3', A.length ? (S.ch.has(4) ? 'Unattributed orders are ' + pct(bc[4].n / A.length * 100) + ' of the selection (' + X.num(bc[4].n) + ' of ' + X.num(A.length) + '). ' : 'The Unattributed channel is filtered out. ') + 'Largest channel: ' + CHL[big] + ' with ' + X.num(bc[big].n) + ' orders.' : 'No orders match these filters.');

    /* c4 */
    var mm = {}; sel.forEach(function(c){ mm[c] = X.monthly(A.filter(function(r){return r[1] === c;}), function(r){ return r.reduce(function(a, b){return a + b[4];}, 0); }).slice(S.m0, S.m1 + 1); });
    charts.c4.data.labels = labels;
    charts.c4.data.datasets = sel.map(function(c){ return {label:CHL[c], data:mm[c], borderColor:COL[c], backgroundColor:COL[c] + '99', fill:true, tension:.35, pointRadius:0, borderWidth:1.5}; });
    charts.c4.update();
    var tot = labels.map(function(_, j){ return sel.reduce(function(a, c){return a + mm[c][j];}, 0); }), tm = 0, tj = 0; tot.forEach(function(v, j){ if (v > tm){ tm = v; tj = j; } });
    var sumAll = tot.reduce(function(a, b){return a + b;}, 0);
    setText('r4', 'Net revenue in view is ' + X.money(sumAll) + (S.ch.has(4) && sumAll ? ', of which ' + pct(mm[4].reduce(function(a, b){return a + b;}, 0) / sumAll * 100) + ' is unattributed' : '') + '. Peak month: ' + MON[S.m0 + tj] + ' at ' + X.money(tm) + '.');

    drawHeat(A, sel);

    /* c6 */
    var bins = [], edges = []; for (i = -10; i < 100; i += 10){ edges.push(i); bins.push(0); }
    var profs = A.map(function(r){return r[7];}).sort(function(a, b){return a - b;});
    profs.forEach(function(p){ var j = Math.floor((p + 10) / 10); if (j < 0) j = 0; if (j >= bins.length) j = bins.length - 1; bins[j]++; });
    charts.c6.data.labels = edges.map(function(e){ return (e < 0 ? '−$' + Math.abs(e) : '$' + e) + ' to ' + (e + 10 < 0 ? '−$' + Math.abs(e + 10) : '$' + (e + 10)); });
    charts.c6.data.datasets[0].data = bins;
    charts.c6.update();
    var med = profs.length ? (profs[Math.floor((profs.length - 1) / 2)] + profs[Math.ceil((profs.length - 1) / 2)]) / 2 : 0;
    var low = profs.filter(function(p){return p < 10;}).length;
    setText('r6', profs.length ? 'Median profit per order is ' + X.money(med, 2) + ' and the mean is ' + X.money(k.k2, 2) + '. ' + pct(low / profs.length * 100) + ' of orders earn under $10; the highest order earns ' + X.money(profs[profs.length - 1], 2) + '.' : 'No orders match these filters.');

    /* c7 */
    var paid = [0, 1, 2].filter(function(c){return S.ch.has(c);});
    var b1 = X.byCh(filt('D1')), b2 = X.byCh(filt('D2'));
    charts.c7.data.labels = paid.map(function(c){return CHL[c];});
    charts.c7.data.datasets[0].data = paid.map(function(c){return b1[c].roi;});
    charts.c7.data.datasets[1].data = paid.map(function(c){return b2[c].roi;});
    charts.c7.update();
    var kA = X.kpi(filt('D1')), kB = X.kpi(filt('D2'));
    setText('r7', paid.length ? 'Pooled return on marketing spend moves from ' + kA.k3.toFixed(2) + ' (2025) to ' + kB.k3.toFixed(2) + ' (2026), ' + (kA.k3 ? ((kB.k3 / kA.k3 - 1) * 100 >= 0 ? '+' : '−') + Math.abs((kB.k3 / kA.k3 - 1) * 100).toFixed(1) + '%' : 'n/a') + '. ' + paid.map(function(c){return CHL[c] + ' ' + b1[c].roi.toFixed(2) + ' → ' + b2[c].roi.toFixed(2);}).join('; ') + '.' : 'Select paid social, influencer or farmers market to compare returns.');

    /* c8 */
    var rs = sel.slice().sort(function(a, b){return bc[b].repR - bc[a].repR;});
    charts.c8.data.labels = rs.map(function(c){return CHL[c];});
    charts.c8.data.datasets[0].data = rs.map(function(c){return bc[c].repR;});
    charts.c8.data.datasets[0].backgroundColor = rs.map(function(c){return COL[c];});
    charts.c8.update();
    setText('r8', rs.length && A.length ? CHL[rs[0]] + ' has the highest repeat rate (' + pct(bc[rs[0]].repR) + ') and ' + CHL[rs[rs.length - 1]] + ' the lowest (' + pct(bc[rs[rs.length - 1]].repR) + '). Store-wide repeat rate in view: ' + pct(k.k5) + '.' : 'No orders match these filters.');
  }

  /* ---------- heatmap ---------- */
  var tip = document.createElement('div');
  tip.style.cssText = 'position:fixed;z-index:3500;pointer-events:none;background:#0f1b3d;border:1px solid #2563eb;color:#fff;padding:8px 12px;border-radius:10px;font-size:13px;opacity:0;transition:opacity .15s;max-width:240px';
  document.body.appendChild(tip);
  function drawHeat(A, sel){
    var nm = S.m1 - S.m0 + 1, grid = {}, mxv = 1, mxc = '', mxn = 0;
    sel.forEach(function(c){ grid[c] = []; for (var j = 0; j < nm; j++) grid[c].push(0); });
    var monthTot = []; for (var j = 0; j < nm; j++) monthTot.push(0);
    A.forEach(function(r){ var m = +r[0].slice(0, 2) - 1 - S.m0; if (grid[r[1]] && m >= 0 && m < nm){ grid[r[1]][m]++; monthTot[m]++; } });
    sel.forEach(function(c){ grid[c].forEach(function(v, j){ if (v > mxv) mxv = v; if (v > mxn){ mxn = v; mxc = CHL[c] + ' in ' + MON[S.m0 + j]; } }); });
    var h = $('#heat'); h.style.gridTemplateColumns = '96px repeat(' + nm + ',1fr)';
    var html = '<div class="hh"></div>' + MON.slice(S.m0, S.m1 + 1).map(function(m){return '<div class="hh">' + m + '</div>';}).join('');
    sel.forEach(function(c){
      html += '<div class="hh" style="text-align:right;padding-right:8px;color:#cfd8ff">' + CHL[c] + '</div>';
      grid[c].forEach(function(v, j){
        var a = v / mxv;
        html += '<div data-tip="' + CHL[c] + ', ' + X.MFULL[S.m0 + j] + ': ' + v + ' orders" style="background:rgba(' + Math.round(59 + a * 80) + ',' + Math.round(130 - a * 38) + ',246,' + (.1 + a * .85).toFixed(2) + ')" tabindex="0" aria-label="' + CHL[c] + ', ' + X.MFULL[S.m0 + j] + ': ' + v + ' orders">' + v + '</div>';
      });
    });
    h.innerHTML = html;
    $$('#heat [data-tip]').forEach(function(n){
      var show = function(e){ tip.textContent = n.dataset.tip; tip.style.opacity = 1; var r = n.getBoundingClientRect(); tip.style.left = Math.min(r.left, innerWidth - 250) + 'px'; tip.style.top = (r.top - 44) + 'px'; };
      n.onmouseenter = show; n.onfocus = show; n.onmouseleave = n.onblur = function(){ tip.style.opacity = 0; };
    });
    var pk = 0, pj = 0; monthTot.forEach(function(v, j){ if (v > pk){ pk = v; pj = j; } });
    setText('r5', A.length ? 'The busiest month in view is ' + X.MFULL[S.m0 + pj] + ' with ' + X.num(pk) + ' orders. The single busiest cell is ' + mxc + ' (' + mxn + ' orders).' : 'No orders match these filters.');
  }

  /* ---------- tables ---------- */
  var sortScore = {k:'n', dir:-1}, sortOrd = {k:0, dir:1};
  function drawScore(A){
    var bc = X.byCh(A), rows = Array.from(S.ch).map(function(c){ var x = bc[c]; return {ch:c, name:CHL[c], n:x.n, net:x.net, mkt:x.mkt, prof:x.prof, ppo:x.ppo, roi:x.roi, rep:x.repR}; });
    rows.sort(function(a, b){ var k = sortScore.k; return (typeof a[k] === 'string' ? a[k].localeCompare(b[k]) : a[k] - b[k]) * sortScore.dir; });
    var H = [['name','Channel'],['n','Orders'],['net','Net revenue'],['mkt','Marketing cost'],['prof','Profit'],['ppo','Profit / order'],['roi','Return'],['rep','Repeat rate']];
    $('#tScore').innerHTML = '<thead><tr>' + H.map(function(h, i){return '<th class="' + (i ? 'n' : '') + '" data-k="' + h[0] + '" scope="col" tabindex="0">' + h[1] + (sortScore.k === h[0] ? (sortScore.dir > 0 ? ' ▲' : ' ▼') : '') + '</th>';}).join('') + '</tr></thead><tbody>' + rows.map(function(r){
      return '<tr><td><span class="dot" style="background:' + COL[r.ch] + '"></span>' + r.name + '</td><td class="n">' + X.num(r.n) + '</td><td class="n">' + X.money(r.net) + '</td><td class="n">' + (r.mkt ? X.money(r.mkt) : '—') + '</td><td class="n">' + X.money(r.prof) + '</td><td class="n">' + X.money(r.ppo, 2) + '</td><td class="n">' + (r.mkt ? r.roi.toFixed(2) : '—') + '</td><td class="n">' + r.rep.toFixed(1) + '%</td></tr>';
    }).join('') + '</tbody>';
    $$('#tScore th').forEach(function(th){ var f = function(){ var k = th.dataset.k; if (sortScore.k === k) sortScore.dir *= -1; else { sortScore.k = k; sortScore.dir = k === 'name' ? 1 : -1; } drawScore(filt(S.set)); }; th.onclick = f; th.onkeydown = function(e){ if (e.key === 'Enter') f(); }; });
  }
  function drawOrders(){
    var A = filt(S.set), q = $('#fSearch').value.trim().toLowerCase(), yr = yearOf[S.set];
    var recs = A.map(function(r){ var m = +r[0].slice(0, 2) - 1; return {r:r, m:m, txt:[yr + '-' + r[0], X.MFULL[m], MON[m], CHL[r[1]], X.REG[r[10]], X.DEV[r[9]], r[8] ? 'repeat' : 'new'].join(' ').toLowerCase()}; });
    if (q){ var toks = q.split(/\s+/); recs = recs.filter(function(o){ return toks.every(function(t){ return o.txt.indexOf(t) >= 0; }); }); }
    var key = sortOrd.k;
    recs.sort(function(a, b){ var x = key === 0 ? (a.r[0] < b.r[0] ? -1 : a.r[0] > b.r[0] ? 1 : 0) : key === 1 ? CHL[a.r[1]].localeCompare(CHL[b.r[1]]) : key === 4 ? a.r[3] - b.r[3] : key === 5 ? a.r[4] - b.r[4] : key === 6 ? a.r[7] - b.r[7] : 0; return x * sortOrd.dir; });
    var H = ['Date','Channel','Region','Device','Gross','Net','Profit','Repeat'];
    $('#tOrders').innerHTML = '<thead><tr>' + H.map(function(h, i){ var s = [0, 1, 4, 5, 6].indexOf(i) >= 0; return '<th class="' + (i > 3 && i < 7 ? 'n' : '') + '" data-i="' + i + '" scope="col"' + (s ? ' tabindex="0"' : '') + '>' + h + (sortOrd.k === i ? (sortOrd.dir > 0 ? ' ▲' : ' ▼') : '') + '</th>'; }).join('') + '</tr></thead><tbody>' + recs.slice(0, 120).map(function(o){
      var r = o.r; return '<tr><td>' + yr + '-' + r[0] + '</td><td><span class="dot" style="background:' + COL[r[1]] + '"></span>' + CHL[r[1]] + '</td><td>' + X.REG[r[10]] + '</td><td>' + X.DEV[r[9]] + '</td><td class="n">' + X.money(r[3], 2) + '</td><td class="n">' + X.money(r[4], 2) + '</td><td class="n">' + X.money(r[7], 2) + '</td><td>' + (r[8] ? 'Yes' : 'No') + '</td></tr>';
    }).join('') + '</tbody>';
    $('#tCount').textContent = 'Showing ' + Math.min(120, recs.length) + ' of ' + X.num(recs.length) + ' matching orders. Synthetic data.';
    $$('#tOrders th[tabindex]').forEach(function(th){ var f = function(){ var i = +th.dataset.i; if (sortOrd.k === i) sortOrd.dir *= -1; else { sortOrd.k = i; sortOrd.dir = 1; } drawOrders(); }; th.onclick = f; th.onkeydown = function(e){ if (e.key === 'Enter') f(); }; });
  }

  /* build charts when the dashboard scrolls into view */
  function go(){ if (!built){ build(); } update(); }
  update();
  if ('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting && !built){ go(); io.disconnect(); } }); }, {rootMargin:'0px 0px -15% 0px', threshold:.05});
    io.observe($('#charts'));
  } else go();
  window.TS_DASH = {S:function(){return S;}, update:update, go:go, charts:function(){return charts;}};
})();
