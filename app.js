'use strict';
/* Spot the Fib. The host's browser is the game server (PeerJS, peer to peer).
   Players join with a code. Everything is static files, so GitHub Pages can serve it. */

const PREFIX = 'spot-the-fib-';
const MAX_PLAYERS = 20;
const ROUND_SECS = 25;
const PTS_RIGHT = 10, PTS_FASTEST = 20, PTS_WRONG = -5;
const $ = id => document.getElementById(id);
const VIEWS = ['home', 'lobby', 'round', 'wait', 'end'];

let peer = null, hostConn = null, isHost = false, myName = '', code = '';
let players = new Map();          // host only: name -> player
let phase = 'lobby';              // host only: lobby | round | reveal | ended
let deck = [], cur = null, roundNo = 0, timer = null, deadline = 0, roundMsg = null;
let sel = null, lastSec = 99;
let pools = [], myChoice = null, tick = null, clientDeadline = 0, lastReveal = null;

function show(v) {
  VIEWS.forEach(x => $('v-' + x).classList.toggle('hidden', x !== v));
  const inGame = v !== 'home';
  $('top3').classList.toggle('hidden', !(inGame && v !== 'lobby'));
  $('hostbar').classList.toggle('hidden', !(isHost && inGame && v !== 'end'));
  $('hostbar').classList.toggle('up', v === 'lobby');
}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cleanName = s => s.replace(/\s+/g, ' ').trim().slice(0, 16);

/* ---------- ranking ---------- */
function ranking() {
  const list = [...players.values()].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  let rank = 0, prev = null;
  list.forEach((p, i) => { if (p.score !== prev) { rank = i + 1; prev = p.score; } p.rank = rank; });
  return list;
}
const top3 = () => ranking().slice(0, 3).map(p => ({ name: p.name, score: p.score, rank: p.rank }));

/* ---------- host: networking ---------- */
function makeCode() { const c = 'ABCDEFGHJKMNPQRSTUVWXYZ'; return Array.from({ length: 4 }, () => c[Math.floor(Math.random() * c.length)]).join(''); }

async function loadPoolList() {
  const r = await fetch('pools/index.json', { cache: 'no-store' });
  pools = await r.json();
}

async function startHosting() {
  const name = cleanName($('h-name').value);
  if (!name) { $('h-err').textContent = 'Please type your name.'; return; }
  $('h-err').textContent = 'Setting up...';
  try { await loadPoolList(); } catch (e) { $('h-err').textContent = 'Could not load the fact pools.'; return; }
  const tryOpen = n => {
    code = makeCode();
    peer = new Peer(PREFIX + code);
    peer.on('open', () => {
      isHost = true; myName = name;
      players.set(name, { name, local: true, connected: true, score: 0, choice: null, at: 0, delta: 0, last: null });
      peer.on('connection', onGuest);
      buildHostLobby();
      broadcastLobby();
      show('lobby');
    });
    peer.on('error', e => {
      if (e.type === 'unavailable-id' && n < 5) { peer.destroy(); tryOpen(n + 1); }
      else if (!isHost) $('h-err').textContent = 'Could not connect to the game network. Check the internet and try again.';
    });
  };
  tryOpen(0);
}

function buildHostLobby() {
  $('who').textContent = myName;
  $('l-title').textContent = 'Waiting for players';
  $('l-host').classList.remove('hidden');
  $('l-wait').classList.add('hidden');
  $('l-code').textContent = code;
  const link = location.origin + location.pathname + '?code=' + code;
  $('l-link').value = link;
  const box = $('l-pools'); box.textContent = '';
  pools.forEach((p, i) => addPoolBox(p, i));
  setHostBar();
}
function addPoolBox(p, i) {
  const l = document.createElement('label'); l.className = 'pool';
  const c = document.createElement('input'); c.type = 'checkbox'; c.checked = true; c.dataset.i = i;
  l.append(c, document.createTextNode(p.name));
  $('l-pools').append(l);
}
function loadLocalPool(ev) {
  const f = ev.target.files[0], msg = $('l-file-msg');
  if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const data = JSON.parse(rd.result);
      if (!Array.isArray(data) || !data.length) throw new Error('empty');
      data.forEach(r => {
        if (!Array.isArray(r.s) || r.s.length !== 3 || ![0, 1, 2].includes(r.lie)) throw new Error('bad round');
        if (!['easy', 'medium', 'hard'].includes(r.d)) r.d = 'medium';
        r.n = r.n || '';
      });
      pools.push({ name: 'Your file: ' + f.name + ' (' + data.length + ' rounds)', file: 'local:' + f.name, data });
      addPoolBox(pools[pools.length - 1], pools.length - 1);
      msg.style.color = ''; msg.textContent = '';
    } catch (e) { msg.textContent = 'That file does not look right. Use the format in POOL_SPEC.md.'; }
    ev.target.value = '';
  };
  rd.readAsText(f);
}

