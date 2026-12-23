(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var SP=window.SPEAKERS, PG=window.PROGRAM, BIOS=window.BIOS||{};
var byId={}; SP.forEach(function(s){var b=BIOS[s.id]||{};if(b.role)s.role=b.role;s.hl=b.hl||'';s.bio=b.bio||[];
  var pub=s.pub||'ok';
  if(pub==='nophoto'||pub==='hold')s.photo=null;   /* 写真未回収／掲載未確認 → プレースホルダー */
  if(pub==='hold'){s.name='登壇者調整中';s.org='';s.role='';s.alias='';s.en='';s.hl='';s.bio=[];}   /* 掲載未確認 → 氏名・所属を出さない */
  byId[s.id]=s});
if(window.bindSite)window.bindSite();

/* ---------- deterministic generated portrait (used until real photos are supplied) ---------- */
function hash(str){var h=2166136261;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function portrait(id){
  var h=hash(id), r=function(n){h=Math.imul(h^(h>>>15),2246822519)>>>0;return (h%1000)/1000*n};
  var a=Math.round(r(60)+110), cx=48+r(10), hy=34+r(5), hr=15+r(3), sw=70+r(14);
  var c1=['#2B43FF','#1E35F2','#2A3CF5','#1830E8'][Math.floor(r(4))], c2=['#0B1AA8','#0A1690','#101FB8'][Math.floor(r(3))];
  var g='g'+id, lines='';
  for(var i=0;i<9;i++){lines+='<line x1="'+(-10+i*14)+'" y1="130" x2="'+(40+i*14)+'" y2="-10" stroke="#fff" stroke-opacity=".05" stroke-width="3"/>'}
  return '<svg viewBox="0 0 100 125" preserveAspectRatio="xMidYMid slice" role="img" aria-label="写真準備中"><defs><linearGradient id="'+g+'" gradientTransform="rotate('+a+' .5 .5)"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient></defs><rect width="100" height="125" fill="url(#'+g+')"/>'+lines+
    '<path d="M'+(cx-sw/2)+' 125 C'+(cx-sw/2)+' 92 '+(cx-16)+' 80 '+cx+' 80 C'+(cx+16)+' 80 '+(cx+sw/2)+' 92 '+(cx+sw/2)+' 125Z" fill="#fff" fill-opacity=".22"/>'+
    '<ellipse cx="'+cx+'" cy="'+(hy+14)+'" rx="'+(hr*.9)+'" ry="'+hr+'" fill="#fff" fill-opacity=".34"/></svg>';
}
function photoHTML(s){
  if(s.photo){return '<img src="'+s.photo+'" alt="'+s.name+'" onerror="this.parentNode.classList.remove(\'real\');this.outerHTML=window.__portrait(\''+s.id+'\')">'}
  return portrait(s.id);
}
window.__portrait=portrait;

/* ---------- session lookup ---------- */
var sessions={};
PG.forEach(function(p){ if(p.id)sessions[p.id]=p; if(p.ent)sessions[p.ent.id]=p.ent; if(p.smb)sessions[p.smb.id]=p.smb; });
/* 題目・概要が仮案の枠（draft:true）: SITE_FLAGS.showDraftSessions=false なら題目を Coming Soon に差し替え、概要は出さない */
var SHOW_DRAFT=!(window.SITE_FLAGS&&window.SITE_FLAGS.showDraftSessions===false);
Object.keys(sessions).forEach(function(k){var x=sessions[k]; if(x.draft&&!SHOW_DRAFT){x.title='Coming Soon';x.note='題目・概要は公開準備中です。';x.fmt=x.fmt||'';x.draftOff=true}});
function draftTag(x,short){return (x.draft&&!x.draftOff)?(short?'題目は仮案':'題目・概要は仮案'):''}
function timeOf(id){
  for(var i=0;i<PG.length;i++){var p=PG[i]; if(p.id===id||(p.ent&&p.ent.id===id)||(p.smb&&p.smb.id===id))return p.e?p.t+'–'+p.e:p.t}
  return '';
}

/* ---------- status label — one source of truth. 表示は全員「登壇予定」に統一（内部の status 値は進行管理用に保持） ---------- */
var ST={confirmed:'登壇予定',expected:'登壇予定'};
function stLabel(s){return ST[s.status]||ST.expected}
function badge(s){return '<span class="badge mono">'+stLabel(s)+'</span>'}
/* 人物が決まっていない枠のみ「登壇者調整中」とする（人物には使わない） */
function isPending(k){ return k==='special'||k.indexOf('tbd:')===0; }

/* ---------- key visual: 主な登壇予定者（既存の写真・所属・氏名データを再利用。生成画像は使わない） ---------- */
(function(){
  var host=$('#kvxG'); if(!host)return;
  var ORDER=['enami','oda','ueno','narita','ono','ogata'];   /* 左→右、上段→下段 */
  var list=ORDER.map(function(id){return byId[id]}).filter(function(s){return s&&s.photo&&s.name&&s.org});
  /* 所属は意味の切れ目だけで折り返す（略称・ロゴへの置換はしない） */
  function orgHTML(o){return o.replace(/(ホールディングス|エージェント)$/,'<wbr>$1').replace(/^日本(?=マイクロソフト)/,'日本<wbr>').replace(/ /g,'<wbr> ')}
  function render(items,textOnly){
    var n=textOnly?0:items.length;
    host.className='kvx-g'+(n>=6?' n6':n>=4?' n4':' ntx');
    host.innerHTML=items.map(function(s,i){
      var ko=s.kvOrg||s.org, cap='<span class="kvx-cap"><span class="kvx-org">'+orgHTML(ko)+'</span><b class="kvx-nm">'+s.name+'</b></span>';
      if(n<4)return '<div class="kvx-f" role="button" tabindex="0" data-kv="'+s.id+'" aria-label="'+ko+' '+s.name+' のプロフィールを開く">'+cap+'</div>';
      return '<div class="kvx-f'+(i>=4?' kvx-more':'')+'" role="button" tabindex="0" data-id="'+s.id+'" data-kv="'+s.id+'" aria-label="'+ko+' '+s.name+' のプロフィールを開く"><span class="kvx-ph"><img src="'+s.photo+'" alt="" decoding="async"></span>'+cap+'</div>';
    }).join('');
  }
  render(list);
  /* 画像が読めない人物は枠から外し、残りが4名以上なら4名（2×2）、未満なら所属名の文字組みに切り替える */
  var ok=[],left=list.length;
  list.forEach(function(s){var im=new Image();
    im.onload=im.onerror=function(){ if(im.naturalWidth>0)ok.push(s.id); if(--left===0&&ok.length<list.length){
      var keep=list.filter(function(x){return ok.indexOf(x.id)>=0});
      if(keep.length>=4)keep=keep.slice(0,4);
      else keep=null;   /* 4名未満: 登録済みの所属名・氏名を文字だけで表示 */
      render(keep||list,!keep); } };
    im.src=s.photo; });
  function act(el){ if(el&&window.__spOpen)window.__spOpen(el.getAttribute('data-kv')); }
  host.addEventListener('click',function(e){act(e.target.closest('[data-kv]'))});
  host.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){var t=e.target.closest('[data-kv]'); if(t){e.preventDefault();act(t)}} });
})();

