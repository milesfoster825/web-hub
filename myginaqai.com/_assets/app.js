'use strict';
const $ = selector => document.querySelector(selector);
const menu = $('#menu'), drawer = $('#drawer');
function toggleMenu(open) {
  drawer.hidden = !open;
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggleMenu(drawer.hidden);
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !drawer.hidden) {
    toggleMenu(false);
    menu.focus();
  }
});

const key = 'myginaq-saved';
let saved = new Set();
try {
  saved = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
} catch {}
const input = $('input[type=search]');
const modal = $('dialog');
let category = 'All';
let filter = () => {};
if (input) {
  const params = new URLSearchParams(location.search);
  const buttons = [...document.querySelectorAll('.filters button')];
  const grid = $('.grid');
  const featured = [...document.querySelectorAll('.lead article')].map(card => card.cloneNode(true));
  grid.prepend(...featured);
  const recipes = [...grid.children].map(card => ({
    card,
    terms: (card.querySelector('h2').textContent + ' ' + [...card.querySelector('template').content.querySelectorAll('li[data-q]')].map(li => li.textContent).join(' ')).toLowerCase()
  }));
  filter = () => {
    const query = input.value.trim().toLowerCase();
    const active = query || category !== 'All';
    let count = 0;
    for (const {card, terms} of recipes) {
      const match = category === 'Saved' ? saved.has(card.dataset.id) :
        category === 'All' || category === card.dataset.category;
      card.hidden = !match || !terms.includes(query) || (!active && featured.includes(card));
      if (!card.hidden) count++;
    }
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.textContent === category));
    $('#results').textContent = !active ? '' : count ? count + (count === 1 ? ' recipe' : ' recipes') :
      category === 'Saved' && !saved.size ? 'Open a recipe and save it to see it here.' : 'No matches. Try another ingredient or category.';
  };
  buttons.forEach(button => {
    button.onclick = () => {
      category = button.textContent;
      if (category === 'All') input.value = '';
      filter();
    };
  });
  input.oninput = filter;
  category = buttons.find(button => button.textContent === params.get('category'))?.textContent || 'All';
  if (params.has('search')) input.focus();
  if (category !== 'All') $('h1').textContent = 'Recipe Directory';
  filter();
  document.querySelectorAll('article button').forEach(button => {
    button.onclick = () => openRecipe(button.closest('article'));
  });
}

function quantity(raw, ratio, metric) {
  const [amount, unit] = raw.split(' ').slice(metric ? 2 : 0);
  const value = Number(amount) * ratio;
  const fraction = {0:'',1:'⅛',2:'¼',3:'⅜',4:'½',5:'⅝',6:'¾',7:'⅞'};
  const display = !metric && Number.isInteger(value * 8) ?
    (Math.floor(value) || '') + fraction[(value * 8) % 8] : Number(value.toFixed(2));
  return display + (unit === '-' ? '' : ' ' + unit);
}
function openRecipe(card) {
  const {id, serves} = card.dataset;
  let portions = Number(serves);
  const detail = $('#detail');
  detail.innerHTML = card.querySelector('img').outerHTML + '<div class="inside"><h2 id="dish"></h2>' +
    '<p></p><div class="controls">Servings <button aria-label="Decrease servings">−</button><output></output><button aria-label="Increase servings">+</button>' +
    '<select aria-label="Units"><option>US Imperial</option><option>Metric</option></select></div>' +
    '<div class="actions"><button id="save"></button><button id="copy">Copy ingredients</button><button id="print">Print</button></div>' +
    '<span id="notice" role="status"></span><h3>Ingredients</h3></div>';
  $('#dish').textContent = card.querySelector('h2').textContent;
  $('.inside p').textContent = card.querySelector('.meta').textContent.split('•')[0] + ' · ' + card.querySelector('p').textContent;
  $('.inside').append(card.querySelector('template').content.cloneNode(true));
  const rows = [...detail.querySelectorAll('li[data-q]')].map(li => [li,li.textContent]);
  const [minus, plus] = detail.querySelectorAll('.controls button');
  const units = $('select'), notice = $('#notice'), save = $('#save');
  function update() {
    notice.textContent = '';
    $('output').textContent = portions;
    minus.disabled = portions <= 1;
    plus.disabled = portions >= 24;
    for (const [li,name] of rows) {
      li.textContent = quantity(li.dataset.q, portions / serves, units.selectedIndex) + ' ' + name;
    }
  }
  minus.onclick = () => { portions--; update(); };
  plus.onclick = () => { portions++; update(); };
  units.onchange = update;
  function labelSave() {
    save.textContent = saved.has(id) ? '✓ Saved to favorites' : 'Save to favorites';
    save.setAttribute('aria-pressed', String(saved.has(id)));
  }
  save.onclick = () => {
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    notice.textContent = '';
    try {
      localStorage.setItem(key,JSON.stringify([...saved]));
    } catch {
      notice.textContent = 'Storage unavailable. Changes apply to this page only.';
    }
    labelSave();
    filter();
  };
  $('#copy').onclick = async () => {
    const list = rows.map(([li]) => li.textContent).join('\n');
    try {
      await navigator.clipboard.writeText(list);
      notice.textContent = '✓ Ingredients copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(detail.querySelector('ul'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      if (copied) selection.removeAllRanges();
      notice.textContent = copied ? '✓ Ingredients copied' : 'Ingredients selected. Use your device’s Copy command.';
    }
  };
  $('#print').onclick = () => window.print();
  labelSave();
  update();
  modal.showModal();
  modal.scrollTop = 0;
}
$('#close').onclick = () => modal.close();
modal.onclick = event => {
  if (event.target === modal) modal.close();
};
