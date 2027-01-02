const guides = [
  [
    "coast",
    "Travel",
    "Road trips",
    "The slow road down the California coast",
    "A Pacific Coast Highway itinerary for people who stop for every overlook, roadside diner and stretch of empty sand.",
    65,
    "Start in Monterey with coffee and a walk along the bay. Take the short drive to Carmel and leave the car behind for a loop through the village. Pick up sandwiches before heading south.",
    "Make your next stop a signed turnout near Bixby Creek Bridge. Save an hour for the coast at Garrapata, then turn back toward Carmel for dinner. Check current road closures before leaving and keep the route flexible."
  ],
  [
    "citrus",
    "Food & Drink",
    "Recipes",
    "A citrus salad that wakes up the table",
    "Blood oranges, a pinch of salt and a dressing you can make right on the cutting board.",
    8,
    "For two, slice the peel and white pith from three oranges. Cut across the fruit into thin wheels, catching the juice in a shallow bowl. Lay the slices on a platter with a few slivers of red onion.",
    "Whisk the juice with a tablespoon of olive oil, a teaspoon of vinegar and a generous pinch of salt. Spoon it over the fruit. Add mint and toasted pistachios just before serving."
  ],
  [
    "desert",
    "Travel",
    "Weekend escapes",
    "A sun-soaked weekend in Palm Springs",
    "A two-day desert escape built around midcentury architecture, poolside reading and a very good date shake.",
    185,
    "Spend Saturday morning on foot in the Movie Colony neighborhood. Look for low rooflines, patterned concrete walls and bright front doors from the public sidewalk. Head downtown for lunch and a date shake.",
    "Reserve the afternoon for the pool. On Sunday, browse the vintage shops along North Palm Canyon Drive before a late breakfast. Leave room in the budget for lodging, which varies by season."
  ],
  [
    "room",
    "Living",
    "Interiors",
    "The art of a good reading corner",
    "Give an overlooked patch of sunlight a chair, a warm lamp and a little breathing room.",
    35,
    "Sit in the spot for ten minutes at the hour you usually read. Notice which way the light falls. Angle an existing chair so the window is beside you and the room is still in view.",
    "Borrow a small stool to hold a mug. Set a lamp just behind your shoulder and test it with an open book. Keep only the next two books within reach."
  ],
  [
    "coffee",
    "Food & Drink",
    "Recipes",
    "A slower Sunday coffee ritual",
    "A warm mug, a spoonful of brown sugar and a few minutes away from the screen.",
    4,
    "Stir a teaspoon of brown sugar and a pinch of cinnamon into a splash of strong hot coffee. Rub a strip of orange peel around the rim of your favorite mug.",
    "Pour in the rest of the coffee. Whisk warm milk until foamy and spoon it on top. Drink it by an open window with the weekend paper."
  ],
  [
    "hills",
    "Travel",
    "Weekend escapes",
    "Take the long way through the Hudson Valley",
    "An easy day of river views, independent shops and a picnic in Cold Spring.",
    55,
    "Begin near the Cold Spring waterfront and walk uphill on Main Street while the day is cool. Pick one antique shop to linger in and a bakery for something to share.",
    "Carry lunch back down to the river. Watch the boats and draw the outline of the hills on a postcard. If traveling by rail, check return times before settling in."
  ],
  [
    "market",
    "Food & Drink",
    "Markets",
    "One market bag, two easy lunches",
    "Build a picnic and tomorrow’s lunch around tomatoes, crusty bread and a bunch of basil.",
    14,
    "For two people, pack a loaf, four ripe tomatoes, basil and a small tin of white beans. For the picnic, rub halved tomatoes into torn bread and top with olive oil, basil and salt.",
    "Save half the loaf and two tomatoes. The next day, toast the bread in cubes, then toss with chopped tomatoes, drained beans and a squeeze of lemon. Rest for ten minutes."
  ],
  [
    "sunset",
    "Travel",
    "Road trips",
    "Golden hour on the Gulf Coast",
    "A beach afternoon that starts late and ends with a sunset picnic on Anna Maria Island.",
    38,
    "Arrive after lunch and start with a walk around Pine Avenue. Pick up cold drinks and something portable for dinner. Choose a public beach access and note where you entered.",
    "Settle in well before sunset. Bring a light layer for the breeze, keep away from marked nesting areas and pack out everything you carried in."
  ],
  [
    "garden",
    "Living",
    "Interiors",
    "A windowsill garden in three pots",
    "Turn a kitchen ledge into a small source of fresh herbs for dinner.",
    24,
    "Watch the light across your sill for a day. For a sunny spot, try basil, thyme and oregano in separate pots with drainage holes. Place them on saucers before watering.",
    "Keep the basil evenly moist and let the thyme and oregano dry a little between waterings. Turn the pots every few days and snip the tips for dinner."
  ]
];
const one = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const key = 'apw-saved';
let saved = new Set();
try { saved = new Set(JSON.parse(localStorage.getItem(key) || '[]')); } catch {}
const search = one('#search');
const field = search.querySelector('input');
const story = one('#story');
const filter = one('#filter');
const filters = all('.filters button');
const topic = new URLSearchParams(location.search).get('topic');
let section = filters.some(b => b.textContent === topic) ? topic : 'All';
const matches = (item, term) => item.join(' ').toLowerCase().includes(term.trim().toLowerCase());