/* ---------- speakers ---------- */
(function(){
  var html='', soon='';
  SP.forEach(function(s,idx){
    if(idx===SP.length-1)html+='@@SOON@@';
    var ids=s.sessions||(s.session?[s.session]:[]);
    var ses=ids.length&&sessions[ids[0]];
    var pend=false;
    var ssHTML=ids.length?ids.map(function(id){var x=sessions[id];return '<span class="mono">'+timeOf(id)+(x.slotStatus?'　'+x.slotStatus:'')+(draftTag(x,1)?'　'+draftTag(x,1):'')+'</span><a href="#'+id+'" data-go="'+id+'">'+x.title+'</a>'}).join(''):'<span class="mono">Session</span>登壇セッション調整中';
    html+='<article class="card'+(pend?' pend':'')+'" tabindex="0" role="button" data-sp="'+s.id+'" aria-label="'+s.name+'（'+stLabel(s)+'）のプロフィールを開く"><div class="ph'+(s.photo?' real':'')+'">'+photoHTML(s)+badge(s)+'</div><div class="meta">'+
      '<span class="org">'+s.org+'</span>'+
      '<h3 class="nm jp">'+s.name+(s.alias?'<small>'+s.alias+'</small>':'')+'</h3>'+
      '<span class="rl">'+(s.role||'&nbsp;')+'</span>'+(s.hl?'<span class="hl">'+s.hl+'</span>':'')+
      '<div class="ss">'+ssHTML+'</div><span class="more mono">Profile +</span></div></article>';
  });
  soon='<article class="card soon"><span class="mono" style="color:var(--cobalt)">Special Keynote　特別基調講演</span><div class="disp">COMING<br>SOON</div><p>基調講演に、AIの未来と経営を語る有識者を選定中です。決定次第お知らせします。</p></article>';
  /* 最終行を「Coming soon」の枠で埋め、登壇者が順次追加されることを示す */
  var wide='<article class="card soon wide"><span class="mono" style="color:var(--cobalt)">More speakers</span><div class="disp">COMING SOON</div><p>登壇者を順次発表します。</p></article>';
  $('#spGrid').innerHTML=html.replace('@@SOON@@',soon)+wide;
})();

