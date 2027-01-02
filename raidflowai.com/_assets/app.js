'use strict';
const $ = s => document.querySelector(s);
const shows = [
 ['Iron Bloom','Static Hearts',7,'Rock',0,'May 08','Steel Hall',48,'Distorted guitar, heavy drums and a quiet acoustic encore.'],
 ['Maya Reed','Golden Hour',4,'Folk',2,'May 12','Juniper Theatre',42,'Fingerpicked guitar and close harmonies in a small seated room.'],
 ['Solstice','Open Air',2,'Festival',1,'May 15','Lakeside Green',95,'Two stages of indie pop and house from afternoon to sunset.'],
 ['The Rivals','Long Way Home',5,'Rock',1,'May 19','The Foundry',54,'A five-piece roots band built around slide guitar and a stomping rhythm section.'],
 ['Echo Vale','Afterglow Tour',9,'Alternative',0,'May 21','Harbor Arena',65,'A widescreen set of soaring vocals and analog synths with a new live string arrangement.'],
 ['Nova Rae','On Repeat',11,'Pop',2,'Jun 04','Sunset Room',39,'Bedroom pop meets a live rhythm section in an intimate club.'],
 ['Phase One','Into the Light',14,'Electronic',0,'Jun 11','Dock 12',59,'Modular synths and a synchronized light show in a waterfront warehouse.'],
 ['Violet Sky','Summer Nights',10,'Festival',2,'Jun 18','Valley Park',118,'Three open-air stages spanning dream pop, electronic music and soul.'],
 ['Low Tide','Night Swim',1,'Electronic',1,'Jun 26','The Foundry',52,'Deep house with live percussion and a long closing set.'],
 ['Eli North','Solo Piano',6,'Jazz',0,'Jul 03','Oak Room',35,'Original piano sketches and jazz standards in a listening room.'],
 ['B-Side','Vinyl Sessions',16,'Electronic',2,'Jul 09','Sunset Room',25,'A vinyl-only dance night moving from funk to disco.'],
 ['Daybreak','Park Sessions',0,'Festival',1,'Jul 17','Lakeside Green',85,'Local guitar bands share the bill with soul and R&B singers.']
];
const cities = ['Brooklyn, NY','Chicago, IL','Los Angeles, CA'];
const params = new URLSearchParams(location.search);
const pic = n => './_assets/live'+shows[n][2]+'.svg';
const date = n => shows[n][5].replace(' 0',' ')+', 2027';
const city = n => cities[shows[n][4]];
const ids = shows.map((_,n)=>n);
const match = (n,q) => [...shows[n],city(n)].join(' ').toLowerCase().includes(q.trim().toLowerCase());
let saved = new Set(), current;
try {saved = new Set(JSON.parse(localStorage.getItem('raid-saves') || '[]'))} catch {}
function mark(){
 $('#save').textContent = saved.has(current)?'Remove from saved':'Save event';
 $('.saved').classList.toggle('filled',saved.size>0);
}
function openShow(n){
 current=n;
 const [artist,tour,,genre,,,venue,price,note]=shows[n];
 $('#name').textContent=artist+' — '+tour;
 $('#photo').src=pic(n);
 $('#kind').textContent=genre+' · From $'+price;
 $('#info').textContent=date(n)+' · Doors 7 PM · '+venue+' · '+city(n);
 $('#note').textContent=note;
 $('#budget').href='./index.html?price='+price+'#cost';
 mark();
 $('dialog').showModal();
}
mark();
$('.close').onclick=()=>$('dialog').close();
$('dialog').onclick=e=>{if(e.target===$('dialog')) $('dialog').close()};
$('#save').onclick=()=>{
 if(saved.has(current)) saved.delete(current); else saved.add(current);
 try {localStorage.setItem('raid-saves',JSON.stringify([...saved]))} catch {}
 mark();
 if($('#results')) filter();
};
function cards(target,list){
 $(target).innerHTML=list.map(n=>`<button type="button" class="card" data-id="${n}"><img src="${pic(n)}" alt=""><span><strong>${shows[n][0]} — ${shows[n][1]}</strong><time>${date(n)}</time><em>${city(n)}</em></span></button>`).join('');
}
document.addEventListener('click',e=>{
 const item=e.target.closest('[data-id]');
 if(item) openShow(+item.dataset.id);
 if(!e.target.closest('form')||item) $('#matches').hidden=true;
 if(!e.target.closest('.menu')) menu(false);
});
function menu(on){
 $('#nav').classList.toggle('open',on);
 $('.menu').setAttribute('aria-expanded',on);
}
$('.menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){menu(false);$('#matches').hidden=true}
});
$('form button').onclick=e=>{
 if(getComputedStyle($('header input')).visibility==='hidden'||(innerWidth<=680&&!$('header input').value)){
  e.preventDefault();
  $('form').classList.add('searching');
  $('header input').focus();
 }
};
$('form').addEventListener('focusout',e=>{
 if(!$('form').contains(e.relatedTarget)) {
  $('form').classList.remove('searching');
  $('#matches').hidden=true;
 }
});
$('header input').oninput=e=>{
 const q=e.target.value.trim(),box=$('#matches');
 box.hidden=!q;
 cards('#matches',ids.filter(n=>match(n,q)).slice(0,4));
 if(!box.children.length) box.textContent='No matches. Try another artist or city.';
};
function filter(){
 const list=ids.filter(n=>match(n,$('#query').value)
 &&(!$('#location').value||city(n)===$('#location').value)
 &&(!$('#genre').value||shows[n][3]===$('#genre').value)
 &&($('#only').getAttribute('aria-pressed')==='false'||saved.has(n)));
 $('#count').textContent=list.length?list.length+' event'+(list.length===1?'':'s'):'No events here yet. Reset filters to see all shows.';
 cards('#results',list);
}
if($('#results')){
 cities.forEach(c=>$('#location').add(new Option(c,c)));
 new Set(shows.map(s=>s[3])).forEach(g=>$('#genre').add(new Option(g,g)));
 $('#query').value=params.get('q')||'';
 $('#genre').value=params.get('genre')||'';
 $('#only').setAttribute('aria-pressed',params.has('saved'));
 $('#only').onclick=e=>{e.target.setAttribute('aria-pressed',e.target.getAttribute('aria-pressed')!=='true');filter()};
 $('.filters').oninput=filter;
 $('#reset').onclick=()=>{
  $('#query').value=$('#genre').value=$('#location').value='';
  $('#only').setAttribute('aria-pressed','false');
  filter();
 };
 filter();
}
if($('.hero')){
 cards('#featured',[0,1,2,3,5,6,4,7]);
 cards('#hot',[8,9,10,11,6,2,4,0,5]);
 const slides=[4,0,2,3,7,8];
 let index=0,timer;
 const dots=$('#dots');
 dots.innerHTML=slides.map((n,k)=>`<button aria-label="Show ${shows[n][0]}" data-k="${k}"></button>`).join('');
 function show(k){
  index=(k+slides.length)%slides.length;
  const n=slides[index];
  $('.stage').src=pic(n);
  $('h1').textContent=shows[n][0];
  $('#tour').textContent=shows[n][1];
  $('#date').textContent=date(n);
  $('#city').textContent=city(n);
  [...dots.children].forEach((el,j)=>el.setAttribute('aria-pressed',j===index));
 }
 function play(on){
  clearInterval(timer);
  timer=on?setInterval(()=>{if(!document.hidden&&!$('dialog').open&&!$('.hero').matches(':focus-within')) show(index+1)},10000):null;
  $('#pause').textContent=on?'Ⅱ':'▶';
  $('#pause').setAttribute('aria-label',(on?'Pause':'Play')+' slideshow');
 }
 function select(k){play(false);show(k)}
 $('.prev').onclick=()=>select(index-1);
 $('.next').onclick=()=>select(index+1);
 dots.onclick=e=>{if(e.target.dataset.k)select(+e.target.dataset.k)};
 $('#pause').onclick=e=>{play(!timer);e.currentTarget.blur()};
 $('#detail').onclick=()=>openShow(slides[index]);
 show(0);
 play(!matchMedia('(prefers-reduced-motion: reduce)').matches);
 const tips=[
 ['By the waterfront','Start with a slice in Greenpoint before heading down to the water. Check weekend subway changes early and pick a meeting point away from the busiest exit.',9],
 ['Along the lake','Bring a layer for the lake breeze at sunset. Leave time to walk from the train and agree on a landmark outside the festival gates for the trip home.',2],
 ['A night on Sunset','Keep dinner and the show in the same neighborhood. For a late finish, choose a well-lit pickup spot a block from the venue and share the ride home.',7]
 ];
 $('.tabs').innerHTML=cities.map((c,k)=>`<button role="tab" id="tab${k}" aria-controls="panel">${c.split(',')[0]}</button>`).join('');
 const tabs=[...$('.tabs').children];
 function guide(k){
  tabs.forEach((t,j)=>{t.setAttribute('aria-selected',j===k);t.tabIndex=j===k?0:-1});
  const [title,copy,n]=tips[k];
  $('#panel').setAttribute('aria-labelledby','tab'+k);
  $('#panel').innerHTML=`<img alt="" src="${pic(n)}"><article><svg viewBox="0 0 230 42" aria-hidden="true">${Array.from({length:46},(_,j)=>{const h=3+36*Math.abs(Math.sin(j*(k+1.3))*Math.cos(j*.17+k));return '<rect x="'+j*5+'" y="'+(21-h/2)+'" width="3" height="'+h+'"/>'}).join('')}</svg><h3>${title}</h3><p>${copy}</p><a href="./explore.html?q=${encodeURIComponent(cities[k])}">Browse local shows →</a></article>`;
 }
 tabs.forEach((t,k)=>{
  t.onclick=()=>guide(k);
  t.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){const j=(k+(e.key==='ArrowRight'?1:2))%3;guide(j);tabs[j].focus()}};
 });
 guide(0);
 function total(){
  const [q,p,f,r]=Array.from(document.querySelectorAll('.fields input'),el=>Math.min(+el.max,Math.max(+el.min,Math.round(+el.value))));
  const sum=q*(p+f)+r;
  $('output').textContent='$'+sum;
  $('#each').textContent='$'+(sum/q).toFixed(2)+' per person';
 }
 const price=Number(params.get('price'));
 if(price>0&&price<=9999)$('#price').value=Math.round(price);
 $('.fields').oninput=total;
 $('.fields').onchange=e=>{let el=e.target;el.value=Math.min(+el.max,Math.max(+el.min,Math.round(+el.value)));total()};
 total();
}
