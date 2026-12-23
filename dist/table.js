'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const icon=i=>'<svg aria-hidden="true" class="ico"><use href="#'+i+'"/></svg>';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const safeRead=(key,def)=>{try{return JSON.parse(localStorage.getItem('mudita:'+key))??def}catch{return def}};
function save(key,value){try{localStorage.setItem('mudita:'+key,JSON.stringify(value))}catch{}}
function theme(night){
 document.documentElement.classList.toggle('dark',night);
 $('#theme').setAttribute('aria-pressed',night);
 $('#theme').innerHTML=icon(night?'sun':'moon')+'<span>'+(night?'Day':'Night')+' view</span>';
 $('meta[name=theme-color]').content=night?'#0d2131':'#fbf7ee';
 save('night',night);
}
theme(safeRead('night',false));
$('#theme').onclick=()=>{
 const change=()=>theme(!document.documentElement.classList.contains('dark'));
 change();
};
for(let n=1;n<=42;n++){
 const i=document.createElement('i');
 i.style.cssText='top:'+(n*37%51)+'%;left:'+(12+n*33.3%75)+'%;animation-delay:-'+(n%13)/3+'s';
 $('#stars').append(i);
}
const money=n=>'₹'+n.toLocaleString('en-IN');
const normal=s=>s.toLowerCase().replace(/chilly/g,'chilli').replace(/chili/g,'chilli').replace(/\band\b/g,' ').replace(/[^a-z0-9]+/g,' ').trim();
const items=[],byName=new Map(),restored=safeRead('table2',{});
menu.forEach((c,ci)=>c.groups.forEach(([title,art,desc,rows],gi)=>rows.forEach(row=>{
 let [name,price,type,portion,photo,alias='']=row,id=items.length;
 const item={id,ci,gi,name,price,type,portion,art,title,key:normal([name,alias,c.tab].join(' ')),q:Math.max(0,Math.min(99,parseInt(restored[name])||0))};
 items.push(item); byName.set(name,item); row.id=id;
})));
let category=-1,vegetarian=false,query='',panelMode='',stop3D=null;
const nav=['Full menu',...menu.map(c=>c.tab)];
const label=t=>({v:'Veg',n:'Non-veg','?':'Check ingredients with staff'})[t];
function symbol(t){return '<i role="img" aria-label="'+label(t)+'" class="mark '+(t==='?'?'unk':t)+'">'+(t==='?'?'?':'')+'</i>'}
function steam(){return '<span class="steam" aria-hidden="true"><i></i><i></i><i></i></span>'}
function plate(a,attrs=''){
 if(a<0)return '';
 let tag=attrs?'button':'span';
 return '<'+tag+' class="plate" '+attrs+'><span class="food" aria-hidden="true" style="--x:'+(a%3)*50+'%;--y:'+Math.floor(a/3)*50+'%"></span>'+([0,1,2,4,5].includes(a)?steam():'')+'</'+tag+'>';
}
function step(i){
 let inc='<button aria-label="Add '+i.name+'" data-inc="'+i.id+'" '+(i.q===99?'disabled':'')+'>'+icon('more')+'</button>';
 return '<div class="step '+(i.q?'filled':'')+'" data-step="'+i.id+'">'+(i.q?'<button aria-label="Remove one '+i.name+'" data-dec="'+i.id+'">'+icon('less')+'</button><b>'+i.q+'</b>':'')+inc+'</div>';
}
function row(i,inBag=false){
 let tag=inBag?'div':'button';
 return '<div class="row"><'+tag+' class="item" '+(!inBag?'data-info="'+i.id+'"':'')+'>'+symbol(i.type)+'<span class="name">'+i.name+(i.portion?'<small>'+i.portion+'</small>':'')+'</span>'+(i.price===null?'<span class="price ask">Ask staff</span>':'<span class="price">'+money(i.price*(inBag?i.q:1))+'</span>')+'</'+tag+'>'+step(i)+'</div>';
}
const panel=$('#panel'),inner=$('#inner'),results=$('#results');
function matches(i){
 if(vegetarian&&i.type!=='v')return false;
 if(!query)return category===-1||category===i.ci;
 let text=normal(query);
 const meat=/\bnon ?veg(?:etarian)?\b/.test(text);
 if(meat&&i.type!=='n')return false;
 if(!meat&&/\bveg(?:etarian)?\b/.test(text)&&i.type!=='v')return false;
 text=text.replace(/\b(?:non ?)?veg(?:etarian)?\b/g,'').trim();
 if(!text)return true;
 const clean=word=>word.replace(/(noodle|momo|soup|drink|dumpling|shake|starter|dessert|side|finger|nugget|main)s$/,'$1');
 const words=i.key.split(' ').map(clean);
 return text.split(/\s+/).every(t=>words.some(w=>w.startsWith(clean(t))));
}
function render(animate=false){
 let count=0;
 all('#tabs button').forEach((btn,i)=>btn.setAttribute('aria-pressed',category===i-1));
 $('#veg').setAttribute('aria-checked',vegetarian);
 const html=menu.map((c,ci)=>{
  let groups=c.groups.map(([title,art,description,entries],gi)=>{
   let group=entries.map(r=>items[r.id]).filter(matches);
   if(!group.length)return '';
   count+=group.length;
   const animateMomo=art===0;
   let special=animateMomo?'<button data-model class="action">'+icon('cube')+'View in 3D</button>':art===1?'<button class="action" data-pair="'+group[0].id+'">'+icon('dish')+'See pairings</button>':'';
   let att=animateMomo?'data-model aria-label="Explore momos in 3D"':'';
   return '<article class="group"><div class="intro">'+plate(art,att)+'<div><h3>'+title+'</h3><p>'+description+'</p>'+special+'</div></div>'+group.map(i=>row(i)).join('')+'</article>';
  }).join('');
  if(!groups)return '';
  return '<section><h2><i class="flourish"></i><span>'+c.title[0]+' <em>'+c.title[1]+'</em></span><i class="flourish"></i></h2><div class="groups">'+groups+'</div></section>';
 }).join('');
 results.innerHTML=html||'<div class="empty"><h3>No matches</h3><p>Try another dish or clear the filters.</p><button class="textbtn" data-reset>Show the full menu</button></div>';
 $('#announcement').textContent=count+' menu items shown';
 if(animate){results.classList.remove('reveal');void results.offsetWidth;results.classList.add('reveal')}
}
$('#tabs').innerHTML=nav.map((n,i)=>'<button data-tab="'+(i-1)+'">'+(i===0?icon('book'):'')+n+'</button>').join('');
function focusBar(force=false){
 const bar=$('#menu'),y=bar.getBoundingClientRect().top;
 if(y<=0||force)window.scrollTo({top:bar.offsetTop,behavior:'instant'});
}
function choose(c){
 category=c;query='';$('#query').value='';$('#searchbox').hidden=true;$('#openSearch').setAttribute('aria-expanded','false');render(true);
 const tab=all('#tabs button')[category+1],list=$('#tabs');
 const tabbox=tab.getBoundingClientRect(),listbox=list.getBoundingClientRect();
 list.scrollBy({left:tabbox.left+tabbox.width/2-listbox.left-listbox.width/2,behavior:'instant'});
 focusBar(true);
}
$('#tabs').onclick=e=>{let b=e.target.closest('[data-tab]');if(b)choose(+b.dataset.tab)};
$('#veg').onclick=()=>{vegetarian=!vegetarian;render(true);focusBar()};
function search(on){
 $('#searchbox').hidden=!on;$('#openSearch').setAttribute('aria-expanded',on);
 if(on){category=-1;$('#tabs').scrollLeft=0;$('#query').focus({preventScroll:true})}
 else{query='';$('#query').value='';$('#openSearch').focus({preventScroll:true})}
 render();focusBar(on);
}
$('#openSearch').onclick=()=>search($('#searchbox').hidden);
$('#done').onclick=()=>search(false);
$('#query').oninput=e=>{query=e.target.value.trim();render();if($('#menu').getBoundingClientRect().top<=0)window.scrollTo(0,$('#menu').offsetTop)};
$('#query').onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();search(false)}else if(e.key==='Enter')e.target.blur()};
function bill(){
 const list=items.filter(i=>i.q>0);
 return {list,total:list.reduce((n,i)=>n+(i.price||0)*i.q,0),n:list.reduce((n,i)=>n+i.q,0),unknown:list.some(i=>i.price===null)};
}
function summary(){
 const {list,total,n,unknown}=bill();
 $('#bag .count').textContent=n;$('#summary').hidden=!n;
 $('#qty').textContent=n+' item'+(n===1?'':'s');
 $('#sub').textContent=unknown?(total?money(total)+' + extras':'Ask staff'):money(total);
 document.body.classList.toggle('hasItems',!!n);
 save('table2',Object.fromEntries(list.map(i=>[i.name,i.q])));
}
function setQty(i,n){
 i.q=Math.min(99,Math.max(n,0));
 all('[data-step="'+i.id+'"]').forEach(el=>el.outerHTML=step(i));
 $('#announcement').textContent=i.name+' quantity '+i.q;
 summary();
 if(panel.open&&panelMode==='table')showTable(false,true);
}
function openPanel(mode,html,retain=false){
 if(stop3D){stop3D();stop3D=null}
 const y=retain?panel.scrollTop:0;
 panelMode=mode;inner.innerHTML=html;
 if(!panel.open)panel.showModal();else if(!retain)panel.querySelector('.close').focus({preventScroll:true});
 panel.scrollTop=y;
}
panel.addEventListener('close',()=>{if(stop3D)stop3D();stop3D=null;panelMode='';inner.replaceChildren()});
panel.addEventListener('click',e=>{const r=panel.getBoundingClientRect();if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close()});
function showTable(ticket=false,retain=false){
 const {list,total,n,unknown}=bill();
 let html='<div class="label">Hotel Mudita</div><h2 id="dialogTitle">'+(ticket?'For the server':'My table')+'</h2>';
 if(!n){openPanel('table',html+plate(0)+'<p>Tap the plus beside a dish to add it to your table.</p><button class="primary" data-back>Browse menu</button>');return}
 html+='<p>'+(ticket?'Please confirm this selection with us.':'Show your choices to your server to order.')+'</p>';
 html+='<div id="tableList">'+list.map(i=>ticket?'<div class="ticket"><span><b>'+i.q+' ×</b> '+i.name+(i.portion?'<small>'+i.portion+'</small>':'')+'</span><b>'+(i.price===null?'Ask staff':money(i.q*i.price))+'</b></div>':row(i,true)).join('')+'</div>';
 html+='<div class="total"><span>'+(unknown?'Priced items only':'Subtotal')+'</span><b>'+money(total)+'</b></div>';
 if(unknown)html+='<p>Shakes are excluded. Please ask your server for prices.</p>';
 html+='<p class="hint">This list stays on this device. Nothing has been sent to the kitchen.</p>';
 html+=ticket?'<button class="primary" data-table>Edit my table</button>':'<button class="primary" data-ticket>'+icon('dish')+'Show server</button><button class="textbtn" data-clear>Clear my table</button>';
 openPanel(ticket?'ticket':'table',html,retain);
}
function pairings(i){
 const pairs=[
 ['Lemon Tea','Veg Clear Soup'],['Steamed Veg Momos','Lemon Honey Ginger Tea'],['Milk Tea','Veg Hakka Noodles'],['Fried Veg Momos','Veg Fried Rice'],['Butter Roti','Jeera Rice'],['Mushroom Chilli Gravy','Veg Fried Rice'],['Dal Tarka','Paneer Butter Masala'],['Black Coffee','Milk Tea'],['Onion Pakora','Aloo Paratha']];
 let p=pairs[i.ci?i.ci+1:i.gi];
 if(i.ci===4&&i.gi===1)p=['Veg Hakka Noodles','Veg Fried Rice'];
 if(i.ci===6&&i.gi===1)p=['Butter Roti','Aloo Jeera'];
 return p.map(n=>byName.get(n)).filter(x=>x&&x!==i);
}
function detail(i,justPairs=false){
 let more=pairings(i);
 let a=i.art<0?menu[i.ci].groups[0][1]:i.art;
 let html='<div class="label">'+(justPairs?'Suggested pairings':menu[i.ci].tab)+'</div>';
 if(justPairs)html+=plate(a)+'<h2 id="dialogTitle">With your thukpa</h2><p>Share a plate of momos or finish with lemon, honey and ginger tea. Each is priced separately.</p>';
 else {
  html+='<h2 id="dialogTitle">'+i.name+'</h2><div class="detail">'+symbol(i.type)+label(i.type)+(i.portion&&i.type!=='?'?' · '+i.portion:'')+'</div>';
  if(i.art===0&&i.name.startsWith('Steamed'))html+=plate(0)+'<button class="action" data-model>'+icon('cube')+'View in 3D</button>';
  else if(i.art===1)html+=plate(1);
  html+='<div class="total"><strong>'+(i.price===null?'Ask staff for price':money(i.price))+'</strong>'+step(i)+'</div>';
  html+='<p class="hint">Please check ingredients and allergens with your server.</p><h3>Goes well with</h3>';
 }
 html+=more.map(i=>row(i)).join('')+'<br><button class="primary" data-back>Back to the menu</button>';
 openPanel('detail',html);
}
function model(){
 openPanel('model','<div class="label">Hotel Mudita</div><h2 id="dialogTitle">Steamed momos</h2><div id="stage"><canvas aria-label="Illustrative 3D bamboo steamer. Drag to rotate or use the arrow keys." tabindex="0"></canvas>'+steam()+'</div><div class="turn">Drag to rotate <button id="turn">'+icon('turn')+'Turn</button></div><p class="hint">An illustration only. Ask your server about portion size and ingredients.</p>'+items.filter(i=>i.art===0&&i.name.startsWith('Steamed')&&(!vegetarian||i.type==='v')).map(i=>row(i)).join('')+'<br><button class="primary" data-back>Back to the menu</button>');
 try{stop3D=steamer($('#stage canvas'),$('#turn'),motion.matches)}
 catch(e){$('#stage').innerHTML=plate(0);$('#stage').style.height='auto';$('.turn').textContent='3D is unavailable on this device.'}
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;const d=el.dataset;
 if('inc' in d||'dec' in d){
  let i=items[Number(d.inc??d.dec)],a='inc' in d;
  setQty(i,i.q+(a?1:-1));
  if(e.detail===0){const root=panel.open?panel:results;let b=root.querySelector('[data-'+((a&&i.q<99)||!i.q?'inc':'dec')+'="'+i.id+'"]');(b||root.querySelector('button'))?.focus({preventScroll:true})}
 }else if('reset' in d){vegetarian=false;choose(-1)}
 else if('info' in d)detail(items[+d.info]);
 else if('pair' in d)detail(items[+d.pair],true);
 else if('model' in d)model();
 else if(el.classList.contains('table')||'table' in d)showTable();
 else if('ticket' in d)showTable(true);
 else if('back' in d)panel.close();
 else if('clear' in d)openPanel('clear','<h2 id="dialogTitle">Clear my table?</h2><p>Remove every item from your list?</p><button class="primary" data-confirm>Remove all items</button><button class="textbtn" data-table>Keep my list</button>');
 else if('confirm' in d){items.forEach(i=>i.q=0);summary();render();panel.close()}
});
render();summary();
requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add('ready')));