/* ---------- Physical AI feature: show the featured speaker's own session (from the program data) ---------- */
(function(){
  var ph=$('#phyPh'), og=byId.ogata, cap=$('#phyCap'), btn=$('#phyBtn');
  if(ph&&og)ph.innerHTML=photoHTML(og)+badge(og);
  if(cap&&og)cap.innerHTML='<span class="org">'+og.org+'</span><span class="nm">'+og.name+'</span><span class="rl">'+(og.role||'')+'</span><span class="phy-ses" id="phySes"></span><span class="more mono">Profile +</span>';
  if(btn&&og)btn.setAttribute('aria-label',og.name+' のプロフィールを開く');
  var el=$('#phySes'), s=byId.ogata, id=s&&s.session; if(!el||!id||!sessions[id])return;
  el.innerHTML='<span class="mono">'+timeOf(id)+'</span>'+sessions[id].title;
})();

/* ---------- themes / tracks: session lists generated from the program (titles stay in one place) ---------- */
(function(){
  $$('[data-ses]').forEach(function(ul){
    ul.innerHTML=ul.getAttribute('data-ses').split(',').map(function(id){
      var x=sessions[id]; if(!x)return '';
      var pend=(x.who||[]).some(isPending);
      return '<li><a href="#'+id+'" data-go="'+id+'"><span class="mono">'+timeOf(id)+'</span>'+x.title+'</a>'+(pend?'<em class="pnd">登壇者調整中</em>':'')+(draftTag(x,1)?'<em class="pnd">'+draftTag(x,1)+'</em>':'')+'</li>';
    }).join('');
  });
  $$('[data-track]').forEach(function(ul){
    var key=ul.getAttribute('data-track'), out='';
    PG.forEach(function(p){ if(p.type==='tracks'){var x=p[key]; var pend=(x.who||[]).some(isPending);
      out+='<li><span class="mono">'+p.t+'</span><span>'+x.title+(pend?'<em class="pnd">登壇者調整中</em>':'')+'</span></li>';}});
    ul.innerHTML=out;
  });
})();

/* ---------- sponsors: confirmed logos only; the rest stay as "Coming soon" slots ---------- */
(function(){
  var list=(window.SPONSORS||[]).filter(function(x){return x.confirmed});
  function fill(sel,tier,n,big){
    var el=$(sel); if(!el)return;
    var items=list.filter(function(x){return x.tier===tier}), h='';
    if(items.length>n)n=Math.ceil((items.length+1)/4)*4;
    items.forEach(function(x){h+='<div class="stile'+(big?' big':'')+'"><span class="chip-s'+(x.chip?' alt':'')+'">'+(x.chip||'協賛予定')+'</span><img src="'+x.logo+'" alt="'+x.name+'" style="--h:'+(x.h||40)+'px"></div>'});
    for(var i=items.length;i<n;i++)h+='<div class="stile'+(big?' big':'')+' soon"><span class="mono">'+(big?'Special Sponsor':'Sponsor')+'</span><b>Coming soon</b>'+(big?'<small>特別協賛の枠があります</small>':'')+'</div>';
    el.innerHTML=h;
  }
  fill('#slotsSpecial','special',2,true);
  fill('#slotsStd','std',4,false);
})();

