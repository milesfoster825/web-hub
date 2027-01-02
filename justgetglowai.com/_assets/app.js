const stories = [
  {
    "id": "morning",
    "topic": "Morning rituals",
    "title": "A slower start: five small rituals for a brighter morning",
    "minutes": "10"
  },
  {
    "id": "space",
    "topic": "Home",
    "title": "The five-minute windowsill reset that changes a whole room",
    "minutes": "5"
  },
  {
    "id": "citrus",
    "topic": "Food",
    "title": "Orange, olive oil and a pinch of salt for a winter breakfast",
    "minutes": "8"
  },
  {
    "id": "quiet",
    "topic": "Evening",
    "title": "A softer landing at the end of a long workday",
    "minutes": "4"
  },
  {
    "id": "trail",
    "topic": "Outdoors",
    "title": "Take the scenic route: a neighborhood walk with fresh eyes",
    "minutes": "20"
  },
  {
    "id": "tea",
    "topic": "Morning rituals",
    "title": "How to turn the first cup of tea into a quiet pause",
    "minutes": "5"
  },
  {
    "id": "journal",
    "topic": "Reflection",
    "title": "Three journal prompts for a crowded mind",
    "minutes": "7"
  },
  {
    "id": "home",
    "topic": "Home",
    "title": "The little pleasure of arranging a single stem",
    "minutes": "6"
  },
  {
    "id": "read",
    "topic": "Evening",
    "title": "Finding a pocket of time to read before bed",
    "minutes": "12"
  },
  {
    "id": "break",
    "topic": "Reflection",
    "title": "A screen break you can fit between meetings",
    "minutes": "3"
  }
];
const first = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = first('#menu');
const toggle = first('#toggle');
function showMenu(open) {
  menu.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.onclick = () => showMenu(menu.hidden);
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    showMenu(false);
    toggle.focus();
  }
});

const dialog = first('dialog');
const query = first('input[type=search]');
const url = story => 'explore.html#' + story.id;
function row(story, label) {
  return `<a href="${url(story)}"><div><small>${label}</small>${story.title}</div><img src="./_assets/${story.id}.svg" alt=""></a>`;
}
function search() {
  const words = query.value.toLowerCase().trim().split(/\s+/);
  const hits = stories.filter(s => words.every(w =>
    `${s.title} ${s.topic} ${s.minutes} min ${s.id}`.toLowerCase().includes(w)
  ));
  first('dialog p').textContent = hits.length ? hits.length + (hits.length === 1 ? ' ritual' : ' rituals') : 'No matches. Try “home” or “morning”.';
  first('.results').innerHTML = hits.map(s => row(s, s.topic + ' · ' + s.minutes + ' min')).join('');
}
query.oninput = search;
all('#search, .find').forEach(button => button.onclick = () => {
  search();
  dialog.showModal();
  query.focus();
});
first('.results').onclick = () => dialog.close();

if (first('.hero')) {
  const slides = [0,4,6];
  let slide = 0;
  all('.arrows button').forEach((button, i) => button.onclick = () => {
    slide = (slide + (i ? 1 : -1) + slides.length) % slides.length;
    const story = stories[slides[slide]];
    first('.hero a').href = url(story);
    first('.hero img').src = './_assets/' + story.id + '.svg';
    first('h1').textContent = story.title;
    first('.caption small').textContent = story.topic.toUpperCase() + ' · ' + story.minutes + ' MIN';
  });
  const tabs = all('.tabs button');
  const latest = all('.items a');
  const picks = [4,6,9,2,7].map(i => latest[i]);
  tabs.forEach((button,index) => button.onclick = () => {
    tabs.forEach((b,i) => b.setAttribute('aria-pressed',String(i === index)));
    first('.items').replaceChildren(...(index ? picks : latest));
  });
  const minutes = first('#minutes');
  function plan() {
    const total = Number(minutes.value);
    const move = Math.round(total/2);
    const rest = Math.round(total/3);
    first('output').textContent = total + ' minutes';
    first('.plan').innerHTML = [move,rest,total-move-rest].map((n,i) =>
      `<a href="${url(stories[[4,5,6][i]])}"><strong>${n} min</strong>${['Walk','Pause','Write'][i]} ↗</a>`
    ).join('');
  }
  minutes.oninput = plan;
  plan();
  all('details').forEach(item => item.ontoggle = () => {
    if (item.open) all('details').filter(other => other !== item).forEach(other => other.open = false);
  });
}
