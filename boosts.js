/* Shared Boosts menu for the tycoon games. Load after wallet.js.
   Boosts.init({state:()=>S, save, refresh, open:[buttons], items:[...], cash:{give:n=>{}, life:()=>lifetime cash (sampled into a rate) or rate:()=>perSec},
                active:()=>true while timed boosts should count down, onOpen, onClose})
   Each item: {k:'speed', ico, name, d, cost (coins), T (seconds added), max (seconds cap), tick (true: this menu counts it down)}.
   Every boost can be started with an ad or with arcade coins. The Bag of Cash costs 10 coins and pays
   about 5 minutes of the game's normal earnings (at least $100). */
(function(){
  var cfg=null,ov=null,rows=[],cashRow=null,strip=null,last=performance.now();
  function S(){return cfg.state()}
  function left(k){var v=+S()[k];return isFinite(v)&&v>0?v:0}
  function full(it){return left(it.k)+it.T>it.max+1}
  function dur(s){s=Math.ceil(s);var m=Math.floor(s/60);return m+':'+String(s%60).padStart(2,'0')}
  function money(n){var F=['','K','M','B','T','Qa','Qi','Sx'],e=n<1000?0:Math.min(Math.floor(Math.log10(n)/3),F.length-1);
    return '$'+(e?(n/Math.pow(1000,e)).toFixed(2).replace(/\.?0+$/,''):Math.floor(n).toLocaleString())+F[e]}
  function rate(){return cfg.cash.rate?(+cfg.cash.rate()||0):(+S().bstRate||0)}
  function cashPack(){var r=rate(),v=Math.max(100,r*300),p=Math.pow(10,Math.floor(Math.log10(v))-1);return Math.round(v/p)*p}
  function start(it){if(full(it))return;S()[it.k]=left(it.k)+it.T;Wallet.toast(it.ico+' '+it.name+'! '+it.d);done()}
  function done(){try{cfg.save()}catch(e){}try{cfg.refresh&&cfg.refresh(true)}catch(e){}upd()}
  var css='.bst-o{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:#0c0a1ee8;padding:16px;font:16px/1.35 Nunito,system-ui,sans-serif;color:#fff8ec}'+
    '.bst-c{background:#2a2444;border:1px solid #463d6e;border-radius:20px;padding:18px;max-width:380px;width:100%;max-height:calc(100vh - 32px);overflow:auto;text-align:center}'+
    '.bst-c h2{font:400 30px/1.1 "Lilita One",Impact,sans-serif;margin:0 0 6px;color:#ffb340}.bst-c p{margin:0 0 12px;color:#bdb5d8;font-size:14px}'+
    '.bst-l{display:grid;gap:8px;margin:0 0 12px;text-align:left}'+
    '.bst-r{display:grid;grid-template-columns:36px 1fr;gap:6px 10px;align-items:center;background:#0003;border-radius:14px;padding:8px 10px}'+
    '.bst-i{font-size:26px;text-align:center}.bst-n{font:400 17px/1.1 "Lilita One",sans-serif}.bst-d{font-size:13px;color:#bdb5d8}.bst-d b{color:#ffd23f}'+
    '.bst-b{grid-column:1/-1;display:flex;gap:6px}.bst-o button{flex:1;min-height:42px;border-radius:12px;font:800 14px Nunito,system-ui,sans-serif;cursor:pointer;touch-action:manipulation;border:1px solid #463d6e;background:#2a2444;color:#fff8ec}'+
    '.bst-o button.ad{background:#ff8a5c;border-color:#ff8a5c;color:#2a1100}.bst-o button.cn{background:#ffd23f;border-color:#ffd23f;color:#2a1d00}.bst-o button:disabled{opacity:.45;cursor:default}'+
    '.bst-s{position:fixed;left:44px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:2147482000;display:flex;gap:5px;justify-content:center;flex-wrap:wrap;pointer-events:none}'+
    '.bst-s span{background:rgba(255,210,63,.92);color:#2a1d00;border-radius:999px;padding:3px 9px;font:800 12px Nunito,system-ui,sans-serif;box-shadow:0 2px 8px #0006}';
  function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
  function build(){
    var st=el('style');st.textContent=css;document.head.appendChild(st);
    ov=el('div','bst-o');ov.hidden=true;ov.style.display='none';
    var c=el('div','bst-c','<h2>'+(cfg.title||'⚡ Boosts')+'</h2><p>Watch an ad or spend arcade coins. Start a boost again to add more time.</p>');
    var L=el('div','bst-l');
    cfg.items.forEach(function(it){var r=el('div','bst-r','<div class="bst-i">'+it.ico+'</div><div><div class="bst-n">'+it.name+'</div><div class="bst-d"></div></div>'+
      '<div class="bst-b"><button class="ad" type="button">▶ Watch ad</button><button class="cn" type="button">🪙 '+it.cost+'</button></div>');
      var b=r.querySelectorAll('button');b[0].onclick=function(){if(full(it))return;Wallet.watchAd(function(){start(it)})};
      b[1].onclick=function(){if(full(it)||!Wallet.spend(it.cost))return;start(it)};
      rows.push({it:it,ad:b[0],cn:b[1],d:r.querySelector('.bst-d')});L.appendChild(r)});
    var r=el('div','bst-r','<div class="bst-i">💵</div><div><div class="bst-n">Bag of Cash</div><div class="bst-d"></div></div><div class="bst-b"><button class="cn" type="button">🪙 10 · Buy cash</button></div>');
    cashRow={b:r.querySelector('button'),d:r.querySelector('.bst-d')};
    cashRow.b.onclick=function(){if(!Wallet.spend(10))return;var n=cashPack();cfg.cash.give(n);Wallet.toast('💵 +'+money(n)+' cash  ·  '+Math.floor(Wallet.coins)+' coins left');done()};
    L.appendChild(r);c.appendChild(L);
    var x=el('button',null,'Close');x.type='button';x.style.maxWidth='160px';x.onclick=close;c.appendChild(x);
    ov.appendChild(c);ov.addEventListener('click',function(e){if(e.target===ov)close()});document.body.appendChild(ov);
    strip=el('div','bst-s');document.body.appendChild(strip);
    (cfg.open||[]).forEach(function(b){if(!b)return;b.onclick=open;b.disabled=false;
      // games that disable their boost button when coins run low: keep it usable, ads are free
      try{new MutationObserver(function(){if(b.disabled)b.disabled=false}).observe(b,{attributes:true,attributeFilter:['disabled']})}catch(e){}});
    Wallet.onChange(upd);
    setInterval(tick,250);
  }
  function open(){ov.hidden=false;ov.style.display='grid';try{cfg.onOpen&&cfg.onOpen()}catch(e){}upd()}
  function close(){if(ov.hidden)return;ov.hidden=true;ov.style.display='none';try{cfg.onClose&&cfg.onClose()}catch(e){}}
  function tick(){var t=performance.now(),dt=Math.min(1,(t-last)/1000);last=t;if(document.hidden){lastLife=null;return}
    var s=S();if(!cfg.active||cfg.active())cfg.items.forEach(function(it){if(it.tick&&s[it.k]>0)s[it.k]=Math.max(0,s[it.k]-dt)});
    // earnings rate for the Bag of Cash: slow average of lifetime cash growth while the game is open
    if(cfg.cash.life){var L=+cfg.cash.life()||0;if(lastLife!=null&&L>=lastLife&&dt>0){var inst=(L-lastLife)/dt,a=dt/90,cur=+s.bstRate||0;
      // skip one-off lumps (collecting away earnings, catch-up after a hidden tab)
      if(inst<=Math.max(50,cur*30))s.bstRate=cur*(1-a)+inst*a}lastLife=L}
    upd()}
  var lastLife=null;
  var stripKey='';
  function upd(){if(!cfg)return;
    var parts=[];cfg.items.forEach(function(it){var v=left(it.k);if(v>0)parts.push(it.ico+' '+(it.tag||it.name)+' '+dur(v))});
    var k=parts.join('|');if(k!==stripKey){stripKey=k;strip.innerHTML=parts.map(function(p){return '<span>'+p+'</span>'}).join('')}
    if(ov.hidden)return;
    rows.forEach(function(r){var f=full(r.it),v=left(r.it.k);r.ad.disabled=f;r.cn.disabled=f||Wallet.coins<r.it.cost;
      r.d.textContent=r.it.d+' for '+Math.round(r.it.T/60)+' min'+(v>0?' · '+dur(v)+' left':'')+(f?' (max time)':'')});
    cashRow.d.innerHTML='Get <b>'+money(cashPack())+'</b> right now (about 5 minutes of earnings)';cashRow.b.disabled=Wallet.coins<10}
  window.Boosts={
    init:function(c){cfg=c;var s=S();c.items.forEach(function(it){if(!(s[it.k]>0))s[it.k]=0});
      if(document.body)build();else document.addEventListener('DOMContentLoaded',build)},
    on:function(k){return cfg?left(k)>0:false},
    speed:function(){return cfg&&left('speed')>0?2:1},
    open:function(){open()}
  };
})();
