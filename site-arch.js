/* Interactive SVG architecture diagram and animated data-flow diagrams. */
(function(){
  var X = window.TSX, $ = X.$, $$ = X.$$, NS = 'http://www.w3.org/2000/svg';
  function svgEl(n, a, parent){ var e = document.createElementNS(NS, n); Object.keys(a || {}).forEach(function(k){ e.setAttribute(k, a[k]); }); if (parent) parent.appendChild(e); return e; }

  /* ---------------- architecture ---------------- */
  var ROWS = [
    {id:'users', y:14, label:['USERS']},
    {id:'front', y:108, label:['FRONTEND']},
    {id:'proc', y:202, label:['PROCESSING','backend']},
    {id:'data', y:296, label:['DATA']},
    {id:'ana', y:390, label:['ANALYTICS']},
    {id:'int', y:484, label:['INTEGRATIONS','& HOSTING']}
  ];
  var N = [
    {id:'u0', r:0, x:130, w:215, t:'Founder', s:'Reviews KPIs weekly', d:'The solo founder is the primary user. They create tags, read the five KPIs each week and use the Budget Advisor to decide what to test next.'},
    {id:'u1', r:0, x:355, w:215, t:'Customer', s:'Orders, optional question', d:'Customers use a link, QR code or promo code, or simply order. At checkout they can answer one optional, one-click question: how did you hear about us?'},
    {id:'u2', r:0, x:580, w:215, t:'Channel Partner', s:'Link and code credit', d:'Influencers, booth helpers and referrers receive their own link and code so the orders they drive are credited to them.'},
    {id:'f0', r:1, x:130, w:165, t:'Tag Builder', s:'Link + QR + code', d:'Creates a channel-specific UTM link, a scannable QR code and a promo or referral code, and saves them in the tag library.'},
    {id:'f1', r:1, x:305, w:165, t:'Checkout question', s:'How did you hear?', d:'An optional one-click fallback for orders that arrive with no tag. It is voluntary and clearly worded.'},
    {id:'f2', r:1, x:480, w:165, t:'Founder dashboard', s:'Charts + decisions', d:'Chart.js views: five KPI cards, charts by channel and month, plain-language decisions and a before-and-after view.'},
    {id:'f3', r:1, x:655, w:165, t:'Role views + tutorial', s:'Three role views', d:'Three role views and a guided walk-through for a founder with no analytics training. Static HTML, CSS and JavaScript.'},
    {id:'p0', r:2, x:130, w:165, t:'Capture Layer', s:'UTM, QR, codes', d:'The Universal Capture Layer. Records which tag or code each order arrived with. Runs in the browser; the prototype has no server backend.'},
    {id:'p1', r:2, x:305, w:165, t:'Channel Resolver', s:'Tag, answer, fallback', d:'Assigns each order a channel in a fixed order: tag or code first, then the checkout answer, then an honest "Unattributed".'},
    {id:'p2', r:2, x:480, w:165, t:'KPI engine', s:'JS + pandas', d:'Calculates the five KPIs by channel and by month. Python and pandas generate and check the datasets offline; JavaScript recalculates in the browser with the same formulas.'},
    {id:'p3', r:2, x:655, w:165, t:'Rule engine', s:'Advisor rules A0 to A4', d:'Five open if-then rules. No machine learning, so every rule can be read, changed and explained.'},
    {id:'d0', r:3, x:130, w:250, t:'Data store', s:'Database or form service', d:'Target architecture: a database or form service saves every order, UTM tag and checkout answer, because a static GitHub Pages site cannot save them on its own. The KPI engine reads from it. In this prototype the same role is played by the synthetic Dataset 1 (2025) and Dataset 2 (2026) files, 2,500 orders and 22 variables each, plus browser storage.'},
    {id:'d1', r:3, x:390, w:210, t:'Tag library + orders', s:'Browser localStorage', d:'Tags and orders created in the prototype are saved in your browser only, and added to the same calculations.'},
    {id:'d2', r:3, x:610, w:210, t:'Data model', s:'Customers, Channels, Codes', d:'One fact table (Sales_Transactions) and four lookup tables: Customers, Channels, Promo_Codes, Campaigns.'},
    {id:'a0', r:4, x:130, w:165, t:'Five KPIs', s:'By channel and month', d:'Unattributed revenue rate, profit per order, marketing return on spend, discount give-away rate and repeat customer rate.'},
    {id:'a1', r:4, x:305, w:165, t:'Budget Advisor', s:'Adjustable thresholds', d:'Applies rules A0 to A4 to the same numbers and gives plain-English suggestions to test. Sliders change each limit.'},
    {id:'a2', r:4, x:480, w:165, t:'Seasonal Planner', s:'Busy months by channel', d:'Shows when each channel is busiest so budgets and tagging effort can be planned ahead of peak months.'},
    {id:'a3', r:4, x:655, w:165, t:'Loyalty Radar', s:'Repeat customers', d:'Shows which channels bring repeat customers, protecting hard-to-track channels such as the farmers market and word of mouth.'},
    {id:'g0', r:5, x:130, w:165, t:'GitHub Pages', s:'Free static hosting', d:'The prototype front end and this site are static files on free hosting. Static hosting cannot save checkout answers, so the data store above is a separate component.'},
    {id:'g1', r:5, x:305, w:165, t:'Chart.js + QR library', s:'Bundled with the app', d:'Open-source libraries for charts and QR codes, shipped with the app files.'},
    {id:'g2', r:5, x:480, w:165, t:'Store order export', s:'Roadmap: real data', future:1, d:'Roadmap, not in the prototype: loading the store\'s real orders in place of synthetic data during the pilot.'},
    {id:'g3', r:5, x:655, w:165, t:'Ad-platform APIs', s:'Out of scope', future:1, d:'Out of scope for this project. Ad-platform integrations are not part of the prototype or the planned pilot.'}
  ];
  var LAYER = {u:'Users', f:'Frontend', p:'Processing', d:'Data', a:'Analytics', g:'Integrations & hosting'};
  var EDGES = [['u0','f0'],['u0','f2'],['u1','f1'],['u2','f3'],['f0','p0'],['f1','p1'],['p0','p1'],['p1','p2'],['p2','p3'],['p0','d1'],['p0','d0'],['p1','d0'],['d0','p2'],['p2','a0'],['p3','a1'],['d0','a2'],['d2','a3'],['a0','f2'],['g2','d0','f'],['g0','f3','f']];
  var SEC = {x:850, y:108, w:140, h:372, d:'Security and privacy are by design. First-party data only (promo code, link, optional checkout answer). No names, emails or payment data in the dataset, only anonymous customer IDs. No cross-site tracking. The checkout question is voluntary. Data created in the prototype stays in the user\'s browser. Hosting is served over HTTPS by GitHub Pages.'};

  var host = $('#archHost');
  if (host){
    var svg = svgEl('svg', {viewBox:'0 0 1000 560', role:'group', 'aria-label':'TrueSource enterprise architecture diagram'});
    var defs = svgEl('defs', {}, svg);
    var gr = svgEl('linearGradient', {id:'bandg', x1:0, x2:1}, defs); svgEl('stop', {offset:0, 'stop-color':'#3b82f6', 'stop-opacity':.12}, gr); svgEl('stop', {offset:1, 'stop-color':'#8b5cf6', 'stop-opacity':.04}, gr);
    ROWS.forEach(function(r){
      svgEl('rect', {x:6, y:r.y - 8, width:988, height:80, rx:14, fill:'url(#bandg)', stroke:'rgba(140,160,255,.12)'}, svg);
      r.label.forEach(function(l, i){ var t = svgEl('text', {x:18, y:r.y + 30 + i * 14, class:'lbl'}, svg); t.textContent = l; });
    });
    var byId = {}; N.forEach(function(n){ n.y = ROWS[n.r].y; n.h = 64; byId[n.id] = n; });
    var edgeLayer = svgEl('g', {}, svg), nodeLayer = svgEl('g', {}, svg);
    EDGES.forEach(function(e, i){
      var a = byId[e[0]], b = byId[e[1]], d;
      if (a.y === b.y){ var x1 = a.x + a.w, y1 = a.y + a.h / 2, x2 = b.x, y2 = b.y + b.h / 2; d = 'M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2; }
      else {
        var down = b.y > a.y, x1b = a.x + a.w / 2 + (e[0] === 'u0' && e[1] === 'f2' ? 40 : 0), y1b = down ? a.y + a.h : a.y, x2b = b.x + b.w / 2, y2b = down ? b.y : b.y + b.h, my = (y1b + y2b) / 2;
        d = 'M' + x1b + ',' + y1b + ' C' + x1b + ',' + my + ' ' + x2b + ',' + my + ' ' + x2b + ',' + y2b;
      }
      var id = 'ep' + i;
      var p = svgEl('path', {d:d, id:id, class:'flowline', style:e[2] ? 'opacity:.45;stroke:#4b5a80' : ''}, edgeLayer);
      if (!X.reduced){
        var c = svgEl('circle', {r:3.4, fill:e[2] ? '#4b5a80' : '#0891b2', style:'filter:drop-shadow(0 0 4px #22d3ee)'}, edgeLayer);
        var am = svgEl('animateMotion', {dur:(2.6 + (i % 4) * .5) + 's', repeatCount:'indefinite', begin:(i * .3) + 's'}, c);
        svgEl('mpath', {href:'#' + id}, am);
      }
    });
    function makeNode(n, extraCls){
      var g = svgEl('g', {class:'node' + (n.future ? ' future' : ''), tabindex:0, role:'button', 'aria-label':n.t + '. ' + n.s + (n.future ? '. Roadmap or out of scope.' : ''), 'data-id':n.id}, nodeLayer);
      svgEl('rect', {x:n.x, y:n.y, width:n.w, height:n.h, rx:14, 'stroke-width':1.4}, g);
      var t = svgEl('text', {x:n.x + n.w / 2, y:n.y + 27, 'text-anchor':'middle', style:'font-weight:700;font-size:15px'}, g); t.textContent = n.t;
      var s = svgEl('text', {x:n.x + n.w / 2, y:n.y + 47, 'text-anchor':'middle', style:'fill:#4b5a80;font-size:11.5px'}, g); s.textContent = n.s;
      return g;
    }
    N.forEach(function(n){ n.g = makeNode(n); });
    var sg = svgEl('g', {class:'node', tabindex:0, role:'button', 'aria-label':'Security and privacy', 'data-id':'sec'}, nodeLayer);
    svgEl('rect', {x:SEC.x, y:SEC.y, width:SEC.w, height:SEC.h, rx:16, 'stroke-width':1.4, style:'stroke:rgba(52,211,153,.7)'}, sg);
    var st = svgEl('text', {x:SEC.x + SEC.w / 2, y:SEC.y + 34, 'text-anchor':'middle', style:'font-weight:700;font-size:14px;fill:#047857'}, sg); st.textContent = 'Security';
    var st2 = svgEl('text', {x:SEC.x + SEC.w / 2, y:SEC.y + 52, 'text-anchor':'middle', style:'font-weight:700;font-size:14px;fill:#047857'}, sg); st2.textContent = '& privacy';
    ['First-party data only','No names, emails','or payment data','No cross-site','tracking','Voluntary checkout','question','Data stays in','your browser','HTTPS hosting'].forEach(function(l, i){
      var tt = svgEl('text', {x:SEC.x + SEC.w / 2, y:SEC.y + 92 + i * 24, 'text-anchor':'middle', style:'fill:#2a3a6b;font-size:11px'}, sg); tt.textContent = l;
    });
    host.appendChild(svg);

    var info = {tag:$('#aiLayer'), title:$('#aiTitle'), text:$('#aiText')};
    function select(id){
      $$('#archHost .node').forEach(function(g){ g.classList.toggle('on', g.dataset.id === id); });
      if (id === 'sec'){ info.tag.textContent = 'Security & privacy'; info.title.textContent = 'Security and privacy by design'; info.text.textContent = SEC.d; return; }
      var n = byId[id]; info.tag.textContent = LAYER[id[0]] + (n.future ? ' · roadmap / out of scope' : ' · in the prototype'); info.title.textContent = n.t; info.text.textContent = n.d;
    }
    $$('#archHost .node').forEach(function(g){
      g.addEventListener('mouseenter', function(){ select(g.dataset.id); });
      g.addEventListener('focus', function(){ select(g.dataset.id); });
      g.addEventListener('click', function(){ select(g.dataset.id); });
      g.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); select(g.dataset.id); } });
    });
  }

  /* ---------------- data flow ---------------- */
  var FLOWS = {
    f1:[
      ['Research','18 verified sources','Input: published research. Output: benchmarks and design findings. Each finding becomes a tag method, a KPI or a data rule.'],
      ['12 sourced rules','No random rules','Input: benchmarks (for example about 20% unattributed, zero UTM tags for word of mouth). Output: a written rule table with a source for each rule.'],
      ['Generate Dataset 1','Python, pandas','Input: the 12 rules. Output: 2,500 synthetic orders with 22 variables for calendar year 2025. Synthetic, not real sales.'],
      ['Validate','Checks on every row','Input: Dataset 1. Checks: zero nulls, unique IDs, gross, net and profit arithmetic on all 2,500 rows, UTM rule row by row. Output: a validated dataset.'],
      ['Simulate Dataset 2','2 research-based changes','Input: Dataset 1 resampled within each channel, dates shifted 365 days. Changes: 44% of unattributed orders recovered (486 to 272); paid social and influencer budgets cut 9%. Profit is recalculated.'],
      ['Calculate KPIs','Same formulas both years','Input: both datasets. Output: five KPIs by channel and month, in pandas, Excel formulas and this site\'s JavaScript. All three agree.'],
      ['Dashboard + Advisor','Founder decisions','Input: KPIs. Output: charts, the before-and-after view and Budget Advisor suggestions the founder can read and explain.']
    ],
    f2:[
      ['Tag created','Tag Builder','The founder creates a link, QR code and promo or referral code for one channel. Output: a saved tag in the tag library.'],
      ['Customer orders','Link, QR, code or none','A customer arrives through a tag, uses a code, or orders with none. Output: an order with whatever tag came with it.'],
      ['Checkout question','Fallback, optional','If no tag arrived, one optional, one-click question asks how the customer heard about the brand. Output: a self-reported channel, or nothing.'],
      ['Channel Resolver','Tag, answer, Unattributed','Assigns a channel in a fixed order: tag or code, then checkout answer, then an honest "Unattributed". Output: every order has a channel.'],
      ['KPI engine','Five KPIs','Calculates the five KPIs by channel and by month. Output: numbers for the dashboard and the advisor.'],
      ['Dashboard + Advisor','Rules A0 to A4','Shows charts and applies five open rules. Output: plain-English suggestions to test, never exact amounts.'],
      ['Budget decision','Founder decides','The founder reviews weekly and decides. Output: a budget move the founder can explain to partners and investors.']
    ]
  };
  var fh = $('#flowHost'); if (!fh) return;
  function renderFlow(key){
    var items = FLOWS[key], W = 1000, bw = 122, gap = (W - items.length * bw) / (items.length - 1), y = 40, h = 84;
    fh.innerHTML = '';
    var s = svgEl('svg', {viewBox:'0 0 1000 170', role:'group', 'aria-label':'Animated data flow diagram'});
    items.forEach(function(it, i){
      var x = i * (bw + gap);
      if (i < items.length - 1){
        var id = 'fl' + key + i, x1 = x + bw, x2 = x + bw + gap;
        svgEl('path', {d:'M' + x1 + ',' + (y + h / 2) + ' L' + x2 + ',' + (y + h / 2), id:id, stroke:'#0891b2', 'stroke-width':2, fill:'none', class:'dash'}, s);
        if (!X.reduced){ var c = svgEl('circle', {r:4, fill:'#0891b2', style:'filter:drop-shadow(0 0 5px #22d3ee)'}, s); var am = svgEl('animateMotion', {dur:'1.8s', repeatCount:'indefinite', begin:(i * .25) + 's'}, c); svgEl('mpath', {href:'#' + id}, am); }
      }
      var g = svgEl('g', {class:'fnode', tabindex:0, role:'button', 'aria-label':'Step ' + (i + 1) + ': ' + it[0], 'data-i':i}, s);
      svgEl('rect', {x:x, y:y, width:bw, height:h, rx:14, 'stroke-width':1.4}, g);
      var n = svgEl('text', {x:x + 12, y:y + 20, style:'fill:#0e7490;font-weight:700;font-size:12px'}, g); n.textContent = String(i + 1).padStart(2, '0');
      var t = svgEl('text', {x:x + bw / 2, y:y + 44, 'text-anchor':'middle', style:'fill:#0f1b3d;font-weight:700;font-size:13px'}, g); t.textContent = it[0];
      var t2 = svgEl('text', {x:x + bw / 2, y:y + 64, 'text-anchor':'middle', style:'fill:#4b5a80;font-size:10.5px'}, g); t2.textContent = it[1];
    });
    fh.appendChild(s);
    function pick(i){ $$('#flowHost .fnode').forEach(function(g, j){ g.classList.toggle('on', j === i); }); $('#flowInfo').innerHTML = '<b>' + (i + 1) + '. ' + items[i][0] + '.</b> <span class="mute">' + items[i][2] + '</span>'; }
    $$('#flowHost .fnode').forEach(function(g){ var i = +g.dataset.i; g.onclick = function(){ pick(i); }; g.onmouseenter = function(){ pick(i); }; g.onkeydown = function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(i); } }; });
    $('#flowSteps').innerHTML = items.map(function(it){ return '<li><div><b>' + it[0] + '</b><span class="mute">' + it[2] + '</span></div></li>'; }).join('');
    $('#flowInfo').innerHTML = '<b>Select a node.</b> <span class="mute">Each step shows what goes in and what comes out.</span>';
  }
  renderFlow('f1');
  $$('#ftabs button').forEach(function(b){ b.onclick = function(){ $$('#ftabs button').forEach(function(x){ x.classList.remove('on'); }); b.classList.add('on'); renderFlow(b.dataset.f); }; });
})();
