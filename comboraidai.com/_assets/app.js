'use strict';
const $ = s => document.querySelector(s);
const sound = $('#sound');
let audio;
function beep(freq){
  if (!audio || sound.getAttribute('aria-pressed') !== 'true') return;
  const tone=audio.createOscillator(), gain=audio.createGain();
  tone.frequency.value=freq;
  tone.type='square';
  gain.gain.value=.04;
  gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.12);
  tone.connect(gain).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime+.13);
}
sound.onclick=()=>{
  if (!window.AudioContext) return;
  audio ||= new AudioContext();
  audio.resume();
  sound.setAttribute('aria-pressed',sound.getAttribute('aria-pressed')!=='true');
  beep(520);
};
if ($('canvas')) {
  const board=$('canvas'), ctx=board.getContext('2d'), tip=$('.tip'), intro=tip.textContent;
  const width=12, height=8, size=54, cells=96;
  const colors=[
    ['#ff625e','#c83749','#ffaba0'],['#ffda45','#e99921','#fff498'],
    ['#4abaff','#2467d0','#a4eaff'],['#47dfa2','#169878','#a4ffcf'],
    ['#b688ff','#7946c9','#e1baff']
  ];
  const faces=[
    ['110000011','110000011','000000000','001111100','000111000'],
    ['010000010','101000101','000000000','001000100','000111000'],
    ['000000000','110000011','110000011','000010000','000101000'],
    ['110000011','110000011','000000000','000111000','000111000'],
    ['100000001','011000110','010000010','000000000','000111000']
  ];
  let grid, level, seed, score, moves, goal, cursor, marked, won, frame, drops;
  ctx.scale(2,2);
  function randomColor(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return Math.floor(seed/4294967296*(level%3===0?4:5));
  }
  function group(start){
    const found=new Set([start]);
    for(const i of found){
      for(const j of [i-1,i+1,i-width,i+width]){
        if(j>=0 && j<cells && Math.abs(i%width-j%width)<=1 && grid[j]===grid[i]) found.add(j);
      }
    }
    return [...found];
  }
  function largest(){
    let best=[];
    const seen=new Set();
    grid.forEach((_,i)=>{
      if(seen.has(i)) return;
      const g=group(i);
      g.forEach(j=>seen.add(j));
      if(g.length>best.length) best=g;
    });
    return best;
  }
  function ensureMove(){
    if(largest().length<2){
      grid=Array.from({length:cells},randomColor);
      grid[1]=grid[0];
      tip.textContent='盤面を並べ直しました。';
    }
  }
  function draw(t=1){
    const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
    ctx.clearRect(0,0,648,432);
    grid.forEach((id,i)=>{
      const [base,dark,shine]=colors[id], active=marked.includes(i);
      ctx.save();
      ctx.translate(i%width*size,Math.floor(i/width)*size-Math.round(drops[i]*size*(1-t)**2));
      rect(5,2,44,50,dark);rect(2,5,50,44,dark);
      rect(5,2,44,45,base);rect(2,5,50,39,base);
      rect(6,3,42,3,shine);rect(3,6,3,12,shine);
      rect(8,8,7,4,'#ffffffaa');rect(45,40,4,4,dark);
      faces[id].forEach((row,y)=>[...row].forEach((v,x)=>{
        if(v==='1') rect(9+x*4,16+y*4,4,4,'#191c2b');
      }));
      if(active){
        rect(2,2,50,50,'#ffffff38');ctx.lineWidth=4;ctx.strokeStyle='white';ctx.strokeRect(4,4,46,46);
      }
      if(cursor===i && board.matches(':focus-visible')){
        ctx.strokeStyle='#191c2b';ctx.lineWidth=3;ctx.strokeRect(7,7,40,40);
      }
      ctx.restore();
    });
  }
  function update(){
    $('output').textContent=String(score).padStart(6,'0');
    $('#moves').textContent=moves;
    $('progress').max=goal;
    $('progress').value=score;
    $('#target').textContent=goal.toLocaleString('ja-JP');
  }
  function start(n){
    cancelAnimationFrame(frame);
    level=n;seed=74001+n*37;score=0;moves=[15,13,11][n%3];
    goal=[1800,2200,2700][n%3]+Math.floor(n/3)*250;
    grid=Array.from({length:cells},randomColor);
    cursor=0;marked=[];drops=Array(cells).fill(0);
    $('#level').textContent='0'+(n+1);
    $('#world').textContent=['はじまりの草原','夕焼けの峡谷','星空の街'][Math.floor(n/3)];
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===n%3));
    $('#result').hidden=true;
    tip.textContent=intro;
    ensureMove();update();draw();
  }
  function play(i){
    if(!$('#result').hidden) return;
    const g=group(i);
    cursor=i;marked=[];
    if(g.length<2){
      tip.textContent='上下左右に同じ色が並ぶ場所を選んでね。';draw();return;
    }
    cancelAnimationFrame(frame);
    const points=g.length**2*10;
    score+=points;moves--;
    tip.textContent=g.length+' 個消した！　+'+points+' 点';
    drops.fill(0);
    for(let x=0;x<width;x++){
      let dest=x+width*(height-1);
      for(let j=dest;j>=0;j-=width){
        if(!g.includes(j)){
          grid[dest]=grid[j];drops[dest]=(dest-j)/width;dest-=width;
        }
      }
      const count=Math.floor(dest/width)+1;
      for(;dest>=0;dest-=width){grid[dest]=randomColor();drops[dest]=count}
    }
    update();
    won=score>=goal;
    beep(won?880:240+g.length*40);
    if(won || !moves){
      $('#result').hidden=false;
      $('#result h2').textContent=won?'クリア！':'手数がなくなりました';
      $('#again').textContent=won?(level===8?'最初のレベルへ':'次のレベルへ'):'もう一度';
      $('#again').focus({preventScroll:true});
    } else ensureMove();
    const begin=performance.now();
    function fall(now){
      const t=Math.min(1,Math.max(0,(now-begin)/220));
      draw(t);
      if(t<1) frame=requestAnimationFrame(fall);
    }
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) draw();
    else frame=requestAnimationFrame(fall);
  }
  board.onclick=e=>{
    const r=board.getBoundingClientRect();
    const x=Math.floor((e.clientX-r.left)*width/r.width),y=Math.floor((e.clientY-r.top)*height/r.height);
    if(x>=0&&x<width&&y>=0&&y<height) play(y*width+x);
  };
  board.onfocus=board.onblur=()=>draw();
  board.onkeydown=e=>{
    const delta={ArrowDown:width,ArrowUp:-width,ArrowLeft:-1,ArrowRight:1};
    if(e.key==='Enter'||e.key===' '){e.preventDefault();play(cursor)}
    else if(delta[e.key]){
      e.preventDefault();cursor=(cursor+delta[e.key]+cells)%cells;marked=group(cursor);draw();
    }
  };
  $('#hint').onclick=()=>{
    if(!$('#result').hidden) return;
    marked=largest();cursor=marked[0];draw();
    tip.textContent=marked.length+' 個のグループを発見！　'+marked.length**2*10+' 点のチャンス';
  };
  $('#again').onclick=()=>{start(won?(level+1)%9:level);board.focus({preventScroll:true})};
  $('#reset').onclick=()=>start(level);
  document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>start(level-level%3+Number(b.dataset.mode)));
  document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{
    start(Number(b.dataset.level));$('#game').scrollIntoView();board.focus({preventScroll:true});
  });
  const expand=$('#expand');
  expand.onclick=()=>{
    const full=$('#game').classList.toggle('full');
    expand.setAttribute('aria-pressed',full);
    expand.setAttribute('aria-label',full?'元の表示に戻す':'全画面表示');
    $('header').inert=$('footer').inert=full;
    document.querySelectorAll('main>section:not(#game)').forEach(s=>s.inert=full);
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && $('.full')) expand.click()});
  start(0);
}
