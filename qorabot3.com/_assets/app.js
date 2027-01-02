'use strict';
// Each route runs from emitter to receiver. Cell numbers are row × 10 + column.
const levels = [
  ['First Light',[40,42,12,16,36,38,18],[36,38],[4,21,24,47,34,55,59]],
  ['Corner Pocket',[10,14,44,48,18,16,36],[14,48,16],[2,22,25,39,51,57]],
  ['Long Reach',[50,57,27,22,2,9],[57,27,22],[11,14,18,34,41,46]],
  ['Switchback',[20,23,53,58,18,15,35,37],[23,58,15,35],[1,11,26,32,44,49],[7,41]],
  ['Double Take',[0,6,46,42,22,28,58],[6,42,22,28],[11,14,31,37,49,54],[18,51]],
  ['Moon Gate',[30,32,2,8,48,44,14,16,56],[32,2,48,14,16],[25,29,41,57,53],[10,39]],
  ['Sidewinder',[10,18,48,41,21,26,56,59],[18,48,41,26,56],[3,7,29,34,52],[0,30,54]],
  ['Narrow Pass',[50,52,2,7,37,34,14,19],[52,2,7,37,34,14],[1,11,26,39,45,58],[9,30,56]],
  ['Solar Circuit',[20,28,58,51,31,36,6,3,43,49],[28,58,51,31,36,6,3,43],[0,11,15,39,59],[8,17,50]]
];
function puzzle(index) {
  const [name,path,flips,blocks,extras=[]]=levels[index];
  const solution=new Map();
  path.slice(1,-1).forEach((cell,i)=>solution.set(cell,(cell-path[i])*(path[i+2]-cell)>0));
  const angles=new Map(solution);
  flips.forEach(cell=>angles.set(cell,!angles.get(cell)));
  extras.forEach((cell,i)=>angles.set(cell,!!(i%2)));
  return {name,start:path[0],target:path.at(-1),blocks,angles,solution};
}
function trace({start,target,blocks,angles}) {
  let cell=start, step=1;
  const route=[start],seen=new Set();
  while(!seen.has(cell+':'+step)){
    seen.add(cell+':'+step);
    const next=cell+step;
    if(next<0||next>=60||Math.abs(next%10-cell%10)>1)break;
    cell=next;
    route.push(cell);
    if(cell===target||blocks.includes(cell)||cell===start)break;
    if(angles.has(cell))step=(angles.get(cell)?1:-1)*10/step;
  }
  return route;
}
const $=id=>document.getElementById(id);
let records=Array(9).fill(null);
try{
  const saved=JSON.parse(localStorage.getItem('qorabot.best'));
  if(Array.isArray(saved))records=records.map((_,i)=>Number.isInteger(saved[i])&&saved[i]>0?saved[i]:null);
}catch{}
function score(){ $('total').textContent=records.filter(Boolean).length+' / 9'; }
score();
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
$('nav').onclick=()=>{$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false');};
if($('studio')) init();

function init(){
  const ctx=document.querySelector('canvas').getContext('2d');
  ctx.scale(1.6,1.6);
  let index,game,history,won;
  const pad=n=>String(n).padStart(2,'0');
  function load(n){
    index=(n+9)%9;
    game=puzzle(index);
    history=[];
    $('name').textContent=game.name;
    $('number').textContent='Level '+pad(index+1)+' / 09';
    document.querySelectorAll('.choices button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pick===index-index%3));
    $('mirrors').replaceChildren();
    for(const cell of [...game.angles.keys()].sort((a,b)=>a-b)){
      const b=document.createElement('button');
      b.style.left=cell%10*10+'%';
      b.style.top=Math.floor(cell/10)*100/6+'%';
      b.dataset.cell=cell;
      b.onclick=()=>{if(!won){history.push(cell);flip(cell);}};
      $('mirrors').append(b);
    }
    update();
  }
  function flip(cell){game.angles.set(cell,!game.angles.get(cell));update();}
  function update(){
    const route=trace(game);
    won=route.at(-1)===game.target;
    if(won){
      records[index]=Math.min(records[index]||Infinity,history.length);
      try{localStorage.setItem('qorabot.best',JSON.stringify(records));}catch{}
      score();
    }
    $('moves').textContent=history.length;
    $('best').textContent=records[index]||'—';
    $('feedback').textContent=won?'Target lit! Solved in '+history.length+' moves.':'Click a mirror to rotate it';
    $('hint').disabled=won;
    $('undo').disabled=!history.length;
    $('next').firstChild.nodeValue=index===8?'First level ':'Next level ';
    $('track').innerHTML=records.map((v,i)=>'<i class="'+(i===index?'current':v?'done':'')+'"></i>').join('');
    for(const b of $('mirrors').children){
      const cell=+b.dataset.cell;
      b.classList.remove('lit');
      b.setAttribute('aria-label','Rotate mirror, row '+(Math.floor(cell/10)+1)+', column '+(cell%10+1)+', slopes '+(game.angles.get(cell)?'down':'up')+' to the right');
      b.disabled=won;
    }
    draw(ctx,game,route,won);
  }
  $('hint').onclick=()=>{
    const cell=[...game.solution.keys()].find(c=>game.solution.get(c)!==game.angles.get(c));
    if(cell!==undefined){
      document.querySelector('[data-cell="'+cell+'"]').classList.add('lit');
      $('feedback').textContent='Turn the highlighted mirror';
    }
  };
  $('undo').onclick=()=>{if(history.length)flip(history.pop());};
  $('reset').onclick=()=>load(index);
  $('prev').onclick=()=>load(index-1);
  $('forward').onclick=$('next').onclick=()=>load(index+1);
  document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
    load(+b.dataset.pick);
    if(b.classList.contains('card'))$('studio').scrollIntoView();
  });
  const studio=$('studio');
  function expand(on){
    studio.classList.toggle('full',on);
    $('expand').setAttribute('aria-pressed',on);
    for(const node of document.querySelectorAll('header,footer,.skip,main > :not(.studio)'))node.inert=on;
  }
  $('expand').onclick=()=>expand(!studio.classList.contains('full'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false);});
  load(0);
}

