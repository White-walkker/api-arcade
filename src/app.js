'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const app = $('#app'),
  modal = $('#modal'),
  key = 'api-arcade-v1';
const esc = s => String(s).replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[c]);
const rich = s => esc(s).replace(/~(.*?)~/g, '<code>$1</code>');
const pad = i => String(i + 1).padStart(2, '0');
let saved = {},
  storage = true;
try {
  saved = JSON.parse(localStorage.getItem(key)) || {};
} catch {
  storage = false;
}
let done = new Set((Array.isArray(saved.done) ? saved.done : []).filter(i => story[i]));
let idx = Number.isInteger(saved.idx) && story[saved.idx] ? saved.idx : 0;
let sound = !!saved.sound,
  ctx,
  toastTimer,
  codeSample = '',
  mode = 'game',
  lastDialog = '',
  currentPopup = '';
const score = () => [...done].reduce((total, i) => total + story[i].xp, 0);
const maximum = story.reduce((t, m) => t + m.xp, 0);
function save() {
  try {
    localStorage.setItem(key, JSON.stringify({
      idx,
      done: [...done],
      sound
    }));
  } catch {
    storage = false;
  }
}
function newSession(i) {
  const state = {
    shop: newShop(),
    draft: {
      ...fresh(),
      ...(i === null ? {
        path: '/menu'
      } : story[i].start)
    },
    last: null,
    step: 0,
    win: false,
    run: [],
    pending: false,
    earned: false
  };
  return state;
}
let game = newSession(idx),
  lab = newSession(null);
