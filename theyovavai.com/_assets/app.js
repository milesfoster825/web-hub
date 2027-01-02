(() => {
const $ = s => document.querySelector(s);
const board = $('#board');
if (!board) return;
const ctx = board.getContext('2d');
const modeButtons = [...document.querySelectorAll('[data-mode]')];
const cards = [...document.querySelectorAll('[data-world]')];
const overlay = $('#overlay'), frame = $('#game'), help = $('dialog');
const rabbit = new Image();
rabbit.src = './_assets/brand-mark.svg';
const themes = [
 ['#65c5ff','#b9efff','#fffefa','#ddf5ff','#94dbef','#66c8d2','#43b2aa','#268e88','#c1f75d','#70cc3e','#359539'],
 ['#ff9b84','#ffe7ac','#fff4d8','#ffcead','#fca28d','#e57d82','#bb6281','#844e74','#ffeb74','#fcad42','#cb6442'],
 ['#292864','#897ce1','#dedaff','#afa7ee','#736cc7','#525bab','#364785','#233166','#91f2d4','#3bc7ad','#287788']
];
const routes = [[112,90,68,88,62],[102,70,94,66,85],[110,80,54,86,57]];
const centers = [23,100,174,248,329];
let level=0, mode=0, platforms, coins, x, y, vy, grounded, facing, paused, won, sound=true, audio;
const keys = new Set();
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rect=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h)};
function terrain(n,m){
 return routes[n].map((top,i)=>{
  const width = i===0 || i===4 ? 74 : [48,38,28][m];
  return {left:centers[i]-width/2,right:centers[i]+width/2,top};
 });
}
function cloud(c,p,x,y,k){
 const layers=[[0,10,48,5],[4,7,39,7],[10,4,26,6],[15,1,16,6],[19,0,9,3],[34,6,6,3]];
 for(const offset of [2,0]) for(const [a,b,w,h] of layers)
  rect(c,p[offset?3:2],x+a*k,y+(b+offset)*k,w*k,h*k);
}
function sparkle(c,x,y,color='#fff'){
 rect(c,color,x-2,y,5,1);rect(c,color,x,y-2,1,5);
}
function landscape(c,n,tiles,extra=0){
 const p=themes[n], r=(...args)=>rect(c,...args);
 let seed=318;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const sky=c.createLinearGradient(0,0,0,115);
 sky.addColorStop(0,p[0]);sky.addColorStop(1,p[1]);r(sky,0,-extra,352,144+extra);
 if(extra){
  cloud(c,p,24,-15,1);cloud(c,p,203,-12,1);
  sparkle(c,129,-6);sparkle(c,286,-14);
  r(p[7],0,144,352,20);
 }
 if(n!==0){
  for(let i=-13;i<=13;i++){
   let w=Math.round(Math.sqrt(175-i*i));r('#fff6bf',209-w,34+i,2*w,1);
  }
  if(n===2)for(let i=0;i<80;i++)r('#fff',rand()*352,rand()*84,1,1);
 }
 for(const a of [[-19,32,2],[65,22,1],[119,46,1],[184,18,1],[221,35,2],[305,23,1],[-5,76,1],[160,67,1]])cloud(c,p,...a);
 for(const a of [[54,22],[140,30],[201,49],[290,31],[75,68],[115,38]])sparkle(c,...a);
 // Stepped ridges with a pale sunlit shoulder.
 for(let j=0;j<3;j++){
  for(let i=0;i<352;i+=2){
   const t=i+31*j+n*18;
   let h=2*Math.floor((84+16*j+13*Math.sin(t*.042)+7*Math.cos(t*.081)+3*Math.sin(t*.14))/2);
   r(p[j+4],i,h,2,144-h);
   if(!j)r(p[3],i,h,2,2);
   if(j===1 && i%4===0){
    const size=4+Math.floor(rand()*10);
    for(let b=0;b<size;b+=2)r(p[5],i-Math.floor(b/4),h-size+b,1+2*Math.floor(b/4),6);
   }
  }
 }
 for(let i=0;i<358;i+=6){
  const h=132+5*Math.sin(i/15)-rand()*9;
  for(let j=0;j<4;j++)r(p[7],i-2*j,h+j*2,7+4*j,26);
 }
 function flower(a,b,color){
  r('#297346',a,b-5,1,6);r('#64b635',a-2,b-3,2,2);
  r(color,a-2,b-7,5,3);r(color,a-1,b-8,3,5);r('#ffb122',a,b-6,1,1);
 }
 function bush(a,b){
  for(const [dx,size] of [[-8,6],[6,8],[0,11]]){
   for(const [offset,color] of [[0,p[10]],[2,p[9]],[4,p[8]]]){
    r(color,a+dx-size/2,b-size+offset,size,offset===4?2:size-offset);
    if(!offset)r(color,a+dx-size/2-2,b-size+3,size+4,size-3);
   }
  }
 }
 bush(6,tiles[0].top);bush(344,tiles[4].top);
 tiles.forEach(({left:l,right:e,top:h},i)=>{
  let w=e-l, depth=i===0||i===4?94:15;
  for(let j=0;j<3;j++){
   r('#542f3a',l+3*j,h+6+j*4,w-6*j,depth-1);
   r('#93503a',l+3*j+1,h+6+j*4,w-6*j-2,depth-2);
  }
  for(let a=l+2;a<e-4;a+=5)for(let b=h+8;b<h+depth+4;b+=4){
   if(b>h+depth-2&&(a<l+8||a>e-12))continue;
   r(['#bd7047','#7b4034','#df8950','#a65a3c'][Math.floor(rand()*4)],a,b,3,2);
  }
  for(let a=l+4;a<e-3;a+=6){
   const d=Math.floor(rand()*5);
   r('#693b32',a,h+7,5,d+2);r(p[10],a,h+5,4,d+2);
   if(d===4){r(p[10],a,h+10,1,8);r(p[9],a-1,h+13,3,2)}
  }
  r('#244637',l-1,h,w+2,8);r(p[10],l,h+1,w,6);r(p[9],l,h+1,w,4);r(p[8],l,h+1,w,2);
  for(let a=l+1;a<e-2;a+=4){
   if(rand()>.4)r(p[8],a,h+3,2,1);
   if(rand()>.6)r(p[10],a,h-2,1,2);
  }
  const edge=i===0?e-13:l+5;
  flower(edge,h,i%2?'#fff':'#ff829c');
  if(w>44)flower(edge+6,h,'#fff8e4');
 });
 const h=tiles[4].top;
 r('#24324c',319,h-33,2,33);r('#fff',319,h-32,1,31);
 r('#a34816',318,h-36,4,4);r('#ffdf43',318,h-36,3,3);
 for(let i=0;i<18;i++){
  const y=h-30+Math.round(Math.sin(i*.34)*1.3);
  r('#992942',321+i,y,1,12);r('#ff4254',321+i,y+1,1,10);r('#ff8580',321+i,y+1,1,2);
 }
 sparkle(c,329,h-24);
}
function gold(c,a,b){
 const r=(color,x,y,w,h)=>rect(c,color,a+x,b+y,w,h);
 r('#95440e',-4,-6,8,12);r('#95440e',-5,-4,10,8);
 r('#ffad00',-3,-5,6,10);r('#ffdd13',-4,-4,8,8);
 r('#fff894',-3,-4,2,6);r('#ea8900',0,-3,2,6);r('#fffcd5',-2,-5,4,1);
 sparkle(c,a+6,b-6,'#fffacc');
}
const scene=document.createElement('canvas');
scene.width=352;
const mobile=matchMedia('(max-width:580px) and (orientation:portrait)');
let extra;
function drawScene(){
 extra=mobile.matches?56:0;
 scene.height=144+extra+(extra?18:0);
 board.height=scene.height*3;
 const c=scene.getContext('2d');
 c.translate(0,extra);
 landscape(c,level,platforms,extra);
}
mobile.addEventListener('change',()=>{drawScene();render(0)});
function render(time){
 ctx.imageSmoothingEnabled=false;
 ctx.setTransform(3,0,0,3,0,0);
 ctx.drawImage(scene,0,0);
 ctx.translate(0,extra);
 coins.forEach(({a,b,taken},i)=>{
  if(!taken)gold(ctx,a,b+(reduced?0:Math.round(Math.sin(time/310+i)*1.5)));
 });
 ctx.save();
 ctx.translate(Math.round(x),Math.round(y));
 ctx.scale(facing,1);
 if(rabbit.naturalWidth)ctx.drawImage(rabbit,-10,-20,20,20);
 ctx.restore();
}
function tone(hz){
 if(!sound||!window.AudioContext)return;
 audio ||= new AudioContext();
 if(audio.state==='suspended')audio.resume();
 const wave=audio.createOscillator(),gain=audio.createGain();
 wave.type='square';wave.frequency.value=hz;
 gain.gain.value=.035;gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.14);
 wave.connect(gain).connect(audio.destination);wave.start();wave.stop(audio.currentTime+.15);
}
function spawn(){x=29;y=platforms[0].top;vy=0;grounded=true;facing=1}
function score(){
 const count=coins.filter(v=>v.taken).length;
 $('#score').textContent=count+' / 3';
 return count;
}
function start(n=level,m=mode){
 level=n;mode=m;paused=won=false;keys.clear();overlay.hidden=true;
 platforms=terrain(n,m);
 coins=platforms.slice(1,4).map(({top},i)=>({a:centers[i+1],b:top-18,taken:false}));
 drawScene();
 $('#level').textContent='Level '+(n+1);
 modeButtons.forEach((b,i)=>b.setAttribute('aria-pressed',i===m));
 cards.forEach((card,i)=>{
  card.setAttribute('aria-pressed',i===n);
  const c=card.querySelector('canvas').getContext('2d');
  landscape(c,i,terrain(i,m));
  routes[i].slice(1,4).forEach((t,j)=>gold(c,centers[j+1],t-18));
 });
 spawn();score();render(0);
}
function message(title,detail,action){
 keys.clear();overlay.hidden=false;
 overlay.querySelector('strong').textContent=title;
 overlay.querySelector('span').textContent=detail;
 overlay.querySelector('button').textContent=action;
 overlay.querySelector('button').focus({preventScroll:true});
}
function pause(){
 if(won)return;
 paused=!paused;
 if(paused)message('Paused','Level '+(level+1),'Resume');
 else{overlay.hidden=true;board.focus({preventScroll:true})}
}
function move(dt){
 const dir=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
 if(dir)facing=dir;
 x=Math.max(6,Math.min(346,x+dir*93*dt));
 const last=y;
 vy+=360*dt;y+=vy*dt;grounded=false;
 for(const {left,right,top} of platforms){
  if(x>=left-3&&x<=right+3&&last<=top&&y>=top&&vy>=0){
   y=top;vy=0;grounded=true;break;
  }
 }
 if(y>170)spawn();
 for(const item of coins){
  if(!item.taken&&Math.abs(item.a-x)<12&&Math.abs(item.b-y+10)<16){
   item.taken=true;score();tone(900);
  }
 }
 if(grounded&&x>=315&&y===platforms[4].top){
  won=true;tone(1150);
  message('Level clear!',score()+' of 3 coins',level===2?'Play again':'Next level');
 }
}
function press(k){
 if(won||paused)return;
 if(k==='Space'||k==='ArrowUp'){
  if(grounded){vy=-182;grounded=false;tone(470)}
 }else keys.add(k);
}
document.addEventListener('keydown',e=>{
 if(help.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.code==='Escape')return expand(false);
 if(e.code==='KeyR')return start();
 if(e.code==='KeyP'&&!e.repeat)return pause();
 if(!['Space','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code))return;
 if(e.code==='Space'&&e.target.closest('button,a,summary'))return;
 if(frame.getBoundingClientRect().bottom<100)return;
 e.preventDefault();
 if(!e.repeat)press(e.code);
});
document.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-key]').forEach(b=>{
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.key)};
 b.onlostpointercapture=()=>keys.delete(b.dataset.key);
});
modeButtons.forEach((b,i)=>b.onclick=()=>{start(level,i);board.focus({preventScroll:true})});
cards.forEach((b,i)=>b.onclick=()=>{
 start(i);frame.scrollIntoView({block:'center'});board.focus({preventScroll:true});
});
$('#pause').onclick=pause;
$('#reset').onclick=()=>{start();board.focus({preventScroll:true})};
overlay.querySelector('button').onclick=()=>{
 if(won)start((level+1)%3);else pause();
 board.focus({preventScroll:true});
};
function expand(active){
 frame.classList.toggle('big',active);
 $('#expand').setAttribute('aria-pressed',active);
 board.focus({preventScroll:true});
}
$('#expand').onclick=()=>expand(!frame.classList.contains('big'));
$('.help').onclick=()=>{keys.clear();help.showModal()};
$('#sound').onclick=e=>{
 sound=!sound;
 e.currentTarget.setAttribute('aria-pressed',sound);
 e.currentTarget.querySelector('span').textContent=sound?'Sound on':'Sound off';
 tone(600);board.focus({preventScroll:true});
};
let previous=0;
function tick(now){
 let dt=Math.min(.05,(now-previous)/1000);
 previous=now;
 if(!paused&&!won&&!help.open){
  while(dt>0&&!won){const step=Math.min(dt,1/120);move(step);dt-=step}
  render(now);
 }
 requestAnimationFrame(tick);
}
start();
requestAnimationFrame(tick);
})();