function draw(c,game,route,won){
  const x=i=>i%10*100+50,y=i=>Math.floor(i/10)*100+50;
  function box(a,b,w,h,r,color){
    c.fillStyle=color;c.beginPath();c.roundRect(a,b,w,h,r);c.fill();
  }
  function dot(a,b,r,color){
    c.beginPath();c.arc(a,b,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  function gradient(top,bottom,...colors){
    const g=c.createLinearGradient(0,top,0,bottom);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
  }
  function glow(a,b,r,color){
    const g=c.createRadialGradient(a,b,0,a,b,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');dot(a,b,r,g);
  }
  function place(cell,fn){c.save();c.translate(x(cell),y(cell));fn();c.restore();}
  box(0,0,1000,600,0,gradient(0,600,'#113634','#0a2628'));
  for(let i=0;i<60;i++){
    box(x(i)-50,y(i)-50,100,1,0,'#31504c');
    box(x(i)-50,y(i)-50,1,100,0,'#31504c');
    dot(x(i)-50,y(i)-50,2.4,'#56736c');
    dot(x(i),y(i),1.6,'#44605b');
  }
  for(const cell of game.blocks)place(cell,()=>{
    box(-34,-30,68,68,11,'#061b1e');
    box(-34,-35,68,66,10,gradient(-35,31,'#58736f','#344e50'));
    box(-31,-31,62,60,8,gradient(-31,29,'#3c5958','#294347'));
    for(const a of [-22,22])for(const b of [-22,22])dot(a,b,2.6,'#1b3638');
  });
  c.save();
  c.lineCap='round';c.lineJoin='round';
  c.beginPath();route.forEach(i=>c.lineTo(x(i),y(i)));
  c.shadowColor='#37ff91';
  for(const [width,color,blur] of [[22,'#17ff7722',35],[9,'#20ff83',22],[4,'#d7ffec',8]]){
    c.lineWidth=width;c.strokeStyle=color;c.shadowBlur=blur;c.stroke();
  }
  c.restore();
  for(const cell of route.slice(1,-1))glow(x(cell),y(cell),44,'#4aff9780');
  place(game.start,()=>{
    glow(6,0,70,'#23ff7999');
    box(0,-17,36,34,7,'#8effc7');
    box(-34,-32,58,67,12,'#062b24');
    box(-34,-34,58,64,11,gradient(-34,30,'#85ffc4','#24bc7c','#0a8758'));
    box(-28,-28,46,52,7,'#064833');
    c.fillStyle='#73ff9e';c.beginPath();c.moveTo(-13,-16);c.lineTo(8,-2);c.lineTo(-13,12);c.fill();
    glow(36,0,26,'#b3ffb2');
  });
  for(const [cell,angle] of game.angles)place(cell,()=>{
    c.rotate(angle?Math.PI/4:-Math.PI/4);
    box(-45,-8,90,23,7,'#051719');
    box(-44,-11,88,21,6,gradient(-11,10,'#f3ffff','#8ed8eb','#477884','#95d2e0'));
    box(-37,-6,74,7,3,'#eaffff');
    for(const a of [-44,36])box(a,-12,9,24,4,gradient(-12,12,'#defaff','#779cab','#3e6672'));
  });
  const last=route.at(-1);
  if(!won){
    glow(x(last),y(last),34,'#25ff9c99');dot(x(last),y(last),6,'#ecfff7');
  }
  place(game.target,()=>{
    const gold=won?'#70ff9d':'#ffbe31';
    glow(0,0,80,gold+'88');
    c.shadowColor=gold;c.shadowBlur=18;
    dot(0,0,35,gold);c.shadowBlur=0;dot(0,0,29,'#302c1c');
    dot(0,0,22,gold);dot(0,0,16,'#523d18');dot(0,0,10,'#fff6b8');
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);box(-2,39,4,7,2,gold);}
  });
}
