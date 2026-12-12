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

  var toastEl=null,toastT=0;
  function toast(msg){
    if(!document.body)return;
    if(!toastEl){toastEl=document.createElement('div');toastEl.setAttribute('role','status');
      toastEl.style.cssText='position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);z-index:2147483646;'+
        'background:rgba(20,16,4,.9);color:#ffe08a;border:1px solid #ffd23f;border-radius:999px;padding:7px 14px;font:700 15px/1.2 system-ui,-apple-system,sans-serif;'+
        'box-shadow:0 4px 18px rgba(0,0,0,.4);pointer-events:none;transition:opacity .3s;opacity:0;white-space:nowrap';
      document.body.appendChild(toastEl)}
    toastEl.textContent=msg;toastEl.style.opacity='1';clearTimeout(toastT);
    toastT=setTimeout(function(){toastEl.style.opacity='0'},2600)}

  var W={
    get coins(){return w.coins},
    set coins(v){v=+v;if(!isFinite(v))return;w.coins=Math.max(0,v);save();tell()},
    add:function(n){if(n>0)W.coins=w.coins+n;return w.coins},
    spend:function(n){if(!(n>0)||w.coins<n)return false;W.coins=w.coins-n;return true},
    award:function(n,why){n=Math.round(n);if(!(n>0))return 0;W.add(n);
      toast('+'+n+' coins'+(why?' · '+why:'')+'  ·  '+Math.floor(w.coins)+' total');return n},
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
      wave:function(n){return Math.min(10+2*n,60)},          // Holdout wave held
      waveBig:function(n){return 20+15*Math.min(n,10)},     // Horde Lane / Split Lane wave clear (was uncapped)
      boss:function(n){return 10*Math.min(n,10)},           // Horde Lane / Split Lane boss
      podLevel:function(n){return 15+Math.min(n,25)},       // Pod Hop level cleared
      sudoku:{easy:40,medium:80,hard:150,expert:250,daily:120},
      conquest:8,conquestCap:40,campaign:{easy:200,normal:350,hard:500}, // Shardlands
      sporeLevel:function(stars,first){return 50+stars*25+(first?50:0)}   // Sporeline level win
    }
  };
  window.Wallet=W;
})();