function onGuest(conn) {
  conn.on('data', m => onGuestMsg(conn, m));
  conn.on('close', () => {
    for (const p of players.values()) if (p.conn === conn) { p.connected = false; broadcastLobby(); checkAllAnswered(); }
  });
}

function onGuestMsg(conn, m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'join') {
    const name = cleanName(String(m.name || ''));
    if (!name) return conn.send({ t: 'err', msg: 'Please type your name.' });
    let p = players.get(name);
    if (p && p.connected) return conn.send({ t: 'err', msg: 'That name is taken. Pick another.' });
    if (!p && players.size >= MAX_PLAYERS) return conn.send({ t: 'err', msg: 'The game is full (20 players).' });
    if (!p) { p = { name, score: 0, choice: null, at: 0, delta: 0, last: null }; players.set(name, p); }
    p.conn = conn; p.connected = true;
    conn.send({ t: 'joined', name });
    if (phase === 'round' && roundMsg) send(p, { ...roundMsg, secs: Math.max(1, Math.ceil((deadline - Date.now()) / 1000)), picked: p.choice });
    else if (phase === 'reveal' || phase === 'ended') send(p, { t: 'wait', top: top3() });
    broadcastLobby();
  } else if (m.t === 'answer') {
    const p = [...players.values()].find(x => x.conn === conn);
    if (p) handleAnswer(p, m.i);
  }
}

function send(p, msg) {
  if (p.local) onMsg(msg);
  else if (p.conn && p.connected) { try { p.conn.send(msg); } catch (e) { /* player left */ } }
}
function broadcast(fn) { for (const p of players.values()) send(p, typeof fn === 'function' ? fn(p) : fn); }
function broadcastLobby() {
  const list = [...players.values()].map(p => ({ name: p.name, on: p.connected }));
  if (phase === 'lobby') broadcast({ t: 'lobby', list, top: top3() });
  else $('l-count').textContent = list.length;
}

/* ---------- host: game flow ---------- */
function setHostBar() {
  const b = $('hb-main'), info = $('hb-info');
  if (phase === 'lobby') { b.textContent = 'Start game'; info.textContent = ''; }
  else if (phase === 'round') { b.textContent = 'Show answer now'; info.textContent = 'Round ' + roundNo; }
  else if (phase === 'reveal') { b.textContent = 'Next round'; info.textContent = 'Rounds left in pool: ' + deck.length; }
}

async function buildDeck() {
  const picked = [...$('l-pools').querySelectorAll('input:checked')].map(c => pools[+c.dataset.i]);
  if (!picked.length) throw new Error('Pick at least one fact pool.');
  const seen = new Set(JSON.parse(localStorage.getItem('fib-seen') || '[]'));
  let all = [];
  for (const p of picked) {
    const rounds = p.data || await (await fetch('pools/' + p.file, { cache: 'no-store' })).json();
    rounds.forEach((r, i) => all.push({ ...r, key: p.file + '#' + i }));
  }
  let fresh = all.filter(r => !seen.has(r.key));
  if (!fresh.length) { all.forEach(r => seen.delete(r.key)); fresh = all; }   // pool used up: start over
  return shuffle(fresh);
}

