/* TrueSource core: data access and KPI maths. All numbers come from the synthetic datasets in site-data.js. */
(function(){
  var D = window.TS_DATA;
  var CH = D.channels, CHL = CH.map(function(s){return s.replace(/_/g,' ');});
  var COL = ['#3b82f6','#8b5cf6','#0891b2','#10b981','#94a3b8'];
  var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var MFULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DEV = D.devices.map(function(s){return s.replace(/_/g,' ');});
  var REG = D.regions;
  function rows(set, f){
    f = f || {};
    var m0 = f.m0 == null ? 0 : f.m0, m1 = f.m1 == null ? 11 : f.m1;
    return D[set].filter(function(r){
      var m = +r[0].slice(0,2) - 1;
      if (m < m0 || m > m1) return false;
      if (f.ch && !f.ch.has(r[1])) return false;
      if (f.dev != null && f.dev >= 0 && r[9] !== f.dev) return false;
      if (f.reg != null && f.reg >= 0 && r[10] !== f.reg) return false;
      return true;
    });
  }
  function kpi(rs){
    var o = {n:rs.length, net:0, gross:0, prof:0, mkt:0, rep:0, un:0, unN:0, p3:0, m3:0};
    rs.forEach(function(r){
      o.gross += r[3]; o.net += r[4]; o.prof += r[7]; o.mkt += r[6]; o.rep += r[8];
      if (r[1] === 4){ o.un += r[4]; o.unN++; }
      if (r[1] < 3){ o.p3 += r[7]; o.m3 += r[6]; }
    });
    o.k1 = o.net ? o.un / o.net * 100 : 0;
    o.k2 = o.n ? o.prof / o.n : 0;
    o.k3 = o.m3 ? o.p3 / o.m3 : 0;
    o.k4 = o.gross ? (o.gross - o.net) / o.gross * 100 : 0;
    o.k5 = o.n ? o.rep / o.n * 100 : 0;
    return o;
  }
  function byCh(rs){
    var a = CH.map(function(){return {n:0, net:0, prof:0, mkt:0, rep:0, gross:0};});
    rs.forEach(function(r){ var x = a[r[1]]; x.n++; x.net += r[4]; x.prof += r[7]; x.mkt += r[6]; x.rep += r[8]; x.gross += r[3]; });
    a.forEach(function(x){ x.ppo = x.n ? x.prof / x.n : 0; x.roi = x.mkt ? x.prof / x.mkt : 0; x.repR = x.n ? x.rep / x.n * 100 : 0; });
    return a;
  }
  function monthly(rs, fn){
    var b = []; for (var i = 0; i < 12; i++) b.push([]);
    rs.forEach(function(r){ b[+r[0].slice(0,2) - 1].push(r); });
    return b.map(function(x){ return fn(x); });
  }
  var $ = function(s, c){ return (c || document).querySelector(s); };
  var $$ = function(s, c){ return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function money(v, d){ return '$' + Number(v).toLocaleString('en-US', {minimumFractionDigits: d == null ? 0 : d, maximumFractionDigits: d == null ? 0 : d}); }
  function num(v, d){ return Number(v).toLocaleString('en-US', {minimumFractionDigits: d || 0, maximumFractionDigits: d || 0}); }
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.TSX = {D:D, CH:CH, CHL:CHL, COL:COL, MON:MON, MFULL:MFULL, DEV:DEV, REG:REG, rows:rows, kpi:kpi, byCh:byCh, monthly:monthly, $:$, $$:$$, money:money, num:num, reduced:reduced};
  if (window.Chart){
    Chart.defaults.color = '#4b5a80';
    Chart.defaults.borderColor = 'rgba(50,70,150,.12)';
    Chart.defaults.font.family = "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.defaults.plugins.legend.labels.boxWidth = 8;
    Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(255,255,255,.98)';
    Chart.defaults.plugins.tooltip.borderColor = 'rgba(37,99,235,.45)';
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.padding = 12;
    Chart.defaults.plugins.tooltip.titleColor = '#0f1b3d'; Chart.defaults.plugins.tooltip.bodyColor = '#1a2547';
    Chart.defaults.plugins.tooltip.cornerRadius = 10;
    if (reduced) Chart.defaults.animation = false;
  }
})();
