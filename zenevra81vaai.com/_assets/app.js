const $ = selector => document.querySelector(selector);
const menu = $('#menu');
menu.onclick = () => menu.setAttribute('aria-expanded', $('#links').classList.toggle('show'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    $('#links').classList.remove('show');
    menu.setAttribute('aria-expanded', 'false');
    if ($('#suggest')) $('#suggest').hidden = true;
  }
});
let saved = new Set();
const key = 'zv-jan27';
try { saved = new Set(JSON.parse(localStorage.getItem(key) || '[]')); } catch {}
$('#count').textContent = saved.size;
if ($('form')) {
  const params = new URLSearchParams(location.search);
  const city = $('select'), query = $('input[type=search]'), suggest = $('#suggest');
  const cards = [...document.querySelectorAll('article')];
  const tabs = [...document.querySelectorAll('[data-tab]')];
  let tab = params.has('saved') ? 3 : 0;
  query.value = params.get('q') || '';
  city.value = params.get('city') || '';
  if (!city.value) city.selectedIndex = 0;
  const jump = id => $(id).scrollIntoView({block:'start'});
  function filter(show = false) {
    const terms = query.value.toLowerCase().trim().split(/\s+/);
    tabs.forEach((button,i) => button.setAttribute('aria-pressed', tab === i));
    let total = 0;
    for (const card of cards) {
      const d = card.dataset, liked = saved.has(d.id);
      card.querySelector('.save').setAttribute('aria-pressed', liked);
      const text = (card.textContent + ' ' + d.category + ' ' + d.description).toLowerCase();
      const matchesTab = [true,/Sat|Sun/.test(card.querySelector('small').textContent),d.price === '0',liked][tab];
      card.hidden = !matchesTab || (city.value && city.value !== d.city) || !terms.every(term => text.includes(term));
      if (!card.hidden) total++;
    }
    const label = total ? total + (total === 1 ? ' event' : ' events') : tab === 3 && !saved.size ? 'Tap a heart to save an event.' : 'No matches. Try another city or search.';
    $('#status').textContent = label + (total && query.value.trim() ? ' for “' + query.value.trim() + '”' : '') + (total && city.value ? ' in ' + city.value : '');
    $('#reset').hidden = !(query.value || city.value || tab);
    suggest.hidden = !show;
    suggest.replaceChildren();
    if (show) {
      const link = document.createElement('button');
      link.textContent = total ? 'View ' + label + ' →' : label + ' Clear filters';
      link.onclick = () => total ? submit() : $('#reset').click();
      suggest.append(link);
    }
  }
  function submit() {
    filter();
    query.blur();
    jump('#events');
  }
  $('form').onsubmit = e => { e.preventDefault(); submit(); };
  query.oninput = () => filter(true);
  city.onchange = () => filter(true);
  document.addEventListener('click', e => {
    if (!e.target.closest('.finder')) suggest.hidden = true;
  });
  tabs.forEach((button,i) => button.onclick = () => { tab = i; filter(); });
  $('#reset').onclick = () => { city.value = query.value = ''; tab = 0; filter(); };
  document.querySelectorAll('[data-q]').forEach(button => button.onclick = () => {
    tab = button.dataset.q === 'Free' ? 2 : 0;
    query.value = tab ? '' : button.dataset.q;
    submit();
  });
  const inputs = [...document.querySelectorAll('#planner input')];
  function estimate() {
    const [n,...amounts] = inputs.map(el => Math.max(0,Number(el.value)));
    const people = Math.min(100, Math.max(1, Math.floor(n)));
    const price = amounts.reduce((a,b) => a+b,0);
    $('output').textContent = '€' + price.toFixed(2) + ' per person · €' + (price*people).toFixed(2) + ' total';
  }
  inputs.forEach(input => {
    input.oninput = estimate;
    input.onchange = () => {
      input.value = input === inputs[0] ? Math.min(100,Math.max(1,Math.floor(input.value))) : Math.max(0,Number(input.value));
      estimate();
    };
  });
  const dialog = $('dialog');
  $('.close').onclick = () => dialog.close();
  cards.forEach(card => {
    const d = card.dataset;
    card.querySelector('.save').onclick = () => {
      if (saved.has(d.id)) saved.delete(d.id);
      else saved.add(d.id);
      try { localStorage.setItem(key,JSON.stringify([...saved])); } catch {}
      $('#count').textContent = saved.size;
      filter();
    };
    card.querySelector('.open').onclick = () => {
      const detail = $('#detail');
      detail.style.setProperty('--photo',card.style.getPropertyValue('--photo'));
      detail.innerHTML = card.querySelector('.open').innerHTML;
      detail.querySelector('strong').id = 'detailTitle';
      const p = document.createElement('p'), button = document.createElement('button');
      p.textContent = d.description + ' Illustrative outing · January 2027.';
      button.textContent = 'Estimate my budget';
      button.onclick = () => {
        inputs[1].value = d.price;
        estimate();
        dialog.close();
        jump('#planner');
      };
      detail.append(p,button);
      dialog.showModal();
    };
  });
  filter();
  estimate();
}