async function hostMain() {
  if (phase === 'lobby') {
    try { deck = await buildDeck(); } catch (e) { alert(e.message); return; }
    nextRound();
  } else if (phase === 'round') doReveal();
  else if (phase === 'reveal') nextRound();
}

function nextRound() {
  if (!deck.length) { alert('All facts in these pools are used. Add a new pool, then start a new game.'); return; }
  const r = deck.pop();
  const seen = new Set(JSON.parse(localStorage.getItem('fib-seen') || '[]')); seen.add(r.key);
  localStorage.setItem('fib-seen', JSON.stringify([...seen]));
  const order = shuffle([0, 1, 2]);
  cur = { d: r.d, s: order.map(i => r.s[i]), lie: order.indexOf(r.lie), n: r.n };
  roundNo++; phase = 'round';
  for (const p of players.values()) { p.choice = null; p.at = 0; p.delta = 0; }
  deadline = Date.now() + ROUND_SECS * 1000;
  roundMsg = { t: 'round', no: roundNo, d: cur.d, s: cur.s, secs: ROUND_SECS };
  broadcast(() => ({ ...roundMsg, top: top3() }));
  clearTimeout(timer); timer = setTimeout(doReveal, ROUND_SECS * 1000 + 300);
  setHostBar();
}

function handleAnswer(p, i) {
  if (phase !== 'round' || p.choice !== null || ![0, 1, 2].includes(i)) return;
  p.choice = i; p.at = Date.now();
  checkAllAnswered();
}
function checkAllAnswered() {
  if (phase !== 'round') return;
  const live = [...players.values()].filter(p => p.connected);
  const done = live.filter(p => p.choice !== null).length;
  $('hb-info').textContent = 'Round ' + roundNo + ': ' + done + '/' + live.length + ' answered';
  if (live.length && done === live.length) doReveal();
}

function doReveal() {
  if (phase !== 'round') return;
  clearTimeout(timer); phase = 'reveal';
  const right = [...players.values()].filter(p => p.choice === cur.lie).sort((a, b) => a.at - b.at);
  const fastest = right[0] || null;
  const counts = [0, 0, 0];
  for (const p of players.values()) {
    if (p.choice === null) p.delta = 0;
    else { counts[p.choice]++; p.delta = p.choice === cur.lie ? (p === fastest ? PTS_FASTEST : PTS_RIGHT) : PTS_WRONG; }
    p.score += p.delta;
  }
  const top = top3(), total = players.size;
  broadcast(p => ({
    t: 'reveal', s: cur.s, lie: cur.lie, n: cur.n, counts, choice: p.choice, delta: p.delta,
    fastest: p === fastest, score: p.score, rank: p.rank, total, top
  }));
  setHostBar();
}

function endGame() {
  if (!confirm('End the game for everyone?')) return;
  clearTimeout(timer); phase = 'ended';
  const rk = ranking().map(p => ({ name: p.name, score: p.score, rank: p.rank }));
  broadcast({ t: 'end', rank: rk });
}

/* ---------- client: joining ---------- */
function joinGame() {
  const name = cleanName($('j-name').value), c = $('j-code').value.trim().toUpperCase();
  if (!name || c.length !== 4) { $('j-err').textContent = 'Type your name and the 4-letter code.'; return; }
  $('j-err').textContent = 'Connecting...'; myName = name; code = c;
  if (peer) peer.destroy();
  peer = new Peer();
  peer.on('open', () => {
    hostConn = peer.connect(PREFIX + c, { reliable: true });
    const bail = setTimeout(() => { if (!hostConn.open) $('j-err').textContent = 'Could not find that game. Check the code.'; }, 12000);
    hostConn.on('open', () => { clearTimeout(bail); hostConn.send({ t: 'join', name }); });
    hostConn.on('data', onMsg);
    hostConn.on('close', () => { if (phaseView !== 'end') { $('j-err').textContent = 'Connection lost. Join again with the same name to continue.'; show('home'); } });
  });
  peer.on('error', e => { $('j-err').textContent = e.type === 'peer-unavailable' ? 'Could not find that game. Check the code.' : 'Network problem. Try again.'; });
}

