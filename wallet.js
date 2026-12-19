/* Arcade wallet: one coin balance shared by every game on this device.
   Games load it with <script src="../wallet.js"></script> before their own script.
   Wallet.link(obj,'coins','gameId') makes obj.coins read and write the shared balance
   (old per-game balances are folded in once). Wallet.award(n,why) adds coins and shows a toast.
   EARN is the shared payout table, so every game pays on the same scale. */
(function(){
  var KEY='arcade.wallet',w=null,subs=[];
  function load(){var v=null;try{v=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
    if(!v||typeof v!=='object')v={};if(typeof v.coins!=='number'||!isFinite(v.coins))v.coins=0;v.merged=v.merged||{};return v}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(w))}catch(e){}}
  function tell(){for(var i=0;i<subs.length;i++){try{subs[i](w.coins)}catch(e){}}}
  w=load();
  // another tab spent or earned coins: pick up the new balance
  window.addEventListener('storage',function(e){if(e.key===KEY){w=load();tell()}});
  // coming back to a page kept in memory (back button, app switch): re-read the balance
  function fresh(){var v=load();if(v.coins!==w.coins){w=v;tell()}else w=v}
  window.addEventListener('pageshow',fresh);document.addEventListener('visibilitychange',function(){if(!document.hidden)fresh()});

  var toastEl=null,toastT=0,msgEl=null,adBtn=null,adFor=0;
  function build(){
    toastEl=document.createElement('div');toastEl.setAttribute('role','status');
    toastEl.style.cssText='position:fixed;left:0;right:0;margin:0 auto;width:max-content;top:calc(10px + env(safe-area-inset-top));z-index:2147483646;'+
      'display:flex;align-items:center;gap:10px;max-width:calc(100vw - 20px);box-sizing:border-box;'+
      'background:rgba(20,16,4,.92);color:#ffe08a;border:1px solid #ffd23f;border-radius:999px;padding:7px 8px 7px 14px;font:700 15px/1.2 system-ui,-apple-system,sans-serif;'+
      'box-shadow:0 4px 18px rgba(0,0,0,.4);pointer-events:none;transition:opacity .3s;opacity:0';
    msgEl=document.createElement('span');msgEl.style.cssText='white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    adBtn=document.createElement('button');adBtn.type='button';
    adBtn.style.cssText='flex:none;border:0;border-radius:999px;background:#ffd23f;color:#2a1d00;font:800 14px/1 system-ui,-apple-system,sans-serif;padding:8px 12px;cursor:pointer;pointer-events:auto';
    adBtn.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();var n=adFor;if(!n)return;adFor=0;
      W.watchAd(function(){W.add(n);show('Doubled! +'+n+' more  ·  '+Math.floor(w.coins)+' total',0)})});
    adBtn.addEventListener('pointerdown',function(e){e.stopPropagation()});
    toastEl.appendChild(msgEl);toastEl.appendChild(adBtn);document.body.appendChild(toastEl)}
  function show(msg,ad){
    if(!document.body)return;if(!toastEl)build();
    msgEl.textContent=msg;adFor=ad||0;adBtn.textContent='▶ Watch ad: ×2';adBtn.style.display=adFor?'':'none';
    toastEl.style.padding=adFor?'7px 8px 7px 14px':'7px 14px';
    toastEl.style.opacity='1';clearTimeout(toastT);
    toastT=setTimeout(function(){toastEl.style.opacity='0';adBtn.style.display='none';adFor=0},adFor?8000:2600)}
  function toast(msg){show(msg,0)}

  var W={
    get coins(){return w.coins},
    set coins(v){v=+v;if(!isFinite(v))return;w.coins=Math.max(0,v);save();tell()},
    add:function(n){if(n>0)W.coins=w.coins+n;return w.coins},
    spend:function(n){if(!(n>0)||w.coins<n)return false;W.coins=w.coins-n;return true},
    // pay a wave/level reward; the banner offers an ad that doubles it (pass false to skip the offer)
    award:function(n,why,ad){n=Math.round(n);if(!(n>0))return 0;W.add(n);
      show('+'+n+' coins'+(why?' · '+why:'')+(ad===false?'  ·  '+Math.floor(w.coins)+' total':''),ad===false?0:n);return n},
    // placeholder ad: pays out at once for now; swap in a real ad network here later
    watchAd:function(done){done()},
    onChange:function(fn){subs.push(fn)},
    toast:toast,
    // fold a game's old balance in once, then route obj[prop] to the shared wallet
    link:function(obj,prop,id){
      if(!w.merged[id]){var old=+obj[prop];if(old>0&&isFinite(old))w.coins+=old;w.merged[id]=1;save()}
      delete obj[prop];
      Object.defineProperty(obj,prop,{configurable:true,enumerable:false,get:function(){return w.coins},set:function(v){W.coins=v}});
      return obj},
    // Shared payout scale. Rough target for every game: about 40 to 80 coins per minute of good play.
    EARN:{
      // Coins come only from beating a wave or level, never from kills.
      wave:function(n){return Math.min(10+2*n,60)},          // Holdout wave held
      ring:function(n){return Math.min(15+3*n,75)},          // Ringfort wave cleared (banked when the run ends)
      lane:function(n){return 30+25*Math.min(n,10)},         // Horde Lane / Split Lane wave clear, stops growing at wave 10
      podLevel:function(n){return 15+Math.min(n,25)},       // Pod Hop level cleared
      sudoku:{easy:40,medium:80,hard:150,expert:250,daily:120},
      turn:function(taken){return Math.min(8*taken,40)},campaign:{easy:200,normal:350,hard:500}, // Shardlands: end of a turn where you took land; campaign win
      sporeLevel:function(stars,first){return 50+stars*25+(first?50:0)},   // Sporeline level win
      arena:function(n){return Math.min(20+5*n,75)},         // Last Light wave survived
      keepLevel:function(n,first){return first?100+20*Math.min(n,25):40}  // Merge Keep level beaten, 30 waves (replays pay 40)
    }
  };
  window.Wallet=W;
})();