/* ---------- program ---------- */
(function(){
  function whoHTML(list,slot){
    var out=[];
    list.forEach(function(k){
      if(k==='special'){out.push('<span class="w tbd"><span class="av"></span><span><b>Coming soon</b><span class="t">登壇者調整中（特別基調講演・有識者を選定中）</span></span></span>');return}
      if(k.indexOf('tbd:')===0){out.push('<span class="w tbd"><span class="av"></span><span><b>Coming soon</b><span class="t">登壇者調整中（'+k.slice(4)+'）</span></span></span>');return}
      var s=byId[k], pend=false;
      out.push('<span class="w'+(pend?' pw':'')+'"><span class="av">'+photoHTML(s)+'</span><span><b>'+s.name+'</b><span class="t">'+s.org+'</span><span class="t st'+((pend||slot)?' wait':'')+'">'+(slot||stLabel(s))+'</span></span></span>');
    });
    return out.join('<span class="x">×</span>');
  }
  function ses(x,cls){
    var pend=(x.who||[]).some(isPending)||!!x.slotStatus;
    var chip=x.slotStatus?x.slotStatus:'登壇者調整中';
    return '<div class="ses '+(cls||'')+(pend?' pending':'')+'" id="'+x.id+'"><span class="mono">'+x.tag+(pend?'<em class="chip-p">'+chip+'</em>':'')+(draftTag(x)?'<em class="chip-p">'+draftTag(x)+'</em>':'')+'</span><h4 class="jp">'+x.title+'</h4>'+(x.note?'<p class="ses-note">'+x.note+'</p>':'')+(x.fmt?'<p class="ses-note ses-fmt">'+x.fmt+'</p>':'')+(x.who&&x.who.length?'<div class="who">'+whoHTML(x.who,x.slotStatus)+'</div>':'')+'</div>';
  }
  function mins(t,e){var m=/^(\d{1,2}):(\d\d)$/,a=m.exec(t),b=m.exec(e||'');return(a&&b)?(+b[1]*60+ +b[2])-(+a[1]*60+ +a[2]):0}
  function dur(p){var n=mins(p.t,p.e);return n>0?'<i class="dur">'+n+'分</i>':''}
  var h='';
  PG.forEach(function(p){
    if(p.type==='note'){
      h+='<div class="row"><div class="tm b">'+p.t+'</div><div class="brk note">'+p.title+'</div></div>';return;
    }
    if(p.type==='break'){
      h+='<div class="row"><div class="tm b">'+p.t+'</div><div class="brk mono"><span>'+p.title+'　'+p.t+'–'+p.e+'</span>'+dur(p)+'</div></div>';return;
    }
    h+='<div class="row"><div class="tm">'+p.t+(p.e?'<span>'+p.e+'</span>':'')+dur(p)+'</div>';
    if(p.type==='tracks'){
      h+='<div class="cell">'+ses(p.ent,'ent')+'</div><div class="cell">'+ses(p.smb,'')+'</div>';
    }else{
      var key=/KEYNOTE|CLOSING SESSION|COMMON|SPECIAL SESSION/.test(p.tag);
      h+='<div class="cell full">'+ses(p,p.type==='party'?'party':(key?'key':''))+'</div>';
    }
    h+='</div>';
  });
  $('#pg').innerHTML=h;
  $$('[data-go]').forEach(function(a){a.addEventListener('click',function(e){
    var el=document.getElementById(a.getAttribute('data-go')); if(!el)return;
    e.preventDefault(); el.scrollIntoView({behavior:'smooth',block:'center'});
    el.classList.add('hl'); setTimeout(function(){el.classList.remove('hl')},2200);
  })});
})();