/* ---------- client: screens (the host also uses these) ---------- */
let phaseView = 'home';
function onMsg(m) {
  if (m.top) renderTop(m.top);
  if (m.t === 'err') { $('j-err').textContent = m.msg; if (hostConn) hostConn.close(); show('home'); phaseView = 'home'; }
  else if (m.t === 'joined') { $('who').textContent = myName; $('j-err').textContent = ''; }
  else if (m.t === 'lobby') {
    phaseView = 'lobby';
    const ul = $('l-list'); ul.textContent = '';
    m.list.forEach(p => { const li = document.createElement('li'); li.textContent = p.name; if (!p.on) li.className = 'off'; ul.append(li); });
    $('l-count').textContent = m.list.length;
    if (!isHost) { $('l-host').classList.add('hidden'); $('l-wait').classList.remove('hidden'); $('l-title').textContent = 'You are in!'; }
    show('lobby');
  }
  else if (m.t === 'round') renderRound(m);
  else if (m.t === 'reveal') renderReveal(m);
  else if (m.t === 'wait') { phaseView = 'wait'; show('wait'); }
  else if (m.t === 'end') renderEnd(m);
}

function renderTop(list) {
  const box = $('top3'); box.textContent = '';
  if (!list.length) return;
  list.forEach(p => {
    const d = document.createElement('div');
    const b = document.createElement('b'); b.textContent = '#' + p.rank + ' ';
    d.append(b, document.createTextNode(p.name + '  ' + p.score + ' pts'));
    box.append(d);
  });
}

function renderRound(m) {
  phaseView = 'round'; myChoice = m.picked ?? null; lastReveal = null;
  $('r-num').textContent = 'Round ' + m.no;
  const bd = $('r-diff'); bd.textContent = m.d; bd.className = 'badge ' + m.d;
  $('r-title').textContent = 'Click the untrue fact';
  $('r-status').textContent = '';
  const box = $('r-opts'); box.textContent = '';
  m.s.forEach((txt, i) => {
    const b = document.createElement('button'); b.className = 'opt'; b.textContent = txt;
    if (i === myChoice) { b.classList.add('mine'); b.disabled = true; }
    b.onclick = () => pick(i);
    box.append(b);
  });
  sel = myChoice; lastSec = 99;
  const sb = $('r-submit'); sb.classList.remove('hidden'); sb.disabled = sel === null || myChoice !== null;
  if (myChoice !== null) $('r-status').textContent = 'Submitted. Waiting for others...';
  clientDeadline = Date.now() + m.secs * 1000;
  clearInterval(tick); tick = setInterval(updateTimer, 100); updateTimer();
  show('round');
}
function updateTimer() {
  const left = Math.max(0, clientDeadline - Date.now());
  const sec = Math.ceil(left / 1000);
  $('r-time').textContent = sec + 's';
  $('r-bar').style.width = (left / (ROUND_SECS * 1000) * 100) + '%';
  if (sec <= 10 && sec >= 1 && sec < lastSec) { lastSec = sec; countdownSound(sec); }
  if (!left) clearInterval(tick);
}
function pick(i) {
  if (myChoice !== null) return;
  sel = i;
  [...$('r-opts').children].forEach((b, k) => b.classList.toggle('mine', k === i));
  $('r-submit').disabled = false;
  $('r-status').textContent = 'Click Submit when you are sure.';
}
function submitAnswer() {
  if (sel === null || myChoice !== null) return;
  myChoice = sel; unlockAudio();
  [...$('r-opts').children].forEach(b => b.disabled = true);
  $('r-submit').disabled = true;
  $('r-status').textContent = 'Submitted. Waiting for others...';
  if (isHost) handleAnswer(players.get(myName), myChoice); else hostConn.send({ t: 'answer', i: myChoice });
}