// A share always contains the public root, never table selections or a preview address.
$('#shareMenu').onclick=()=>{
 const url=$('meta[property="og:url"]').content;
 const native=typeof navigator.share==='function';
 openPanel('share','<div class="label">Hotel Mudita · Dirang</div><h2 id="dialogTitle">Share the menu</h2>'+
   '<img class="qr" alt="Scan to open the restaurant menu" width="228" height="228" src="Hotel-Mudita-QR.png">'+
   '<a class="url" href="'+url+'">'+url.slice(8,-1)+'</a>'+
   (native?'<button class="primary" id="nativeShare">'+icon('shareIcon')+'Share menu</button>':'')+
   '<div class="share-actions"><button id="copyLink" class="'+(native?'textbtn':'primary')+'">Copy link</button>'+
   '<a id="saveQr" download="Hotel-Mudita-QR.png">Save QR code</a></div><p class="copy-status" role="status"></p>');
 $('#saveQr').href=$('#inner .qr').src;
 const status=$('.copy-status');
 $('#copyLink').onclick=async()=>{
   try{await navigator.clipboard.writeText(url);status.textContent='Menu link copied.'}
   catch{
     const a=$('#inner .url'); if(!a)return;
     a.textContent=url;
     const range=document.createRange();range.selectNodeContents(a);
     const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
     status.textContent='Copy the selected address above.';
   }
 };
 if(native)$('#nativeShare').onclick=async()=>{
   try{await navigator.share({title:'Hotel Mudita · Dirang | Restaurant menu',url})}
   catch(e){if(e.name!=='AbortError')status.textContent='Use Copy link to share the menu.'}
 };
};