function refresh() {
  one('.saved').classList.toggle('has', saved.size > 0);
  all('[data-save]').forEach(button => {
    const id = Number(button.dataset.save);
    button.setAttribute('aria-pressed', saved.has(id));
    if (button.closest('#story')) button.textContent = saved.has(id) ? 'Remove from saved' : 'Save guide';
    button.setAttribute('aria-label', (saved.has(id) ? 'Remove from saved: ' : 'Save ') + guides[id][3]);
  });
  if (!filter) return;
  filters.forEach(button => button.setAttribute('aria-pressed', button.textContent === section));
  let count = 0;
  all('.card').forEach(card => {
    const id = Number(card.dataset.id);
    const show = section === 'All' || section === guides[id][1] || (section === 'Saved' && saved.has(id));
    card.hidden = !show || !matches(guides[id],filter.value);
    if (!card.hidden) count++;
  });
  one('[role=status]').textContent = count ? count + (count === 1 ? ' guide' : ' guides') :
    section === 'Saved' && !saved.size ? 'No saved guides yet. Choose All and bookmark a guide to keep it here.' : 'No matches. Try another word or section.';
}
if (filter) {
  if (guides.some(item => item[2] === topic)) filter.value = topic;
  filter.addEventListener('input',refresh);
  filters.forEach(button => button.onclick = () => {
    section = button.textContent;
    filter.value = '';
    if (location.protocol !== 'file:') history.replaceState(null,'',section === 'All' ? 'explore.html' : '?topic=' + encodeURIComponent(section));
    refresh();
  });
}
refresh();

function results() {
  const box = search.querySelector('div');
  box.replaceChildren();
  guides.forEach((item,id) => {
    if (!matches(item,field.value)) return;
    const button = document.createElement('button');
    button.dataset.read = id;
    button.textContent = item[3];
    box.append(button);
  });
  if (!box.childElementCount) box.textContent = 'No guides found. Try “coast” or “salad”.';
}
field.oninput = results;
one('[data-search]').onclick = () => {
  field.value = '';
  results();
  search.showModal();
  field.focus();
};
one('[data-menu]').onclick = () => one('#menu').showModal();
all('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  };
});
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-save')) {
    const id = Number(button.dataset.save);
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    try { localStorage.setItem(key,JSON.stringify([...saved])); } catch {}
    refresh();
  }
  if (button.hasAttribute('data-read')) {
    const id = Number(button.dataset.read);
    const [image,category,tag,title,description,cost,first,last] = guides[id];
    story.querySelector('article').innerHTML = `<small>${category} / ${tag}</small><h2>${title}</h2><img src="./_assets/${image}.svg" alt=""><b>${description}</b><p>${first}</p><p>${last}</p><div class="actions"><button class="pill" data-save="${id}" aria-pressed="false"></button><b>$${cost} / ${category === 'Living' ? 'room' : 'person'}</b></div>`;
    refresh();
    story.showModal();
    story.scrollTop = 0;
  }
});

const tabs = all('[role=tab]');
let current = 0;
function selectTab(index,focus) {
  current = (index + tabs.length) % tabs.length;
  tabs.forEach((tab,i) => {
    tab.setAttribute('aria-selected',i === current);
    tab.tabIndex = i === current ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = i !== current;
  });
  if (focus) tabs[current].focus();
}
tabs.forEach((tab,i) => {
  tab.onclick = () => selectTab(i,false);
  tab.onkeydown = event => {
    const target = {ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[event.key];
    if (target !== undefined) {
      event.preventDefault();
      selectTab(target,true);
    }
  };
});
all('[data-step]').forEach(button => button.onclick = () => selectTab(current + Number(button.dataset.step),false));
const planner = one('#budget');
if (planner) {
  const select = planner.querySelector('select');
  const range = planner.querySelector('input');
  planner.oninput = () => {
    one('#unit').textContent = guides[select.selectedIndex][1] === 'Living' ? 'Rooms' : 'People';
    one('#qty').textContent = range.value;
    one('output').value = '$' + (select.value * range.value).toLocaleString('en-US');
  };
  planner.oninput();
  all('details').forEach(row => row.ontoggle = () => {
    if (row.open) all('details').forEach(other => { if (other !== row) other.open = false; });
  });
}