/* ---------- funny descending countdown sound (last 10 seconds) ---------- */
let audio = null, soundOn = true;
function unlockAudio() {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  } catch (e) { /* no sound available */ }
}
function countdownSound(sec) {            // sec 10 ... 1: each tick lower, with a wobbly "boing" slide
  if (!soundOn || !audio) return;
  const t = audio.currentTime, base = 200 + sec * 80;          // 1000 Hz at 10s, 280 Hz at 1s
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = sec <= 3 ? 'sawtooth' : 'triangle';
  o.frequency.setValueAtTime(base * 1.25, t);
  o.frequency.exponentialRampToValueAtTime(base * 0.7, t + 0.28);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.35);
  if (sec === 1) {                          // sad trombone finish
    [0.4, 0.75].forEach((d, k) => {
      const o2 = audio.createOscillator(), g2 = audio.createGain();
      o2.type = 'sawtooth'; o2.frequency.setValueAtTime(220 - k * 40, t + d);
      o2.frequency.exponentialRampToValueAtTime(150 - k * 30, t + d + 0.32);
      g2.gain.setValueAtTime(0.0001, t + d); g2.gain.exponentialRampToValueAtTime(0.2, t + d + 0.03);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.34);
      o2.connect(g2); g2.connect(audio.destination); o2.start(t + d); o2.stop(t + d + 0.36);
    });
  }
}

function renderReveal(m) {
  phaseView = 'reveal'; clearInterval(tick); $('r-submit').classList.add('hidden');
  $('r-bar').style.width = '0%'; $('r-time').textContent = '';
  $('r-title').textContent = 'The untrue fact is highlighted';
  const box = $('r-opts'); box.textContent = '';
  m.s.forEach((txt, i) => {
    const b = document.createElement('button'); b.className = 'opt'; b.disabled = true;
    const c = document.createElement('span'); c.className = 'cnt'; c.textContent = m.counts[i] + ' picked';
    b.append(c, document.createTextNode(txt));
    const tag = document.createElement('span'); tag.className = 'tag';
    if (i === m.lie) { b.classList.add('lie'); tag.textContent = 'UNTRUE'; } else { tag.className = 'tag t'; tag.textContent = 'True'; }
    if (i === m.choice) { b.classList.add('mine'); tag.textContent += '  (your pick)'; }
    b.append(tag); box.append(b);
  });
  const st = $('r-status'); st.textContent = '';
  const res = document.createElement('div'); res.className = 'res';
  if (m.choice === null) { res.textContent = 'No answer: 0 points'; }
  else if (m.delta > 0) { res.classList.add('good'); res.textContent = '+' + m.delta + ' points' + (m.fastest ? ' (fastest!)' : ''); }
  else { res.classList.add('bad'); res.textContent = m.delta + ' points'; }
  const tot = document.createElement('div'); tot.className = 'sub'; tot.textContent = 'You have ' + m.score + ' points. Rank ' + m.rank + ' of ' + m.total + '.';
  const note = document.createElement('div'); note.className = 'note'; note.textContent = 'Truth: ' + m.n;
  st.append(res, tot, note);
  show('round');
}

function renderEnd(m) {
  phaseView = 'end'; clearInterval(tick);
  const tb = $('e-table').tBodies[0]; tb.textContent = '';
  m.rank.forEach(p => {
    const tr = document.createElement('tr'); if (p.name === myName) tr.className = 'me';
    [p.rank, p.name, p.score].forEach(v => { const td = document.createElement('td'); td.textContent = v; tr.append(td); });
    tb.append(tr);
  });
  show('end');
}

/* ---------- wire up ---------- */
$('b-join').onclick = () => { unlockAudio(); joinGame(); };
$('b-host').onclick = () => { unlockAudio(); startHosting(); };
$('r-submit').onclick = submitAnswer;
$('l-file').onchange = loadLocalPool;
$('snd').onclick = () => { soundOn = !soundOn; unlockAudio(); $('snd').textContent = soundOn ? 'Sound: on' : 'Sound: off'; };
$('hb-main').onclick = hostMain;
$('hb-end').onclick = endGame;
$('b-again').onclick = () => location.href = location.pathname;
$('b-copy').onclick = () => { navigator.clipboard.writeText($('l-link').value); $('b-copy').textContent = 'Copied'; };
const qs = new URLSearchParams(location.search).get('code');
if (qs) { $('j-code').value = qs.toUpperCase().slice(0, 4); $('host-card').classList.add('hidden'); }
show('home');