/* ---------- speaker profile dialog ---------- */
(function(){
  var dlg=$('#spDlg'), box=$('#spDlgIn'); if(!dlg)return;
  function open(id){
    var s=byId[id]; if(!s)return;
    var ids=s.sessions||(s.session?[s.session]:[]), pend=false;
    var sesHTML=ids.length?ids.map(function(id){var x=sessions[id];return '<div class="dsess"><span class="mono">'+timeOf(id)+(x.slotStatus?'　'+x.slotStatus:'')+(draftTag(x,1)?'　'+draftTag(x,1):'')+'</span>'+x.title+(x.note?'<em class="pnd">'+x.note+'</em>':'')+(x.fmt?'<em class="pnd">'+x.fmt+'</em>':'')+'</div>'}).join(''):'<div class="dsess"><span class="mono">Session</span>登壇セッション調整中</div>';
    box.innerHTML='<div class="dlg-ph ph'+(s.photo?' real':'')+'">'+photoHTML(s)+'</div><div class="dlg-tx">'+
      '<span class="st-l '+(pend?'wait':'ok')+'">'+stLabel(s)+'</span>'+
      '<span class="org">'+s.org+'</span><h3 class="nm jp">'+s.name+(s.alias?'<small>'+s.alias+'</small>':'')+'</h3>'+
      (s.en?'<span class="en mono">'+s.en+'</span>':'')+'<p class="rl">'+(s.role||'')+'</p>'+
      (s.bio.length?'<p class="mono lbl">Profile　経歴・実績</p><ul>'+s.bio.map(function(b){return '<li>'+b+'</li>'}).join('')+'</ul>':'')+
      sesHTML+'</div>';
    if(dlg.showModal)dlg.showModal(); else dlg.setAttribute('open','');
  }
  $$('#spGrid .card[data-sp]').forEach(function(c){
    c.addEventListener('click',function(e){ if(e.target.closest('a'))return; open(c.getAttribute('data-sp')); });
    c.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){e.preventDefault();open(c.getAttribute('data-sp'))} });
  });
  $$('[data-open]').forEach(function(b){ b.addEventListener('click',function(){open(b.getAttribute('data-open'))});
    b.addEventListener('keydown',function(e){ if(b.tagName!=='BUTTON'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open(b.getAttribute('data-open'))} }); });
  window.__spOpen=open;
  $('.dlg-x',dlg).addEventListener('click',function(){dlg.close()});
  dlg.addEventListener('click',function(e){ if(e.target===dlg)dlg.close(); });
})();

/* ---------- header / nav ---------- */
(function(){
  var hd=$('#hd'), root=document.documentElement;
  function on(){var s=window.scrollY>40; hd.classList.toggle('solid',s&&!$('#drawer').classList.contains('open')); root.style.setProperty('--hdbg',s?'#fff':'#1E35F2')}
  window.addEventListener('scroll',on,{passive:true}); on();
  var m=$('#menu'), d=$('#drawer');
  function close(){d.classList.remove('open');m.setAttribute('aria-expanded','false');on()}
  m.addEventListener('click',function(){var o=!d.classList.contains('open');d.classList.toggle('open',o);m.setAttribute('aria-expanded',String(o));hd.classList.toggle('solid',!o&&window.scrollY>40)});
  $$('#drawer a').forEach(function(a){a.addEventListener('click',close)});
  var links=$$('.nav a'), secs=links.map(function(a){return $(a.getAttribute('href'))});
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(l){l.classList.toggle('on',l.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-45% 0px -50% 0px'});
    secs.forEach(function(s){s&&io.observe(s)});
  }
})();

/* ---------- form (sample only) ---------- */
$('#form').addEventListener('submit',function(e){
  e.preventDefault();
  var ok=true; $$('#form [required]').forEach(function(i){var v=i.type==='checkbox'?i.checked:i.value.trim(); if(!v){ok=false;i.style.borderColor='#d11'}else{i.style.borderColor=''}});
  var d=$('#done'); d.classList.add('show'); d.textContent=ok?('サンプルサイトのため、送信は行われていません。実運用では、ここで申込完了ページへ遷移します。'+($('#f-pt')&&$('#f-pt').checked?'（交流会の抽選への参加希望が、あわせて受け付けられます。）':'')):'必須項目をご入力ください。';
});

})();
