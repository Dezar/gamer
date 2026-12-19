/* Arcade menu button: the same "back to the arcade" button in every game.
   Games load it with <script src="../menu.js"></script>.
   Optional placement on the script tag, so it never covers a game's own controls:
     data-corner="bl" | "br" | "tl" | "tr"   (default bl = bottom left)
     data-x="10"  data-y="10"                 (pixels in from that corner, safe areas added)
   Tapping it opens a small sheet: "Arcade menu" or "Keep playing", so a stray tap mid-run
   never throws the player out. Progress in every game is saved on the device as you play. */
(function(){
  var me=document.currentScript||{dataset:{}},ds=me.dataset||{};
  var corner=ds.corner||'bl',x=+ds.x||10,y=+ds.y||10;
  var top=corner[0]==='t',left=corner[1]==='l';
  var HOME='../';
  var FONT='system-ui,-apple-system,"Segoe UI",sans-serif';
  var house='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style="flex:none;display:block"><path d="M3 11.2 12 3.5l9 7.7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 10v9.5a1 1 0 0 0 1 1H10v-6h4v6h3.5a1 1 0 0 0 1-1V10" fill="currentColor"/></svg>';

  function init(){
    if(document.getElementById('arcadeMenuBtn'))return;
    var css=document.createElement('style');
    css.textContent=
      '#arcadeMenuBtn{position:fixed;z-index:2147483645;'+(top?'top':'bottom')+':calc('+y+'px + env(safe-area-inset-'+(top?'top':'bottom')+'));'+
        (left?'left':'right')+':calc('+x+'px + env(safe-area-inset-'+(left?'left':'right')+'));'+
        'height:44px;min-width:44px;box-sizing:border-box;display:flex;align-items:center;gap:6px;padding:0 11px;'+
        'border:2px solid #fff;border-radius:999px;background:#ffd23f;color:#2a1d00;font:800 15px/1 '+FONT+';'+
        'box-shadow:0 3px 12px rgba(0,0,0,.45);cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;'+
        'flex-direction:'+(left?'row':'row-reverse')+'}'+
      '#arcadeMenuBtn:active{transform:scale(.94)}'+
      '#arcadeMenuBtn:focus-visible{outline:3px solid #fff;outline-offset:2px}'+
      '#arcadeMenuBtn .lbl{overflow:hidden;white-space:nowrap;max-width:80px;transition:max-width .35s ease,opacity .35s ease}'+
      '#arcadeMenuBtn.tuck{padding:0}#arcadeMenuBtn.tuck svg{margin:0 auto}'+
      '#arcadeMenuBtn.tuck .lbl{max-width:0;opacity:0;margin-left:-6px}'+
      '#arcadeMenuSheet{position:fixed;inset:0;z-index:2147483646;display:none;align-items:center;justify-content:center;'+
        'background:rgba(0,0,0,.55);padding:20px;box-sizing:border-box}'+
      '#arcadeMenuSheet.on{display:flex}'+
      '#arcadeMenuSheet .box{width:100%;max-width:320px;background:#1d1b2e;color:#fff;border:2px solid #ffd23f;border-radius:18px;'+
        'padding:20px 18px 16px;text-align:center;font:600 15px/1.4 '+FONT+';box-shadow:0 10px 40px rgba(0,0,0,.6)}'+
      '#arcadeMenuSheet h2{margin:0 0 6px;font:800 20px/1.2 '+FONT+'}'+
      '#arcadeMenuSheet p{margin:0 0 16px;opacity:.8;font-weight:500}'+
      '#arcadeMenuSheet button{display:block;width:100%;height:48px;margin-top:10px;border:0;border-radius:12px;cursor:pointer;font:800 17px/1 '+FONT+'}'+
      '#arcadeMenuSheet .go{background:#ffd23f;color:#2a1d00}'+
      '#arcadeMenuSheet .stay{background:rgba(255,255,255,.12);color:#fff}';
    document.head.appendChild(css);

    var btn=document.createElement('button');btn.type='button';btn.id='arcadeMenuBtn';
    btn.setAttribute('aria-label','Arcade menu');btn.title='Back to the arcade menu';
    btn.innerHTML=house+'<span class="lbl">Menu</span>';

    var sheet=document.createElement('div');sheet.id='arcadeMenuSheet';
    sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label','Leave this game');
    sheet.innerHTML='<div class="box"><h2>Leave this game?</h2><p>Your coins and saved progress stay on this device.</p>'+
      '<button type="button" class="go">Arcade menu</button><button type="button" class="stay">Keep playing</button></div>';
    var go=sheet.querySelector('.go'),stay=sheet.querySelector('.stay');

    // keep game input handlers (drag to move, tap the board) from seeing taps on the button or sheet
    ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click','keydown'].forEach(function(t){
      btn.addEventListener(t,function(e){e.stopPropagation()});
      sheet.addEventListener(t,function(e){e.stopPropagation()})});
    function open(){sheet.classList.add('on');go.focus()}
    function close(){sheet.classList.remove('on');btn.focus()}
    btn.addEventListener('click',function(e){e.preventDefault();open()});
    go.addEventListener('click',function(){location.href=HOME});
    stay.addEventListener('click',close);
    sheet.addEventListener('click',function(e){if(e.target===sheet)close()});
    sheet.addEventListener('keydown',function(e){if(e.key==='Escape')close()});

    document.body.appendChild(btn);document.body.appendChild(sheet);
    // show the word "Menu" for a moment so players notice it, then shrink to just the house
    setTimeout(function(){btn.classList.add('tuck')},3500);
  }
  if(document.body)init();else document.addEventListener('DOMContentLoaded',init);
})();
