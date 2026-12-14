(function(){
  if(window.__informeLang) return; window.__informeLang=1;
  var KEY='informe-idioma', btns={}, lang='es', busy=false;
  try{ if(localStorage.getItem(KEY)==='en') lang='en'; }catch(e){}

  function dict(){ return window.__I18N_EN || {}; }
  var rev=null;
  function back(){
    if(!rev){ rev={}; var d=dict(); for(var k in d) if(!(d[k] in rev)) rev[d[k]]=k; }
    return rev;
  }
  function norm(s){ return s.replace(/\s+/g,' ').trim(); }
  function skip(n){
    for(var p=n.parentNode; p && p.nodeType===1; p=p.parentNode){
      var t=p.tagName; if(t==='SCRIPT'||t==='STYLE'||p.id==='informe-lang') return true;
    }
    return false;
  }
  function doText(n){
    if(lang==='en'){
      var cur=n.nodeValue, k=norm(cur); if(!k) return;
      var v=dict()[k]; if(v===undefined || v===k) return;
      if(n.__es===undefined || n.__en!==cur) n.__es=cur;
      var lead=cur.match(/^\s*/)[0], tail=cur.match(/\s*$/)[0];
      n.__en=lead+v+tail; n.nodeValue=n.__en;
    } else if(n.__es!==undefined && n.nodeValue===n.__en){
      n.nodeValue=n.__es; n.__es=undefined; n.__en=undefined;
    } else {
      n.__es=undefined; n.__en=undefined;
      var c=n.nodeValue, k2=norm(c), s=k2 && back()[k2];
      if(s && s!==k2) n.nodeValue=c.match(/^\s*/)[0]+s+c.match(/\s*$/)[0];
    }
  }
  function doAlt(el){
    var a=el.getAttribute('alt'); if(a==null) return;
    if(lang==='en'){
      var v=dict()[norm(a)]; if(v===undefined) return;
      if(el.__altEs===undefined) el.__altEs=a;
      el.setAttribute('alt',v);
    } else if(el.__altEs!==undefined){ el.setAttribute('alt',el.__altEs); el.__altEs=undefined; }
  }
  function walk(root){
    if(!root) return;
    if(root.nodeType===3){ if(!skip(root)) doText(root); return; }
    if(root.nodeType!==1 || root.id==='informe-lang' || root.tagName==='SCRIPT' || root.tagName==='STYLE') return;
    if(skip(root)) return;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){ return skip(n)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT; }});
    var n, list=[]; while((n=w.nextNode())) list.push(n);
    list.forEach(doText);
    if(root.hasAttribute && root.hasAttribute('alt')) doAlt(root);
    [].forEach.call(root.querySelectorAll('[alt]'),doAlt);
  }
  function applyAll(){
    busy=true;
    try{ walk(document.body); }finally{ busy=false; }
    document.documentElement.lang=lang;
    paint();
  }
  function setLang(l){
    if(l===lang) return;
    lang=l;
    try{ localStorage.setItem(KEY,l); }catch(e){}
    applyAll();
  }
  function paint(){
    ['es','en'].forEach(function(k){ var b=btns[k]; if(!b) return;
      b.style.background = k===lang ? '#FCC302' : 'transparent';
      b.style.color = k===lang ? '#17181B' : '#F4F0E6';
      b.setAttribute('aria-pressed', k===lang ? 'true' : 'false'); });
  }

  function ui(){
    if(document.getElementById('informe-lang')) return;
    var w=document.createElement('div'); w.id='informe-lang'; w.setAttribute('translate','no');
    w.setAttribute('role','group'); w.setAttribute('aria-label','English and Spanish');
    w.style.cssText="position:fixed;top:calc(12px + env(safe-area-inset-top));right:12px;z-index:9999;display:flex;align-items:center;gap:2px;padding:4px;background:#17181B;border-radius:999px;box-shadow:0 6px 22px rgba(23,24,27,.28)";
    [['es','Espa\u00f1ol'],['en','English']].forEach(function(p){
      var b=document.createElement('button'); b.type='button'; b.textContent=p[1];
      b.style.cssText="all:unset;box-sizing:border-box;cursor:pointer;height:32px;padding:0 13px;display:grid;place-items:center;border-radius:999px;font:500 10px/1 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase;transition:background .15s,color .15s;-webkit-tap-highlight-color:transparent;touch-action:manipulation";
      b.onclick=function(){ setLang(p[0]); };
      btns[p[0]]=b; w.appendChild(b);
    });
    document.body.appendChild(w);
    var ps=document.createElement('style');
    ps.textContent='@media print{#informe-lang{display:none !important}}';
    document.head.appendChild(ps);
    paint();

    var pend=[], raf=0;
    new MutationObserver(function(muts){
      if(busy) return;
      muts.forEach(function(m){
        if(m.type==='characterData') pend.push(m.target);
        else [].forEach.call(m.addedNodes,function(n){ pend.push(n); });
      });
      if(!raf) raf=requestAnimationFrame(function(){
        raf=0; var q=pend; pend=[]; busy=true;
        try{ q.forEach(walk); }finally{ busy=false; }
      });
    }).observe(document.body,{childList:true,subtree:true,characterData:true});

    if(lang==='en'){ applyAll(); setTimeout(applyAll,800); setTimeout(applyAll,2500); }
  }

  if(document.body) ui(); else document.addEventListener('DOMContentLoaded',ui);
})();
