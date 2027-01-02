const stories = [
  [
    "coast",
    "Travel",
    "A slower way to see the Italian Riviera",
    "Give the five villages of Cinque Terre two days and leave at least three of them off your itinerary. Start in Manarola while the shutters are still closed. Walk down to the little harbor and follow the path around the headland until you can see the houses stacked above the rocks.",
    "Spend the price of another train ride on focaccia. In the afternoon, take the train to a second village for a swim or a long lunch. Keep the last hour for the first harbor again. The same walls turn from apricot to deep rust as the light goes."
  ],
  [
    "room",
    "Home",
    "How to make a small living room feel bigger",
    "Pull the sofa a hand’s width away from the wall. That slim strip of shadow gives the eye a way to measure depth. Move the tallest piece of furniture to the wall closest to the door so it falls behind you as you walk in.",
    "Now sit down. If the route to the window crosses your knees, trade the coffee table for two small stools that can tuck under a shelf. Live with the layout for a week before buying anything."
  ],
  [
    "coffee",
    "Food",
    "The quiet ritual of a better morning brew",
    "For one cup, start with 15 grams of medium-ground coffee and 250 grams of hot water. Rinse the paper filter, then wet all the grounds with the first 45 grams of water. Give the bubbles half a minute to settle.",
    "Pour the rest in two slow circles. If the cup tastes thin and sharp tomorrow, grind a little finer. Write the setting on the bag so that your sleepiest self can repeat it."
  ],
  [
    "hike",
    "Outdoors",
    "What to pack for a half-day hike",
    "Lay out the things that stay in your bag even on a short loop. A folded route map, a charged phone with the map saved offline, a light layer and a spare pair of socks make a useful core.",
    "Put water and a snack where you can reach them without taking the pack off. Check local trail conditions before leaving and share your route and return time with someone at home."
  ],
  [
    "books",
    "Culture",
    "Building a reading habit that actually lasts",
    "Choose a book you can open in the middle. Essays, letters and short stories make it easy to read for the length of a kettle boil. Put the book where you usually leave your phone.",
    "Use a folded index card as a bookmark. Every time you stop, jot down one line you want to tell a friend. By the end you have the beginnings of a conversation."
  ],
  [
    "pasta",
    "Food",
    "A simple pesto pasta for two in 20 minutes",
    "Boil 180 grams of short pasta in salted water. Meanwhile, crush a small clove of garlic with two tablespoons of pine nuts. Work in a generous handful of basil, grated Parmesan and enough olive oil to make a loose paste.",
    "Save a mug of cooking water before draining. Off the heat, toss the pasta with the pesto and a splash of that water. Fold in halved cherry tomatoes and finish with lemon zest."
  ],
  [
    "market",
    "Food",
    "A Saturday morning at the farmers’ market",
    "Walk the length of the market once with an empty bag. Look for the ingredient that appears on three different stalls. This is often the moment when it tastes best, and you can compare varieties side by side.",
    "Build lunch around it. For ripe tomatoes, pick up a loaf and a handful of herbs. For winter squash, look for a sharp cheese and something crunchy to scatter on top."
  ],
  [
    "paris",
    "Travel",
    "A weekend in Paris beyond the landmarks",
    "Begin at the Bassin de la Villette with a warm pastry. Follow the water south along Canal Saint-Martin, crossing at each footbridge to see the reflections change.",
    "Save Sunday for the covered passages near the Grands Boulevards. Take a paperback in case a shop is closed and a café table by the glass roof is free."
  ],
  [
    "green",
    "Home",
    "Growing herbs on a sunny windowsill",
    "Watch the kitchen window for a day. Mark the hours when the sill gets direct light. Give basil the brightest spot and parsley the cooler end, with a separate pot for each.",
    "Use pots with drainage holes and a saucer you can empty. Snip basil above a pair of leaves so two new branches can grow in place of one."
  ],
  [
    "beach",
    "Outdoors",
    "The art of an unplanned beach day",
    "Pack a towel large enough for two, a windproof layer, sun protection, water and something cold to eat. Check the tide before you choose a stretch of sand.",
    "Leave the first hour empty. Follow the line of shells left by the last tide or sketch the horizon from the same spot every twenty minutes. Take everything you brought back home."
  ],
  [
    "camera",
    "Photography",
    "One lens, one street, ten frames",
    "Pick a familiar block and set a limit of ten photographs. Use one focal length, even if your camera is a phone. Make the first picture from the corner and the second from halfway down the block.",
    "For the last eight frames, look for a repeated color, a shadow or lettering on a window. Arrange the pictures in pairs and see which two tell a story together."
  ],
  [
    "cycle",
    "Outdoors",
    "Rediscover your city by bike",
    "Draw a small circle around your neighborhood on a map. Find a park near its edge and trace a route there using bike lanes and quiet side streets.",
    "Choose a different route home, leaving time to walk the bike through a market or stop for a drink. Save the gentlest section for the next time a friend wants to join."
  ],
  [
    "bread",
    "Food",
    "Three ways to use the last of a loaf",
    "Tear the heel into rough pieces and toast in olive oil with a crushed garlic clove. Toss half with tomatoes and vinegar while still warm so the center soaks up the dressing.",
    "Crush the rest into crumbs for roasted vegetables. If you have a whole slice left, soak it in beaten egg and fry until golden on both sides for breakfast."
  ],
  [
    "lake",
    "Travel",
    "A cabin weekend with a lighter bag",
    "Ask what is already in the kitchen before packing for a cabin. A single heavy pan can take care of eggs, a skillet supper and toast over two mornings.",
    "Bring a small jar of dressing that doubles as a marinade. Plan one walk from the front door and leave a deck of cards on the table for the first spell of rain."
  ],
  [
    "tokyo",
    "Photography",
    "Photographing Tokyo after dark",
    "Try the minutes just after sunset, when the sky still holds blue and shop windows have begun to glow. Set exposure for the brightest sign and let the alley around it fall into shadow.",
    "Stand well clear of doorways. Frame the reflection of a sign in a puddle, then turn the camera to include the original. Compare how much of the street each photograph needs."
  ],
  [
    "kitchen",
    "Home",
    "A kitchen reset in fifteen minutes",
    "Pick one meal you cook often. As you run through the steps, move the tools you use into the drawer nearest the work surface. Put the occasional gadgets higher up.",
    "Clear a landing place beside the stove for a plate and spoon. Finish by washing the board and putting a bowl of tomorrow’s ingredients in the space you made."
  ]
];
const $ = selector => document.querySelector(selector);
const dialog = $('dialog');
const panel = $('#panel');
const date = new Date();
$('time').textContent = date.toLocaleDateString('en-US', {weekday:'short',month:'short',day:'numeric',year:'numeric'});
const key = 'mirat-reading';
let saved = new Set();
try {
  saved = new Set(JSON.parse(localStorage.getItem(key) || '[]').filter(i => Number.isInteger(i) && stories[i]));
} catch {}
function show(html) {
  panel.innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('.close').focus();
}
function row(i) {
  return `<button class="result" data-read="${i}"><small>${stories[i][1]}</small>${stories[i][2]}</button>`;
}
function saveLabel(i) {
  return saved.has(i) ? 'Remove from saved' : 'Save story';
}
function read(i) {
  const [pic,topic,title,...body] = stories[i];
  show(`<article><small>${topic}</small><h2>${title}</h2><img src="./_assets/${pic}.svg" alt="">${body.map(p=>'<p>'+p+'</p>').join('')}<button data-save="${i}">${saveLabel(i)}</button></article>`);
}
function library(root, compact=false) {
  const guides = stories.slice(0,12);
  const topics = ['All', ...new Set(guides.map(s=>s[1]))];
  const param = new URLSearchParams(location.search).get('topic');
  let active = !compact && topics.includes(param) ? param : 'All';
  root.innerHTML = `<input type="search" aria-label="Search stories" placeholder="Search places, ingredients or ideas…">
    <div class="filters">${topics.map(t=>'<button>'+t+'</button>').join('')}</div>
    <p class="count" role="status"></p><div class="${compact?'list':'cards'}"></div>`;
  const input = root.querySelector('input');
  const buttons = root.querySelectorAll('.filters button');
  function filter() {
    buttons.forEach(b=>b.setAttribute('aria-pressed', b.textContent===active));
    const query = input.value.toLowerCase().trim();
    const matches = [];
    guides.forEach(([pic,topic,title,...body],i)=>{
      if ((active==='All'||topic===active) && [topic,title,...body].join(' ').toLowerCase().includes(query)) {
        matches.push(compact ? row(i) : `<button class="story card" data-read="${i}"><img src="./_assets/${pic}.svg" alt=""><span><small>${topic}</small><strong>${title}</strong></span></button>`);
      }
    });
    root.querySelector('.count').textContent = matches.length ? matches.length + (matches.length===1?' story':' stories') : 'No matches. Try another word or select All.';
    root.lastElementChild.innerHTML = matches.join('');
  }
  input.oninput = filter;
  buttons.forEach(b=>b.onclick=()=>{active=b.textContent;filter()});
  filter();
  if (compact) input.focus();
}
if ($('#library')) library($('#library'));
document.addEventListener('click',event=>{
  const b = event.target.closest('button');
  if (event.target===dialog || b?.matches('.close')) dialog.close();
  if (!b) return;
  const data = b.dataset;
  if ('menu' in data) show($('#menu').innerHTML);
  if ('search' in data) {
    show('<h2>Search stories</h2><div id="finder"></div>');
    library($('#finder'),true);
  }
  if ('saved' in data) show('<h2>Saved stories</h2>'+([...saved].map(row).join('') || '<p>Open any story and select Save story to keep it here.</p>'));
  if ('read' in data) read(Number(data.read));
  if ('save' in data) {
    const i = Number(data.save);
    if (saved.has(i)) saved.delete(i);
    else saved.add(i);
    try { localStorage.setItem(key,JSON.stringify([...saved])); } catch {}
    b.textContent = saveLabel(i);
  }
});
if ($('.lead')) {
  const slides = [[0,7,13],[13,3,9],[7,10,11]];
  let index = 0;
  document.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>{
    index = (index + Number(button.dataset.step) + slides.length) % slides.length;
    const ids = slides[index];
    $('.cover img').src = './_assets/'+stories[ids[0]][0]+'.svg';
    $('.cover [data-read]').dataset.read = ids[0];
    $('.controls span').textContent = '0'+(index+1)+' / 03';
    document.querySelectorAll('h1 button,.related button').forEach((b,j)=>{
      b.dataset.read = ids[j];
      b.textContent = stories[ids[j]][2];
    });
  });
  const plans = [['town',7,65,155],['hills',13,38,120],['shore',9,48,140]];
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const sliders = [...document.querySelectorAll('#plan input')];
  let selected = 0;
  function update() {
    const [pic,i,daily,room] = plans[selected];
    const [people,nights] = sliders.map(s=>Number(s.value));
    sliders.forEach(s=>s.previousElementSibling.value=s.value);
    $('#cost').textContent = '$'+(people*(nights+1)*daily + Math.ceil(people/2)*room*nights).toLocaleString('en-US');
    $('#rates').textContent = `$${daily} per person per day for food and local travel. $${room} per room per night, two per room.`;
    $('#plan img').src = './_assets/'+pic+'.svg';
    $('#plan button').textContent = stories[i][2]+' →';
    $('#plan button').dataset.read = i;
    $('#plan').setAttribute('aria-labelledby',tabs[selected].id);
    tabs.forEach((tab,k)=>{
      tab.setAttribute('aria-selected',k===selected);
      tab.tabIndex = k===selected ? 0 : -1;
    });
  }
  tabs.forEach((tab,k)=>{
    tab.onclick=()=>{selected=k;update()};
    tab.onkeydown=e=>{
      const next = {ArrowLeft:(k+2)%3,ArrowRight:(k+1)%3,Home:0,End:2}[e.key];
      if (next!==undefined) {e.preventDefault();tabs[next].focus();tabs[next].click()}
    };
  });
  sliders.forEach(s=>s.oninput=update);
  update();
  const questions = document.querySelectorAll('details');
  questions.forEach(q=>q.ontoggle=()=>{
    if (q.open) questions.forEach(other=>{if(other!==q) other.open=false});
  });
}
