(function(){
var base=window.SITE_BASE||'',D=document,$=function(s,r){return(r||D).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s))};
/* theme */
var root=D.documentElement;
$('#theme').addEventListener('click',function(){
  var cur=root.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
  var n=cur==='dark'?'light':'dark';root.setAttribute('data-theme',n);try{localStorage.setItem('seros-doc-theme',n)}catch(e){}
});
/* modules menu */
var dd=$('.dd');
if(dd){var bt=$('button',dd);
  bt.addEventListener('click',function(e){e.stopPropagation();var o=dd.classList.toggle('open');bt.setAttribute('aria-expanded',o)});
  D.addEventListener('click',function(e){if(!dd.contains(e.target)){dd.classList.remove('open');bt.setAttribute('aria-expanded',false)}});}
/* progress */
var pg=$('#progress');
function prog(){var h=D.documentElement;var m=h.scrollHeight-h.clientHeight;pg.style.width=(m>0?h.scrollTop/m*100:0)+'%'}
addEventListener('scroll',prog,{passive:true});prog();
/* purpose lead */
$$('.content p').some(function(p){if(/^Purpose\./.test(p.textContent)){p.classList.add('purpose');return true}return false});
/* facts card from first Item|Detail table */
var t0=$('.content table');
if(t0){var th0=$$('th',t0).map(function(x){return x.textContent.trim()});
  if(th0.length===2&&th0[0]==='Item'&&th0[1]==='Detail'){
    var dl=D.createElement('div');dl.className='facts';
    $$('tbody tr',t0).forEach(function(tr){var c=tr.children;var d=D.createElement('div');
      if(c[1].textContent.length>70)d.className='wide';
      d.innerHTML='<small></small><div class="v"></div>';d.firstChild.textContent=c[0].textContent;d.lastChild.innerHTML=c[1].innerHTML;dl.appendChild(d)});
    t0.parentNode.replaceChild(dl,t0);}}
/* tables: scroll wrapper + filter for long ones */
$$('.content table').forEach(function(t){
  var w=D.createElement('div');w.className='tw';t.parentNode.insertBefore(w,t);w.appendChild(t);
  var rows=$$('tbody tr',t);
  if(rows.length>12){var l=D.createElement('label');l.className='tf';var i=D.createElement('input');i.type='search';i.placeholder='Filter '+rows.length+' rows…';i.setAttribute('aria-label','Filter table rows');l.appendChild(i);w.parentNode.insertBefore(l,w);
    i.addEventListener('input',function(){var q=i.value.toLowerCase();rows.forEach(function(r){r.classList.toggle('hide',!!q&&r.textContent.toLowerCase().indexOf(q)<0)})});}
});
/* right rail with scrollspy */
var heads=$$('.content h2, .content h3'),rail=$('#rail');
if(rail&&heads.length>1){
  var out='<b>On this page</b>',links=[];
  heads.forEach(function(h,i){if(!h.id)h.id='s'+i;out+='<a href="#'+h.id+'" class="'+(h.tagName==='H3'?'sub':'')+'">'+h.textContent.replace(/</g,'&lt;')+'</a>'});
  rail.innerHTML=out;links=$$('a',rail);
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-70px 0px -70% 0px'});
    heads.forEach(function(h){io.observe(h)});}
}
if(rail&&!rail.innerHTML){rail.style.display='none';var gd=$('.grid');if(gd)gd.classList.add('norail')}
/* sidebar: scroll current into view, filter */
var cur=$('#tree .sub a.cur');if(cur)cur.scrollIntoView({block:'center'});
var sf=$('#sidefilter');
if(sf)sf.addEventListener('input',function(){var q=sf.value.toLowerCase();
  $$('#tree .mod li').forEach(function(li){li.classList.toggle('hide',!!q&&li.textContent.toLowerCase().indexOf(q)<0)});
  $$('#tree .sg').forEach(function(d){var any=$$('li:not(.hide)',d).length>0;d.classList.toggle('hide',!any);if(q&&any)d.open=true});});
var hf=$('#hubfilter');
if(hf)hf.addEventListener('input',function(){var q=hf.value.toLowerCase();
  $$('.cards li').forEach(function(li){li.classList.toggle('hide',!!q&&(li.getAttribute('data-t')||'').indexOf(q)<0)});});
