const $ = s => document.querySelector(s);
const today = new Date();
$('#daily').href='play.html?level='+(1+Math.floor(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())/86400000)%9);
$('.promo button').onclick=()=>$('.promo').remove();
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded',false)};
function read(k){try{return localStorage.getItem('stack-'+k)}catch{return null}}
function save(k,v){try{localStorage.setItem('stack-'+k,v)}catch{}}
let sound=read('audio')==='on', audio;
const muted=$('#sound').innerHTML;
function soundState(){
  $('#sound').innerHTML=sound?$('template').innerHTML:muted;
  $('#sound').setAttribute('aria-pressed',sound);
}
function tick(win=false){
  if(!sound || !window.AudioContext)return;
  try{
    audio ||= new AudioContext();
    const wave=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
    wave.frequency.value=win?860:480;
    gain.gain.setValueAtTime(.07,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+(win ? .45 : .1));
    wave.connect(gain).connect(audio.destination);
    wave.start();wave.stop(t+.5);
  }catch{}
}
soundState();
$('#sound').onclick=()=>{sound=!sound;save('audio',sound?'on':'off');soundState();tick()};

// Each route starts at the emitter and ends in the receiver.
const levels=[
 ['First Light',[[0,5],[2,5],[2,1],[6,1],[6,4],[10,4],[10,1]], [3,4],[[4,2],[8,5],[11,3],[5,6],[9,0]],[[4,5],[8,2]]],
 ['High Ridge',[[0,3],[3,3],[3,1],[9,1],[9,5],[6,5]], [1,2,3],[[5,3],[8,4],[1,1],[11,2]],[[6,2],[2,5]]],
 ['Sunset Bend',[[0,1],[5,1],[5,5],[10,5],[10,2],[8,2]], [0,2,3],[[3,4],[7,3],[11,1]],[[2,3],[8,1]]],
 ['Night Shift',[[0,4],[2,4],[2,1],[8,1],[8,5],[11,5],[11,2]], [1,2,3,4],[[4,3],[6,4],[10,3]],[[5,5],[9,2]]],
 ['Blue Valley',[[0,2],[4,2],[4,5],[9,5],[9,1],[6,1],[6,3],[11,3]], [1,3,4,5],[[2,4],[7,4],[10,2]],[[2,1],[11,5]]],
 ['Solar Flare',[[0,5],[10,5],[10,1],[3,1],[3,3],[7,3],[7,0]], [0,1,3,4],[[1,2],[5,4],[8,2]],[[9,4],[11,2]]],
 ['Deep Orbit',[[0,3],[2,3],[2,5],[11,5],[11,1],[5,1],[5,4],[8,4],[8,2]], [1,2,4,5,6],[[3,2],[7,3],[10,4]],[[9,2],[1,1],[4,4]]],
 ['Frost Line',[[0,1],[4,1],[4,5],[11,5],[11,2],[7,2],[7,4],[2,4],[2,2]], [0,2,3,5,6],[[6,3],[9,3],[5,0]],[[1,5],[8,1],[10,4]]],
 ['Last Horizon',[[0,5],[3,5],[3,1],[11,1],[11,5],[7,5],[7,3],[5,3],[5,6],[10,6]], [1,2,3,5,6,7],[[1,2],[4,4],[8,2],[10,3]],[[9,4],[6,2],[2,3]]]
];
const canvas=$('canvas');
if(canvas){
 const ctx=canvas.getContext('2d'), W=1040,H=585;
 const px=x=>40+x*80,py=y=>52.5+y*80;
 let index=0,mirrors,blocks,goal,source,path,won,moves,selected,hint,hover;
 const tabs=[...document.querySelectorAll('.tabs button')];
 const records=levels.map((_,i)=>Number(read(i))||Infinity);
 const status=$('#status');
 function load(i){
   index=(i+9)%9;
   const [name,route,wrong,stones,extras]=levels[index];
   source=route[0];goal=route.at(-1);blocks=stones;
   mirrors=route.slice(1,-1).map(([x,y],j)=>{
     const [a,b]=route[j],[c,d]=route[j+2];
     const answer=Math.sign((c-a)*(d-b));
     return {x,y,answer,slope:wrong.includes(j)?-answer:answer};
   });
   extras.forEach(([x,y],j)=>mirrors.push({x,y,slope:j%2?1:-1}));
   moves=0;selected=hint=hover=-1;
   $('#name').textContent=name;
   $('#level').textContent='LEVEL 0'+(index+1)+' / 09';
   $('.progress').innerHTML=levels.map((_,j)=>'<span class="'+(j<=index?'on':'')+'"></span>').join('');
   tabs.forEach((b,j)=>b.setAttribute('aria-pressed',Math.floor(index/3)===j));
   status.textContent='Click or tap a mirror to rotate it.';
   update();
 }
 function trace(){
   let [x,y]=source,dx=1,dy=0;
   path=[source];won=false;
   for(let step=0;step<364;step++){
     x+=dx;y+=dy;
     if(x===goal[0]&&y===goal[1]){won=true;path.push(goal);break}
     if(x<0||x>12||y<0||y>6||blocks.some(([a,b])=>x===a&&y===b)){
       path.push([x,y]);break;
     }
     const m=mirrors.find(m=>m.x===x&&m.y===y);
     if(m){path.push([x,y]);[dx,dy]=[dy*m.slope,dx*m.slope]}
   }
 }
 function update(){
   trace();
   if(won && moves<records[index]){records[index]=moves;save(index,moves)}
   $('#best').textContent=records[index]===Infinity?'—':records[index];
   $('#moves').textContent=moves;
   $('.win').hidden=!won;
   if(won){
     $('.win p').textContent=levels[index][0]+' solved in '+moves+' moves.';
     $('#advance').textContent=index===8?'Back to level 1':'Next level';
     status.textContent=$('.win p').textContent;
     $('#advance').focus({preventScroll:true});
   }
   draw();
 }
 function box(x,y,w,h,r,color,border){
   ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,r);ctx.fillStyle=color;ctx.fill();
   if(border){ctx.lineWidth=2;ctx.strokeStyle=border;ctx.stroke()}
 }
 function circle(x,y,r,color){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 }
 function line(points,color,width){
   ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
   ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
 }
 function glow(x,y,r,color){
   const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');circle(x,y,r,g);
 }
 function draw(){
   ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
   const bg=ctx.createLinearGradient(0,0,W,H);
   bg.addColorStop(0,'#112f32');bg.addColorStop(1,'#091d24');
   ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
   for(let x=0;x<=W;x+=80){
     line([[x,0],[x,H]],'#214043',1);
     for(let y=12.5;y<H;y+=80){
       if(!x)line([[0,y],[W,y]],'#214043',1);
       circle(x,y,2,'#416065');
     }
   }
   ctx.lineJoin='round';ctx.lineCap='round';
   const beam=path.map(([x,y])=>[px(x),py(y)]);
   ctx.shadowColor='#00ff91';ctx.shadowBlur=30;
   line(beam,'#00fa9080',13);line(beam,'#00ff91',7);
   ctx.shadowBlur=0;line(beam,'#ddfff1',3);
   blocks.forEach(([x,y])=>{
     box(px(x),py(y)+4,54,54,9,'#06171c');
     box(px(x),py(y),54,54,9,'#2d484e','#476168');
     for(let k=-1;k<=1;k++)line([[px(x)-10+k*6,py(y)+10+k*6],[px(x)+10+k*6,py(y)-10+k*6]],'#203940',4);
   });
   mirrors.forEach(({x,y,slope},i)=>{
     ctx.save();ctx.translate(px(x),py(y));
     if([hint,hover,selected].includes(i))box(0,0,74,74,13,'#ffffff14',i===hint?'#ffc653':'#75ffc9');
     ctx.rotate(slope*Math.PI/4);
     ctx.shadowColor='#030f17';ctx.shadowBlur=10;
     box(0,0,80,18,8,'#54717a','#97b4bf');ctx.shadowBlur=0;
     box(0,-2,76,11,5,'#c9e8ef');
     line([[-32,-5],[32,-5]],'white',4);
     for(const a of [-32,32])circle(a,0,3,'#62848b');
     ctx.restore();
   });
   const sy=py(source[1]);
   glow(44,sy,78,'#00ff9280');
   box(31,sy,55,50,10,'#0e5744','#36ed9f');box(57,sy,10,32,4,'#a7ffcf');
   line([[23,sy-10],[35,sy],[23,sy+10]],'#74ffb2',5);
   const x=px(goal[0]),y=py(goal[1]);
   glow(x,y,85,'#ffb116aa');
   ['#ffb62f','#4e3515','#ffcf54','#674211','#fff1ad'].forEach((c,i)=>circle(x,y,[31,27,21,16,9][i],c));
   for(let n=0;n<4;n++){
     const a=Math.cos(n*Math.PI/2),b=Math.sin(n*Math.PI/2);
     line([[x+29*a,y+29*b],[x+38*a,y+38*b]],'#ffca55',4);
   }
 }
 function rotate(i){
   if(i<0||won)return;
   mirrors[i].slope*=-1;moves++;hint=-1;
   status.textContent='Mirror '+(i+1)+' rotated. '+moves+' moves.';
   update();tick(won);
 }
 function hit(e){
   const b=canvas.getBoundingClientRect();
   return mirrors.findIndex(m=>Math.abs((e.clientX-b.left)*W/b.width-px(m.x))<=40&&Math.abs((e.clientY-b.top)*H/b.height-py(m.y))<=40);
 }
 canvas.onpointermove=e=>{hover=hit(e);canvas.style.cursor=hover<0?'default':'pointer';draw()};
 canvas.onpointerleave=()=>{hover=-1;draw()};
 canvas.onclick=e=>{selected=-1;rotate(hit(e))};
 canvas.onkeydown=e=>{
   if(e.key.startsWith('Arrow')){
     e.preventDefault();
     selected=selected<0?0:(selected+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+mirrors.length)%mirrors.length;
     const m=mirrors[selected];status.textContent='Mirror '+(selected+1)+', row '+(m.y+1)+', column '+(m.x+1)+'. Press Enter to rotate.';
     draw();
   }else if(['Enter',' '].includes(e.key)){e.preventDefault();rotate(Math.max(0,selected))}
 };
 $('#reset').onclick=()=>load(index);
 $('#back').onclick=()=>load(index-1);
 $('#forward').onclick=$('#advance').onclick=()=>load(index+1);
 tabs.forEach((b,i)=>b.onclick=()=>load(i*3));
 $('#hint').onclick=()=>{
   if(won)return;
   hint=mirrors.findIndex(m=>m.answer&&m.answer!==m.slope);
   const m=mirrors[hint];status.textContent='Turn the highlighted mirror in row '+(m.y+1)+', column '+(m.x+1)+'.';draw();
 };
 const game=$('#game');
 $('#full').onclick=async()=>{
   try{
     if(document.fullscreenElement)await document.exitFullscreen();
     else if(game.classList.contains('enlarged'))game.classList.remove('enlarged');
     else await game.requestFullscreen();
   }catch{game.classList.toggle('enlarged')}
 };
 document.addEventListener('keydown',e=>{if(e.key==='Escape')game.classList.remove('enlarged')});
 document.querySelectorAll('.card').forEach((a,i)=>a.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey)return;
   e.preventDefault();load(i);canvas.focus({preventScroll:true});game.scrollIntoView();
 });
 const start=Number(new URLSearchParams(location.search).get('level'));
 load(Number.isInteger(start)&&start>=1&&start<=9?start-1:0);
}
