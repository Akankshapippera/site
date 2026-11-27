/* Static content blocks rendered from data so text lives in one place. */
(function(){
  var X = window.TSX, $ = X.$;
  function el(h){ var d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; }

  var RULES = [
    ['1','About 20% of orders are Unattributed','Last-click blind spots (Google Ads Help, n.d.)'],
    ['2','Word of mouth: no marketing cost, high repeat rate','Referred customers make 31 to 57% more referrals (Gershon & Jiang, 2024)'],
    ['3','Word of mouth and farmers market carry zero UTM tags','Most trusted, least trackable channel (Nielsen, 2013)'],
    ['4','Even paid channels reach only about 85% UTM coverage','Privacy changes limit tracking (Apple, n.d.)'],
    ['5','Farmers market uses a QR-code promo code','UTM links can be placed on QR codes (Son, 2026)'],
    ['6','Each channel has its own promo code family (SOCIAL10, INFLU15, FRIEND20)','Unique codes approximate multi-touch credit (Keenan, 2026)'],
    ['7','UTM links follow source, medium, campaign structure','Standard tagging practice (Mineo, 2025)'],
    ['8','Influencer: moderate profit per order despite real spend','Only 46% use conversions and 44% use sales as success metrics (EMARKETER, n.d.)'],
    ['9','Influencer return has wider cost variance than paid social','Proving ROI is still a challenge (EMARKETER, n.d.)'],
    ['10','Paid social has the highest cost per order','Analytics can free up 15 to 20% of marketing spend (Bhandari et al., 2014)'],
    ['11','Paid social and influencer orders skew mobile','54% of Facebook traffic is mobile (Yotpo, 2015)'],
    ['12','Word-of-mouth sessions are longer than paid social sessions','87 s referral vs 73 s paid social (NP Digital, 2025)'],
    ['D2-1','Dataset 2: recover 44% of unattributed orders (486 to 272) via the checkout question','Online survey response rate 44.1% (Wu et al., 2022)'],
    ['D2-2','Dataset 2: cut paid social and influencer budgets by 9% ($4,555.06 to $4,145.10; $1,529.55 to $1,391.89)','ROMI lift of 10 to 20%; low end used (Bauer et al., n.d.)']
  ];
  $('#rulesGrid').innerHTML = RULES.filter(function(r){return r[0].indexOf('D2')<0;}).map(function(r){
    return '<div class="rule"><div class="no">'+r[0]+'</div><div><b>'+r[1]+'</b><small>'+r[2]+'</small></div></div>';
  }).join('') + RULES.filter(function(r){return r[0].indexOf('D2')===0;}).map(function(r){
    return '<div class="rule" style="border-color:rgba(139,92,246,.5)"><div class="no" style="font-size:12px">'+r[0]+'</div><div><b>'+r[1]+'</b><small>'+r[2]+'</small></div></div>';
  }).join('');
  $('#rulesT').innerHTML = '<tr><th>No.</th><th>Rule</th><th>Benchmark and source</th></tr>' + RULES.map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>';}).join('');

  var VARS = [['Transaction ID','Unique order key'],['Date','Order date'],['Customer ID','Anonymous customer key'],['Reported channel','Paid social, influencer, farmers market, word of mouth or unattributed',1],['Promo code','Code family per channel'],['UTM tag flag','Whether a UTM tag was captured'],['Order type','Online or in person'],['Units','Bottles per order'],['Unit price','Price before discount'],['Discount','Discount percent',1],['Gross revenue','Units x price',1],['Net revenue','Gross after discount',1],['Cost of goods','Product cost'],['Marketing cost','Allocated ad cost',1],['Profit','Net - cost of goods - marketing cost',1],['Days since last touchpoint','Recency'],['Repeat flag','Returning customer or not',1],['Region','Central, North, West, East, South'],['Device','Mobile, desktop, in person, tablet'],['Ad campaign','Campaign label'],['Lifetime orders','Orders by this customer'],['Session duration','Seconds on site']];
  $('#varsGrid').innerHTML = VARS.map(function(v,i){return '<div class="var'+(v[2]?' kpi-v':'')+'"><b>'+(i+1)+'. '+v[0]+'</b><span>'+v[1]+'</span></div>';}).join('');

  $('#advRules').innerHTML = [
    ['A0','Not enough data','Fewer than 30 live orders','Collect more orders before acting on any advice.'],
    ['A1','Tag first','Unattributed above 10%','Improve tagging and the checkout question before moving money.'],
    ['A2','Cost vs profit gap','Cost share minus profit share above 15 points (paid social, influencer)','Test a smaller budget for that channel.'],
    ['A3','Protect loyalty','Repeat rate at or above 40%','This channel brings customers back. Protect and credit it.'],
    ['A4','Review discounts','Give-away at or above 15% and profit per order below the store average','Review the discount level.']
  ].map(function(r){return '<div class="card glow reveal"><span class="tag v">'+r[0]+'</span><h4 style="margin-top:10px">'+r[1]+'</h4><p class="small"><b>If:</b> '+r[2]+'.</p><p class="small"><b>Then:</b> '+r[3]+'</p></div>';}).join('');

  $('#wf').innerHTML = [['qr-code','1. Tag','Founder tags each channel with a link, QR or code.'],['shopping-cart','2. Order','Customer orders using a tag, or without one.'],['message-square-text','3. Capture','Tag captured; the checkout question asks if none.'],['git-merge','4. Resolve','Channel Resolver assigns a channel or "Unattributed".'],['layout-dashboard','5. Review','Founder reviews the five KPIs weekly.'],['scale','6. Decide','Budget Advisor suggests what to test.']].map(function(s,i,a){
    return '<div class="wfs"><div class="ic"><i data-lucide="'+s[0]+'"></i></div><b>'+s[1]+'</b><span>'+s[2]+'</span></div>' + (i<a.length-1?'<div class="wfa" aria-hidden="true"></div>':'');
  }).join('');

  /* KPI cards (values calculated from the data) */
  var k1 = X.kpi(X.rows('D1')), k2 = X.kpi(X.rows('D2'));
  var KP = [
    ['KPI 1','Unattributed revenue rate','Net revenue of Unattributed orders / all net revenue', k1.k1.toFixed(1)+'%', k2.k1.toFixed(1)+'%','Lower is better','Answers: how much revenue can the founder not credit to any channel?',0],
    ['KPI 2','Channel profit efficiency','Sum of profit / number of orders', X.money(k1.k2,2), X.money(k2.k2,2),'Higher is better','Answers: how much does an average order earn after all costs?',0],
    ['KPI 3','Marketing return on spend','Sum of profit / sum of marketing cost (paid social, influencer, farmers market)', k1.k3.toFixed(2), k2.k3.toFixed(2),'Higher is better','Answers: how many dollars of profit does each marketing dollar return?',0],
    ['KPI 4','Discount give-away rate','(Gross - net revenue) / gross revenue', k1.k4.toFixed(2)+'%', k2.k4.toFixed(2)+'%','Control: should stay about the same','Answers: are we buying growth with discounts? A control for the simulation.',1],
    ['KPI 5','Repeat customer rate','Repeat orders / all orders', k1.k5.toFixed(1)+'%', k2.k5.toFixed(1)+'%','Control: should stay about the same','Answers: do channels bring customers back? A control for the simulation.',1]
  ];
  $('#kpiCards').innerHTML = KP.map(function(k){
    return '<article class="card glow kcard reveal'+(k[7]?' control':'')+'"><span class="tag'+(k[7]?' a':'')+'">'+k[0]+(k[7]?' &middot; control':'')+'</span><h3>'+k[1]+'</h3><div class="formula">'+k[2]+'</div><div class="bf"><s>'+k[3]+'</s><span aria-hidden="true">&rarr;</span><b>'+k[4]+'</b></div><p class="small">2025 original &rarr; 2026 simulated &middot; '+k[5]+'</p><p>'+k[6]+'</p></article>';
  }).join('') + '<article class="card kcard reveal" style="border-style:dashed"><span class="tag p">Not a KPI</span><h3>Charter target</h3><p>KPI 1 at 10% or lower. Simulated result: <b>'+k2.k1.toFixed(1)+'%</b>, so the target is not fully met. Six months of 2026 are below 10%.</p></article>';

  /* RACI */
  var P = 'Akanksha,Thanmayi,Navya,Lahari'.split(',');
  var RA = [['Problem Definition','RACI','Done'],['Research','CRAI','Done'],['Current State: Synthetic Dataset 1','CIRA','Done'],['Dashboard Part 1','ACIR','Done'],['Dashboard Part 1 Insights','RAIC','Done'],['Conceptual Proposed Solution','IRAC','Done'],['KPIs / Project Charter','ICRA','Done'],['Solution Design: Enterprise Architecture','AICR','Done'],['Solution: App Prototype','RACI','Done'],['Future State Simulation: Dataset 2','CRAI','Done'],['Dashboard Part 2','CIRA','Done'],['Comparative Before/After Analysis','ACIR','Done'],['Dashboard 1 & 2 / App Prototype Finalization','RAIC','Done'],['Google Site / Final Presentation','IRAC','Not started'],['Written Report','ICRA','Not started']];
  $('#raciT').innerHTML = '<thead><tr><th>Deliverable</th>'+P.map(function(p){return '<th scope="col">'+p+'</th>';}).join('')+'<th>Status</th></tr></thead><tbody>'+RA.map(function(r){
    return '<tr><td class="tk">'+r[0].replace('&','&amp;')+'</td>'+r[1].split('').map(function(c){return '<td><span class="r '+c+'" title="'+({R:'Responsible',A:'Accountable',C:'Consulted',I:'Informed'})[c]+'">'+c+'</span></td>';}).join('')+'<td><span class="st '+(r[2]==='Done'?'d':'n')+'">'+r[2]+'</span></td></tr>';
  }).join('')+'</tbody>';

  /* References */
  var REFS = [
    ['Apple. (n.d.). <i>If an app asks to track your activity</i>. Apple Support.','https://support.apple.com/en-us/102420'],
    ['Bauer, T., Gordon, J., & Spillecke, D. (n.d.). The dawn of marketing’s next golden age: $200 billion and counting. <i>McKinsey on Marketing & Sales</i>. McKinsey & Company.','https://www.mckinsey.com/~/media/mckinsey/business%20functions/marketing%20and%20sales/our%20insights/is%20sports%20sponsorship%20worth%20it/marketing%20golden%20age.ashx'],
    ['Bhandari, R., Singer, M., & van der Scheer, H. (2014, June 1). <i>Using marketing analytics to drive superior growth</i>. McKinsey & Company.','https://www.mckinsey.com/capabilities/growth-marketing-and-sales/our-insights/using-marketing-analytics-to-drive-superior-growth'],
    ['EMARKETER. (n.d.). <i>Measuring success in influencer marketing: Why ROI is still a challenge</i>.','https://emarketer.com/content/measuring-success-influencer-marketing-roi-challenge'],
    ['Gershon, R., & Jiang, Z. (2024). Referral contagion: Downstream benefits of customer referrals. <i>Journal of Marketing Research, 62</i>(1), 97–116.','https://doi.org/10.1177/00222437241257886'],
    ['Google Ads Help. (n.d.). <i>About attribution models</i>. Google.','https://support.google.com/google-ads/answer/6259715'],
    ['Keenan, M. (2026, July 30). <i>Multitouch attribution: Models and tips (2026)</i>. Shopify Blog.','https://www.shopify.com/blog/multi-touch-attribution'],
    ['Mineo, G. (2025). <i>UTM codes: How to create UTM tracking URLs on Google Analytics</i>. HubSpot Blog.','https://blog.hubspot.com/marketing/what-are-utm-tracking-codes-ht'],
    ['Nielsen. (2013, September). <i>Under the influence: Consumer trust in advertising</i>.','https://www.nielsen.com/insights/2013/under-the-influence-consumer-trust-in-advertising'],
    ['NP Digital. (2025, March). <i>Session duration by traffic source</i>.','https://neilpatel.com/marketing-stats/average-session-duration-by-traffic-source'],
    ['Son, M. (2026, October 17). <i>UTM parameters: How to use UTM tracking links</i>. Shopify Blog.','https://www.shopify.com/blog/utm-parameters'],
    ['Viera, J. (2025, March 25). <i>How to increase survey response rate (and what counts as a “good” one)</i>. KnoCommerce.','https://knocommerce.com/blog/survey-response-rate/'],
    ['Wu, M.-J., Zhao, K., & Fils-Aime, F. (2022). Response rates of online surveys in published research: A meta-analysis. <i>Computers in Human Behavior Reports, 7</i>, 100206.','https://doi.org/10.1016/j.chbr.2022.100206'],
    ['Yotpo. (2015, January 21). <i>eCommerce mobile marketing to multiple screens</i> [Blog post].','https://www.yotpo.com/blog/mobile-marketing-for-ecommerce']
  ];
  $('#refs').innerHTML = REFS.map(function(r){return '<li>'+r[0]+' <a href="'+r[1]+'" target="_blank" rel="noopener">'+r[1]+'</a></li>';}).join('');

  /* Executive summary word count */
  var words = $$ps().join(' ').split(/\s+/).filter(Boolean).length;
  function $$ps(){ return X.$$('#sumText p:not(.wc)').map(function(p){return p.textContent;}); }
  $('#wc').textContent = 'Executive summary: ' + words + ' words (brief: 200 to 300).';
  window.TS_WORDS = words;

  /* Section navigation (drawer + rail) */
  var secs = X.$$('main > section');
  $('#drawerList').innerHTML = secs.map(function(s,i){return '<li><a href="#'+s.id+'" data-s="'+s.id+'"><i>'+String(i+1).padStart(2,'0')+'</i>'+s.dataset.title+'</a></li>';}).join('');
  $('#railwrap').innerHTML = secs.map(function(s){return '<a href="#'+s.id+'" data-s="'+s.id+'" aria-label="'+s.dataset.title+'"><span>'+s.dataset.title+'</span></a>';}).join('');
  window.TS_SECS = secs;
})();