/* lightbox */
var lb=$('#lightbox');
$$('.content img').forEach(function(im){im.addEventListener('click',function(){$('img',lb).src=im.src;lb.hidden=false})});
lb.addEventListener('click',function(){lb.hidden=true});
/* finder */
var fd=$('#finder'),q=$('#q'),res=$('#results'),idx=null,loading=false,sel=-1,shown=[];
function load(cb){if(idx)return cb();if(loading)return;loading=true;var s=D.createElement('script');s.src=base+'assets/search-index.js';s.onload=function(){idx=window.SEARCH_INDEX||[];cb()};D.head.appendChild(s)}
function recents(){try{return JSON.parse(localStorage.getItem('seros-doc-recent')||'[]')}catch(e){return[]}}
function remember(){var me=location.pathname.replace(/.*\/(chapters|modules|pages|reference)\//,'$1/');
  if(!/^(pages|chapters|reference)\//.test(me))return;
  var t=($('h1')||{}).textContent;if(!t)return;var r=recents().filter(function(x){return x[1]!==me});r.unshift([t,me]);try{localStorage.setItem('seros-doc-recent',JSON.stringify(r.slice(0,8)))}catch(e){}}
remember();
var rl=$('#recentlist');
if(rl){var rr0=recents();if(rr0.length){$('#recent').hidden=false;rl.innerHTML=rr0.map(function(x){return'<a href="'+base+x[1]+'">'+x[0].replace(/</g,'&lt;')+'</a>'}).join('')}}
function esc(s){return s.replace(/</g,'&lt;')}
function hl(text,ws){
  var out=esc(text);
  ws.forEach(function(w){if(w.length>1)out=out.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>')});
  return out}
function snippet(text,ws){
  var low=text.toLowerCase(),at=-1;
  for(var i=0;i<ws.length;i++){var k=low.indexOf(ws[i]);if(k>=0&&(at<0||k<at))at=k}
  if(at<0)at=0;var s=Math.max(0,at-50),e=Math.min(text.length,at+120);
  return (s>0?'…':'')+text.slice(s,e)+(e<text.length?'…':'')}
function paint(){
  shown=[];var t=q.value.trim().toLowerCase();var html='';
  if(t.length<2){var rr=recents();if(rr.length){html+='<div class="g">Recently viewed</div>';rr.forEach(function(x){shown.push(x);html+='<a href="'+base+x[1]+'">'+esc(x[0])+'<small>Recent</small></a>'})}
    else html+='<div class="g">Type to search the whole document · try “mail”, “scheduler”, “validation”, “offer letter”</div>';}
  else{var ws=t.split(/\s+/),hits=[],perPage={};
    idx.forEach(function(r){
      var ti=r[0].toLowerCase(),hd=r[3].toLowerCase(),tx=r[4].toLowerCase(),sc=0;
      for(var i=0;i<ws.length;i++){
        var inT=ti.indexOf(ws[i])>=0,inH=hd.indexOf(ws[i])>=0,inX=tx.indexOf(ws[i])>=0;
        if(!inT&&!inH&&!inX){sc=-1;break}
        sc+=(inT?(ti.indexOf(ws[i])===0?8:5):0)+(inH?4:0)+(inX?1:0)}
      if(sc>0)hits.push([sc,r])});
    hits.sort(function(a,b){return b[0]-a[0]});
    var keep=[];hits.forEach(function(h){var u=h[1][0];perPage[u]=(perPage[u]||0)+1;if(perPage[u]<=2&&keep.length<16)keep.push(h)});
    if(!keep.length)html='<div class="g">No page matches “'+esc(t)+'”</div>';
    keep.forEach(function(h){var r=h[1];shown.push([r[0],r[2]]);
      html+='<a href="'+base+r[2]+'"><b>'+esc(r[0])+(r[3]?' <span class="sec">› '+esc(r[3])+'</span>':'')+'</b><small class="ctx">'+esc(r[1])+'</small><small>'+hl(snippet(r[4],ws),ws)+'</small></a>'});}
  res.innerHTML=html;sel=-1;move(shown.length?0:-1)}
function move(n){var as=$$('a',res);if(!as.length||n<0)return;sel=(n+as.length)%as.length;as.forEach(function(a,i){a.classList.toggle('on',i===sel)});as[sel].scrollIntoView({block:'nearest'})}
function openF(){fd.hidden=false;q.value='';load(paint);setTimeout(function(){q.focus()},10)}
function closeF(){fd.hidden=true}
$('#openfind').addEventListener('click',openF);$('#openfind2').addEventListener('click',openF);var hb=$('#herofind');if(hb)hb.addEventListener('click',openF);
fd.addEventListener('click',function(e){if(e.target===fd)closeF()});
q.addEventListener('input',function(){load(paint)});
q.addEventListener('keydown',function(e){
  if(e.key==='ArrowDown'){e.preventDefault();move(sel+1)}else if(e.key==='ArrowUp'){e.preventDefault();move(sel-1)}
  else if(e.key==='Enter'){var a=$$('a',res)[sel];if(a)location.href=a.href}});
D.addEventListener('keydown',function(e){
  var typing=/INPUT|TEXTAREA/.test(D.activeElement.tagName);
  if(e.key==='Escape'){closeF();lb.hidden=true}
  if((e.key==='k'&&(e.metaKey||e.ctrlKey))||(e.key==='/'&&!typing)){e.preventDefault();openF()}
  if(!typing&&fd.hidden&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
    var a=null;if(e.key==='ArrowRight')a=$('.pn .next');if(e.key==='ArrowLeft')a=$('.pn .prev');if(a)location.href=a.href}});
})();