const here = () => mode === 'play' ? lab : game;
const active = () => mode === 'game';
function toast(s) {
  const box = $('#toast');
  box.textContent = s;
  box.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('show'), 2600);
}
function blip(win = false) {
  if (!sound) return;
  try {
    ctx = ctx || new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      t = ctx.currentTime;
    osc.type = win ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(win ? 440 : 630, t);
    osc.frequency.exponentialRampToValueAtTime(win ? 1100 : 340, t + (win ? .16 : .08));
    gain.gain.setValueAtTime(.062, t);
    gain.gain.exponentialRampToValueAtTime(.0001, t + (win ? .34 : .12));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + .36);
  } catch {}
}
function celebrate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let layer = $('#sparkles');
  layer.innerHTML = '';
  for (let i = 0; i < 34; i++) {
    const bit = document.createElement('i');
    bit.style.cssText = `left:${Math.random() * 100}%;background:${['#c2a5ff', '#ffd470', '#59e9bd', '#ff8fcb'][i % 4]};animation-delay:${Math.random() * .32}s;--side:${Math.floor(Math.random() * 180 - 90)}px;`;
    layer.appendChild(bit);
  }
  setTimeout(() => layer.replaceChildren(), 2200);
}
function header() {
  $('#xp').innerHTML = pixel('star', 22) + score() + ' XP';
  $('#xp').setAttribute('aria-label', score() + ' XP, view progress');
  $('#sound').innerHTML = icon(sound ? 'sound' : 'mute', 21);
  $('#sound').setAttribute('aria-pressed', sound);
  $('#sound').setAttribute('aria-label', sound ? 'Mute sound effects' : 'Enable sound effects');
  $('#sound').title = sound ? 'Mute sound effects' : 'Enable sound effects';
  $$('nav a').forEach(a => a.id === 'n-' + mode ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
function mapList() {
  return `<div class="mapHead"><h2>${icon('map', 21)}Mission map</h2><span class="counter">${done.size}/10</span></div><div class="meter"><div style="width:${done.size * 10}%"></div></div>
 <div class="levels">${story.map((m, i) => `<button class="level${idx === i ? ' active' : ''}${done.has(i) ? ' passed' : ''}" data-mission="${i}" ${idx === i ? 'aria-current="step"' : ''} aria-label="Mission ${i + 1}. ${m.name}${done.has(i) ? ', complete' : ''}">
 ${pixel(m.sprite, 26)}<span>${m.name}</span>${done.has(i) ? icon('circle', 18) : idx === i ? icon('play', 15) : '<span class="ring"></span>'}
 </button>`).join('')}</div>`;
}
function sidebar() {
  return `<aside class="panel map">${mapList()}</aside>
 <button class="mobileMap panel" data-action="showmap">${icon('map')} Mission map <span class="counter">${done.size}/10</span>${icon('down')}</button>`;
}
function banner() {
  let m = story[idx];
  return `<section class="banner"><div class="scene"></div><div class="twinkle"></div><div class="intro">
 <div class="kicker">${active() ? `<span>MISSION ${pad(idx)}</span><b>${pixel('star', 18)}+${m.xp} XP</b>` : '<span>FREE PLAY</span>'}</div>
 <h1>${active() ? m.name : 'API playground'}</h1>
 <p>${active() ? rich(m.brief) : 'Try any request. Create an order, read it back by ID, then change it. This shop remembers changes until you reset it or reload.'}</p>
 </div></section>`;
}
function playSide() {
  return `<aside class="panel free"><h2>${icon('book')}Quick reference</h2><p>Use these paths on the practice server.</p>${routes()}<button class="quiet" data-action="reset">${icon('reset', 17)}Reset shop</button></aside>`;
}
const endpoints = [['GET', '/menu', 'All dishes, prices in INR'], ['GET', '/menu/2', 'One dish by ID'], ['GET', '/menu?veg=true', 'Filter vegetarian dishes'], ['GET', '/orders', 'List orders'], ['POST', '/orders', 'Create an order', '{"dish_id": 2, "quantity": 1}'], ['GET', '/orders/101', 'Read one order'], ['PATCH', '/orders/101', 'Change quantity', '{"quantity": 3}'], ['DELETE', '/orders/101', 'Cancel an order'], ['GET', '/staff', 'Staff summary', 'Authorization: Bearer chef-42']];
function routes() {
  return `<div class="routes">${endpoints.map(([m, p, desc], i) => `<button data-try="${i}"><span class="mono ${m}">${m}</span><code>${p}</code><small>${desc}</small></button>`).join('')}</div>`;
}
const hasBody = d => d.method === 'POST' || d.method === 'PATCH';
function tabs() {
  const d = here().draft;
  return ['params', 'headers', 'body'].map(name => {
    const num = name === 'body' ? d.body.trim() && hasBody(d) ? 1 : 0 : validPairs(d[name]).length;
    return `<button data-tab="${name}" aria-expanded="${d.panel === name}" class="tab ${d.panel === name ? 'selected' : ''}">${name[0].toUpperCase() + name.slice(1)}${num ? '<b>' + num + '</b>' : ''}</button>`;
  }).join('');
}
function editor() {
  const d = here().draft;
  return `<section class="panel request" aria-labelledby="reqLabel">
 <div class="sectionHead"><h2 id="reqLabel">${icon('send', 23)}Request builder</h2>
 ${active() ? `<button data-action="hint" class="quiet hint">${icon('bulb', 18)}Hint</button>` : `<button data-action="history" class="quiet">History (${lab.run.length})</button>`}</div>
 <div id="compose">
 <div class="methodBox"><button id="method" class="${d.method}" data-action="method" aria-expanded="false" aria-label="Method, ${d.method}">${d.method}${icon('down', 17)}</button><div id="methods" hidden class="popup"></div></div>
 <div class="urlBox"><span class="base">https://ramen.test</span><input spellcheck="false" id="path" aria-label="Endpoint path" placeholder="Choose endpoint" autocomplete="off" autocapitalize="off" value="${esc(d.path)}" maxlength="160"><button class="chevron" id="choose" aria-label="Choose endpoint" aria-expanded="false" data-action="paths">${icon('down', 18)}</button><div id="paths" hidden class="popup"></div></div>
 <button class="send primary" id="send" data-action="send">${icon('play', 17)}Send</button>
 </div>
 <div class="reqBottom"><div id="tabs">${tabs()}</div>
 <button class="python" data-action="python" title="See this request in Python">${icon('code', 19)}Python</button></div>
 <div class="extras"></div></section>`;
}
function updateExtras() {
  const d = here().draft,
    p = d.panel,
    box = $('.extras');
  $('#tabs').innerHTML = tabs();
  if (!p) {
    box.innerHTML = '';
    return;
  }
  if (p === 'body') {
    box.innerHTML = hasBody(d) ? `<div class="minirow"><label for="body">JSON body</label><span>Content-Type: application/json</span></div><textarea spellcheck="false" autocapitalize="off" id="body" maxlength="2500" placeholder='${d.method === 'POST' ? '{"dish_id": 1, "quantity": 1}' : '{"quantity": 3}'}'>${esc(d.body)}</textarea>` : `<p>${d.method} sends no body in this shop. Select POST or PATCH to send JSON.</p>`;
  } else {
    if (!d[p].length) d[p].push(['', '']);
    const h = p === 'headers';
    box.innerHTML = `<p>${h ? 'Use demo values only. Never enter real credentials.' : 'Add a filter to the URL. Leave the key blank to omit it.'}</p>
 ${d[p].map(([a, b], i) => `<div class="pair"><input aria-label="${h ? 'Header' : 'Parameter'} key ${i + 1}" data-key="${i}" placeholder="${h ? 'Header name' : 'Key'}" spellcheck="false" autocapitalize="off" maxlength="60" value="${esc(a)}"><input data-val="${i}" aria-label="${h ? 'Header' : 'Parameter'} value ${i + 1}" placeholder="Value" autocapitalize="off" spellcheck="false" maxlength="150" value="${esc(b)}"><button class="icon" data-remove="${i}" aria-label="Remove row ${i + 1}">${icon('close', 18)}</button></div>`).join('')}
 <div class="minirow"><button data-action="add" class="textlink">${icon('plus', 16)}Add ${h ? 'header' : 'param'}</button><code id="preview"></code></div>`;
    updatePreview();
  }
}
function updatePreview() {
  if ($('#preview')) $('#preview').textContent = parseRequest(here().draft).url;
}
function highlight(data) {
  return esc(JSON.stringify(data, null, 2)).replace(/(&quot;.*?&quot;)(:?)|(\b(?:true|false|null|\d+)\b)/g, (_, s, colon, num) => num ? `<span class="num">${num}</span>` : `<span class="${colon ? 'prop' : 'str'}">${s}</span>${colon}`);
}
function nextLabel() {
  if (done.size === story.length && idx === 9) return 'View results';
  return idx === 9 ? 'Resume missions' : 'Next mission';
}
function feedback(state) {
  const {
      last,
      win,
      earned
    } = state,
    {
      kind,
      res
    } = last;
  if (kind === 'error') return `<div class="feedback bad"><b>${res.status === 401 ? 'Check your access' : res.status === 404 ? 'Check the path' : res.status === 405 ? 'Check the method' : 'Check the request'}</b>${esc(res.data.error)}</div>`;
  if (!active()) return '';
  if (kind === 'win' && win) return `<div class="feedback good"><div><b>${icon('circle', 18)}Mission complete${earned ? ' · +' + story[idx].xp + ' XP' : ''}</b>${story[idx].win}</div>
 <div class="successNav"><button class="primary" data-action="next">${nextLabel()}</button>${idx === 9 ? '<button class="quiet" data-action="pipeline">Python lab</button>' : ''}</div></div>`;
  if (kind === 'choice') return `<div class="feedback"><b>Turn this JSON into a Python value</b>Python stored the response as <code>receipt</code>. Which expression gives you the dish name?
 <div class="options">${['receipt["name"]', 'receipt["item"]["name"]', 'receipt["item"][0]'].map((s, i) => `<button data-answer="${i}" class="quiet mono">${esc(s)}</button>`).join('')}</div><div class="micro" id="quiznote" role="status"></div></div>`;
  if (kind === 'filtered') return `<div class="feedback"><b>Step 1 complete · Compare prices</b>Read the two dishes below. Create an order for three of the cheaper dish using its ID. The filter has been cleared for the next request.</div>`;
  if (kind === 'bill') return `<div class="feedback"><b>Step 2 complete · Check the bill</b>What is the total in rupees for all three portions?
 <form class="options" id="bill"><input type="text" inputmode="numeric" placeholder="Total in ₹" aria-label="Order total in rupees" maxlength="12" required><button type="submit" class="primary">Check total</button></form><div id="quiznote" role="status"></div></div>`;
  return `<div class="feedback"><b>The server accepted that request</b>${idx === 9 && state.step ? 'Use POST /orders to order three portions of the least expensive vegetarian dish.' : missed[idx]}</div>`;
}
function response() {
  const state = here(),
    last = state.last;
  let status = '',
    content = '';
  if (state.pending) {
    content = '<div class="empty"><div class="loader"></div>Waiting for the shop…</div>';
  } else if (!last) {
    content = `<div class="empty">${sleeper}<strong>Waiting for a request</strong><p>Hit <b>Send</b> to see the API response here.</p></div>`;
  } else {
    const {
      req,
      res
    } = last;
    status = `<span class="tag ${res.status < 300 ? 'ok' : 'err'}">${res.status} ${statuses[res.status]}</span>`;
    content = `${feedback(state)}<div class="resultbar"><span class="mono"><b class="${req.method}">${req.method}</b> ${esc(req.url)}</span>${res.data !== null ? `<button class="textlink" data-action="copyjson">${icon('copy', 16)}Copy JSON</button>` : ''}</div>
 ${res.data === null ? '<p class="nobody">The response body is empty.</p>' : `<pre class="json" tabindex="0">${highlight(res.data)}</pre>`}`;
  }
  return `<div class="sectionHead"><h2>${icon('braces', 21)}Response</h2>${status || '<span class="sim"><i></i>Simulated API</span>'}</div>${content}`;
}
function render() {
  closePopup();
  header();
  if (mode === 'guide') {
    app.className = 'wrap reading';
    app.innerHTML = guide();
    return;
  }
  app.className = 'wrap layout' + (active() ? '' : ' freeplay');
  app.innerHTML = `${active() ? sidebar() : playSide()}<div class="workspace">${banner()}
 ${active() && idx === 9 ? `<div class="steps">${['Filter menu', 'Place order', 'Read total'].map((label, i) => `<span class="${game.win || i < game.step ? 'complete' : game.step === i ? 'now' : ''}">${game.win || game.step > i ? icon('tick', 16) : i + 1 + ' •'} ${label}</span>`).join('')}</div>` : ''}
 ${editor()}<section class="panel response" aria-live="polite" aria-label="Response">${response()}</section>
 <div class="bottomBar"><button class="textlink" data-action="help">${icon('help', 16)}How to play</button><button class="textlink" data-action="reset">${icon('reset', 16)}Reset ${active() ? 'mission' : 'shop'}</button></div>
 </div>`;
  updateExtras();
}
function switchPage() {
  modal.close();
  mode = location.hash === '#playground' ? 'play' : location.hash === '#guide' ? 'guide' : 'game';
  render();
  window.scrollTo(0, 0);
}
function selectMission(i) {
  modal.close();
  idx = i;
  game = newSession(i);
  save();
  if (!active()) location.hash = 'missions';else {
    render();
    window.scrollTo(0, 0);
  }
}
function closePopup() {
  if (currentPopup) {
    const box = $('#' + currentPopup);
    if (box) {
      box.hidden = true;
      $(currentPopup === 'paths' ? '#choose' : '#method').setAttribute('aria-expanded', 'false');
    }
    currentPopup = '';
  }
}
function popup(name) {
  const prev = currentPopup;
  closePopup();
  if (prev === name) return;
  currentPopup = name;
  const box = $('#' + name);
  if (name === 'methods') box.innerHTML = Object.entries(methods).map(([method, action]) => `<button data-method="${method}"><b class="mono ${method}">${method}</b>${action}</button>`).join('');else {
    const opts = [['/menu', 'All dishes'], ['/menu/2', 'One dish'], ['/orders', 'Order queue'], ...here().shop.orders.slice(-5).map(o => ['/orders/' + o.id, 'Order #' + o.id]), ['/staff', 'Staff summary']];
    box.innerHTML = opts.map(([a, b]) => `<button data-path="${a}"><code>${a}</code>${b}</button>`).join('');
  }
  box.hidden = false;
  $(name === 'paths' ? '#choose' : '#method').setAttribute('aria-expanded', 'true');
  if (document.activeElement !== $('#path')) box.querySelector('button').focus();
}
function finish(s) {
  s.win = true;
  s.last.kind = 'win';
  s.earned = !done.has(idx);
  done.add(idx);
  save();
  blip(true);
  celebrate();
}
function scrollFeedback() {
  const box = $('.response');
  if (!box) return;
  const top = box.getBoundingClientRect().top;
  if (top > window.innerHeight - 255 || top < 0) box.scrollIntoView({
    block: 'start',
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  });
}
function send() {
  const s = here(),
    d = s.draft;
  if (s.pending) return;
  closePopup();
  if (!d.path.trim()) {
    toast('Choose an endpoint or type a path first.');
    $('#path').focus();
    popup('paths');
    return;
  }
  if (/^https?:\/\//i.test(d.path.trim())) {
    toast('Enter just a path, such as /menu.');
    $('#path').focus();
    return;
  }
  const req = parseRequest(d),
    res = simulate(s.shop, req);
  const kind = active() ? judge(idx, s.step, req, res) : res.status >= 400 ? 'error' : 'sandbox';
  s.last = {
    req,
    res,
    kind
  };
  s.win = false;
  if (!active()) {
    lab.run.unshift({
      draft: JSON.parse(JSON.stringify(d)),
      req,
      res
    });
    lab.run = lab.run.slice(0, 25);
  }
  if (kind === 'filtered') {
    s.step = 1;
    s.draft = {
      ...fresh(),
      path: '/orders'
    };
  } else if (kind === 'bill') s.step = 2;else if (active() && idx === 9 && s.step === 2) s.step = 1;else if (kind === 'win') finish(s);
  if (kind !== 'win') blip();
  s.pending = true;
  $('.response').innerHTML = response();
  $('#send').disabled = true;
  setTimeout(() => {
    s.pending = false;
    if (s !== here() || mode === 'guide') return;
    if (kind === 'filtered' || kind === 'bill' || kind === 'win' || !active() || idx === 9) render();else {
      $('.response').innerHTML = response();
      $('#send').disabled = false;
    }
    scrollFeedback();
  }, 230);
}
function answer(ok, wrong) {
  if (ok) {
    finish(game);
    render();
    scrollFeedback();
  } else $('#quiznote').textContent = wrong;
}
function loadSample(i) {
  const [method, path,, sample] = endpoints[i],
    isAuth = path === '/staff';
  lab.draft = {
    ...fresh(),
    path,
    method,
    ...(isAuth ? {
      headers: [['Authorization', 'Bearer chef-42']],
      panel: 'headers'
    } : sample ? {
      body: sample,
      panel: 'body'
    } : {})
  };
  lab.last = null;
  if (mode !== 'play') location.hash = 'playground';else {
    render();
    $('.request').scrollIntoView({
      block: 'nearest'
    });
  }
}
function guide() {
  return `<div class="guideTitle"><div><small>API ARCADE</small><h1>Field guide</h1></div>
 <button class="primary" data-action="pipeline">${icon('code')}Python lab</button></div>
 <div class="guideGrid"><div>
 <section class="panel"><h2>${icon('book')}What is an API?</h2>
 <p>An <strong>application programming interface</strong> is an agreed way for two programs to work together. A web API tells your app what it can ask a server to do and what it will get back.</p>
 <div class="flow"><div>${icon('terminal', 26)}<b>Your app</b></div><span><code>GET /menu</code><i></i><code>200 + JSON</code></span><div>${pixel('bowl', 31)}<b>Shop server</b></div></div>
 <p>When you tap a dish in a delivery app, the app might ask for <code>GET /menu/2</code>. The server sends the dish’s name and price. The app decides how to display them.</p>
 <h3>Read a request</h3>
 <div class="sample mono"><span class="GET">GET</span> <span>https://ramen.test</span><b>/menu</b><em>?veg=true</em></div>
 <dl><dt>Method</dt><dd>What to do. <code>GET</code> reads, <code>POST</code> creates here, <code>PATCH</code> updates some fields and <code>DELETE</code> removes.</dd>
 <dt>Base URL</dt><dd>Where the service lives. The game uses the fictional host <code>ramen.test</code>.</dd>
 <dt>Endpoint</dt><dd>The address for a resource. At this shop, <code>/menu</code> is a list and <code>/menu/2</code> identifies one item.</dd>
 <dt>Params</dt><dd>Options after <code>?</code>. The query <code>veg=true</code> asks this API for vegetarian dishes.</dd>
 <dt>Headers</dt><dd>Extra information such as a format or demo access token. <code>Content-Type: application/json</code> means the request body contains JSON.</dd>
 <dt>Body</dt><dd>Data sent with a request. For example, <code>{"dish_id": 2, "quantity": 1}</code> orders one bowl.</dd></dl>
 </section>
 <section class="panel"><h2>${icon('braces')}Read a response</h2>
 <p>A status code tells you how the request went. The body may contain data or an error message. JSON is a text format for exchanging data. Python turns an object into a dictionary and an array into a list.</p>
 <div class="sample mono">[{"id": 2, "name": "Miso ramen"}]</div>
 <p>Call the decoded list <code>menu</code>. Use <code>menu[0]</code> for the first dish and <code>menu[0]["name"]</code> for its name. Python starts counting at zero.</p>
 <dl>${[['200', 'Success. Read the response body.'], ['201', 'Created. Look for the new ID.'], ['204', 'Success with no body. Skip JSON decoding.'], ['400', 'Bad request. Check syntax and query parameters.'], ['401', 'Missing or invalid credentials. Check the authorization header.'], ['403', 'Access denied. Check your permissions.'], ['404', 'No match. Check the path or record ID.'], ['405', 'That method is unavailable on this path.'], ['422', 'Check field names, types and allowed values.'], ['429', 'Too many requests. Respect Retry-After if present.'], ['5xx', 'Server error. For reads, wait before retrying. Check whether an order was created before resending it.']].map(([k, v]) => `<dt><code>${k}</code></dt><dd>${v}</dd>`).join('')}</dl></section>
 <section class="panel"><h2>${icon('code')}Try a live API</h2>
 <p>Take the same GET request pattern to GitHub. This Python exercise reads the public profile of <code>octocat</code>. It needs internet access and runs only when you start the downloaded file.</p>
 <p><strong>Your challenge</strong> &nbsp; Run <code>python3 github_profile.py</code>. Change the username to yours, then add a line to print the follower count. Find the field in the <a class="external" target="_blank" rel="noopener noreferrer" href="https://docs.github.com/en/rest/users/users#get-a-user">GitHub API documentation</a>.</p>
 <div class="dialogActions"><button class="primary" data-action="publicdemo">${icon('download', 17)}Get Python exercise</button></div>
 <details><summary>Read the script</summary><pre class="sample github" tabindex="0">${esc(liveExample)}</pre></details>
 <details><summary>Check the extra line</summary><p>Inside the <code>with</code> block, add <code>print("Followers", profile["followers"])</code> after the other print statements.</p></details></section>
 <section class="panel"><h2>${icon('spark')}Use APIs in a project</h2>
 <p><b>Job alerts.</b> Read vacancies from a jobs API. Use the documented location filter, follow the next page, remove duplicate IDs and save matching titles to a CSV.</p>
 <p><b>Data pipelines.</b> Read yesterday’s orders, check that each record has an ID and a price, then load the rows into a database. Keep the last successful run time.</p>
 <p><b>AI agents.</b> Give the agent a function that looks up stock using a product ID. Validate the result before the agent reports availability.</p>
 <h3>Try a new service</h3><p>Find its documentation. Check the base URL, method, required fields, authentication and limits. Start with a small read request. Set a timeout, handle error codes and inspect a sample response before writing your loop.</p>
 <button data-action="pipeline" class="primary">${icon('code')}Try two calls in Python</button></section>
 </div>
 <aside><section class="panel"><h2>${icon('send')}Shop endpoints</h2><p>Select an example to load it in the playground.</p>${routes()}</section>
 <section class="panel"><h2>${icon('target')}Practice challenge</h2><p>Order a single portion of dish 1. Use the returned ID to double the quantity. Read the updated order back, then delete it.</p><a href="#playground" class="quiet">Open playground</a></section></aside>
 </div>`;
}
function dialog(title, body, name = '') {
  closePopup();
  lastDialog = name;
  modal.innerHTML = `<div class="dialogHeader"><h2 id="dialogtitle">${title}</h2><button class="icon" data-action="close" aria-label="Close">${icon('close', 23)}</button></div><div class="dialogBody">${body}</div>`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function pythonModal(pipeline = false) {
  const req = parseRequest(here().draft);
  if (!pipeline && !req.path) {
    req.path = '/menu';
    req.url = '/menu' + (req.query.size ? '?' + req.query.toString() : '');
  }
  codeSample = pipeline ? dinner : scriptBody(req);
  dialog(`${icon('code', 24)}${pipeline ? 'Python lab' : 'Your request in Python'}`, `
 <p>${pipeline ? 'Find the cheapest vegetarian dish, order three portions and print the total. Try changing the quantity in the script.' : !here().draft.path ? 'This example uses /menu. Choose a path to see a different request.' : 'Here is the current request. The downloadable script defines base and starts a temporary shop on your computer.'}</p>
 <pre tabindex="0" class="sample py">${esc('import json\nfrom urllib.request import Request, urlopen\n\n' + codeSample)}</pre>
 <div class="dialogActions"><button class="primary" data-action="download">${icon('download', 17)}Download .py</button><button class="quiet" data-action="copycode">${icon('copy', 16)}Copy full script</button></div>
 <h3>Run on your computer</h3>
 <p>Save the file. In a terminal, open the folder where you saved it and run <code>python3 ramen_lab.py</code>. On Windows, use <code>py ramen_lab.py</code>. Only Python 3 is needed.</p>
 <p>Each run starts with order 101 and a fresh menu. Practice changes from the browser stay in the browser. Edit the <code>run()</code> function to try another request.</p>
 <details><summary>How the Python works</summary><p><code>Request</code> sets the method, URL and optional headers. <code>urlopen</code> sends the request and waits up to five seconds for network operations. <code>json.load</code> decodes a response. <code>json.dumps</code> turns a Python object into text for a request body. The full script catches HTTP errors so you can read their messages.</p></details>`, 'python');
}
function stats() {
  const wins = done.size;
  dialog(`${pixel('trophy', 27)} ${wins === 10 ? 'Shop mastered!' : 'Your progress'}`, `<div class="scoreLine">${pixel('star', 30)}${score()} / ${maximum} XP</div><div class="meter"><div style="width:${wins * 10}%"></div></div><p>${wins} of 10 missions complete. ${wins === 10 ? 'You can build requests, read JSON and troubleshoot responses. Run the Python lab to practice the same workflow with real HTTP.' : 'Each mission awards XP once. Replay any mission for practice.'}</p>
 <p>${storage ? 'Completed missions and XP are saved in this browser.' : 'Storage is unavailable. Progress only lasts until this page closes.'} Each mission starts with its own practice shop.</p>
 <div class="dialogActions">${wins < 10 ? '<button class="primary" data-mission="' + story.findIndex((_, i) => !done.has(i)) + '">Resume missions</button>' : '<button class="primary" data-action="pipeline">Python lab</button>'}<button class="quiet" data-action="confirm">Reset progress</button></div>`);
}
async function copy(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = 'Copied';
    setTimeout(() => {
      if (btn.isConnected) btn.innerHTML = btn.dataset.action === 'copyjson' ? icon('copy', 16) + 'Copy JSON' : icon('copy', 16) + 'Copy full script';
    }, 1600);
  } catch {
    dialog('Copy manually', `<p>Select the text below and copy it.</p><textarea id="manual" readonly>${esc(text)}</textarea>`);
    $('#manual').select();
  }
}
function act(a, btn) {
  switch (a) {
    case 'method':
      popup('methods');
      break;
    case 'paths':
      popup('paths');
      break;
    case 'send':
      send();
      break;
    case 'close':
      modal.close();
      break;
    case 'hint':
      dialog(icon('bulb') + 'Mission hint', `<p>${story[idx].hint}</p><details><summary>Show me the steps</summary><p>${story[idx].solution}</p></details><button class="primary" data-action="close">Try it</button>`);
      break;
    case 'add':
      {
        const d = here().draft;
        d[d.panel].push(['', '']);
        updateExtras();
        $$('[data-key]').at(-1).focus();
        break;
      }
    case 'showmap':
      dialog('Choose a mission', mapList(), 'map');
      break;
    case 'next':
      if (done.size === 10 && idx === 9) stats();else selectMission(idx < 9 ? idx + 1 : story.findIndex((_, i) => !done.has(i)));
      break;
    case 'python':
      pythonModal();
      break;
    case 'pipeline':
      pythonModal(true);
      break;
    case 'publicdemo':
      downloadPython(liveExample, true);
      break;
    case 'stats':
      stats();
      break;
    case 'download':
      downloadPython(codeSample);
      break;
    case 'copycode':
      copy(fullScript(codeSample), btn);
      break;
    case 'copyjson':
      copy(JSON.stringify(here().last.res.data, null, 2), btn);
      break;
    case 'sound':
      sound = !sound;
      save();
      header();
      blip();
      toast(sound ? 'Sound effects on' : 'Sound effects off');
      break;
    case 'reset':
      if (active()) selectMission(idx);else {
        lab = newSession(null);
        render();
      }
      toast(active() ? 'Mission restarted. XP kept.' : 'Fresh shop ready.');
      break;
    case 'confirm':
      dialog('Reset all progress?', `<p>This removes the completion marks and XP for all ten missions in this browser.</p><div class="dialogActions"><button class="quiet" data-action="close">Keep progress</button><button class="primary" data-action="clear">Reset all</button></div>`);
      break;
    case 'clear':
      done.clear();
      selectMission(0);
      break;
    case 'history':
      dialog('Request history', lab.run.length ? `<p>Choose a recent request to load it again. Press Send to run it.</p><div class="history">${lab.run.map(({
        req,
        res
      }, i) => `<button data-restore="${i}"><b class="${req.method}">${req.method}</b>${esc(req.url)}<span>${res.status}</span></button>`).join('')}</div>` : '<p>Send a request to start your history. This list keeps the latest 25 playground requests until reset or reload.</p>');
      break;
    case 'help':
      dialog(icon('pad', 23) + 'How to play', `<p>You’re building the ordering app for Chef Mochi’s ramen shop. A web API is a set of rules for asking another program for data or an action.</p>
 <ol><li><b>Read the mission.</b> Start with the menu. The <code>GET</code> method means read.</li><li><b>Choose an endpoint.</b> The path after the shop’s address picks a resource. Try <code>/menu</code>.</li><li><b>Press Send.</b> Look at the status and JSON that come back. If you get stuck, open Hint. You can retry without losing XP.</li></ol>
 <p>All game requests are simulated. Mission shops reset independently. Use the playground to keep changes across calls, or choose Python to run a local version.</p><div class="dialogActions"><button class="primary" data-action="close">Got it</button><a href="#guide" class="quiet" data-action="close">Field guide</a></div>`);
      break;
  }
}
document.addEventListener('click', e => {
  const el = e.target.closest('button,a');
  if (currentPopup === 'methods' && !e.target.closest('.methodBox') || currentPopup === 'paths' && !e.target.closest('.urlBox')) closePopup();
  if (e.target.id === 'path') {
    if (!currentPopup) popup('paths');else closePopup();
    return;
  }
  if (!el) return;
  const x = el.dataset,
    d = here().draft;
  if (x.action) act(x.action, el);
  if (x.mission !== undefined) selectMission(+x.mission);
  if (x.method) {
    d.method = x.method;
    closePopup();
    if (hasBody(d)) d.panel = 'body';else if (d.panel === 'body') d.panel = '';
    $('.request').outerHTML = editor();
    updateExtras();
    $('#method').focus({
      preventScroll: true
    });
  }
  if (x.path) {
    d.path = x.path;
    $('#path').value = d.path;
    closePopup();
    updatePreview();
    $('#path').focus({
      preventScroll: true
    });
    $('#path').setSelectionRange(d.path.length, d.path.length);
  }
  if (x.tab) {
    d.panel = d.panel === x.tab ? '' : x.tab;
    updateExtras();
    if (d.panel) document.querySelector('[data-tab="' + x.tab + '"]').focus({
      preventScroll: true
    });
  }
  if (x.remove !== undefined) {
    d[d.panel].splice(+x.remove, 1);
    updateExtras();
  }
  if (x.try !== undefined) loadSample(+x.try);
  if (x.answer !== undefined) answer(x.answer === '1', x.answer === '0' ? 'Look one level deeper. The receipt has an item key, and the name is inside that object.' : 'The item is a dictionary, so use a named key to access its fields.');
  if (x.restore !== undefined) {
    lab.draft = JSON.parse(JSON.stringify(lab.run[+x.restore].draft));
    modal.close();
    lab.last = null;
    render();
  }
});
document.addEventListener('input', e => {
  const el = e.target,
    x = el.dataset,
    d = here().draft;
  if (el.id === 'path') {
    d.path = el.value;
    closePopup();
  }
  if (el.id === 'body') d.body = el.value;
  if (x.key !== undefined) d[d.panel][+x.key][0] = el.value;
  if (x.val !== undefined) d[d.panel][+x.val][1] = el.value;
  if ($('#tabs')) {
    $('#tabs').innerHTML = tabs();
    updatePreview();
  }
});
document.addEventListener('keydown', e => {
  if (modal.open) return;
  if (currentPopup) {
    const items = $$('#' + currentPopup + ' button'),
      i = items.indexOf(document.activeElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      let dest = currentPopup === 'paths' ? '#path' : '#method';
      closePopup();
      $(dest).focus();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
      return;
    }
  }
  if (e.key === 'ArrowDown' && e.target.id === 'path') {
    e.preventDefault();
    popup('paths');
    $('#paths button').focus();
  }
  if (e.key === 'Enter' && (e.target.id === 'path' || e.target.closest('.pair input') || (e.ctrlKey || e.metaKey) && e.target.id === 'body')) {
    e.preventDefault();
    send();
  }
});
document.addEventListener('focusin', e => {
  if (currentPopup === 'methods' && !e.target.closest('.methodBox') || currentPopup === 'paths' && !e.target.closest('.urlBox')) closePopup();
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'bill') return;
  e.preventDefault();
  const raw = e.target.querySelector('input').value.trim().replace(/^₹\s*/, '');
  answer(Number(raw) === game.last.res.data.total, 'Check total in the JSON below. The price field is for a single portion.');
});
modal.addEventListener('click', e => {
  if (e.target === modal && e.target.getBoundingClientRect) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
  }
});
window.addEventListener('hashchange', switchPage);
$$('[data-i]').forEach(el => el.outerHTML = icon(el.dataset.i, 21));
switchPage();
