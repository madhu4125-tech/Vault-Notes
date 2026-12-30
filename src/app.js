(function () {
'use strict';

const $ = s => document.querySelector(s);
const BIO_SERVER = 'com.madhu.vaultnotes';
const PIN_LEN = 6;
const KDF_ITER = 200000;
const NB = () => (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.NativeBiometric) || null;
const BUILD = Object.assign({ version: '1.2.2', commit: 'dev', builtAt: '', repo: 'madhu4125-tech/Vault-Notes' }, window.VN_BUILD || {});
const RELEASES_URL = 'https://github.com/' + BUILD.repo + '/releases/latest';

/* ============ tiny helpers ============ */
const P = {
  back:'<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  pin:'<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
  archive:'<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
  trash:'<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  plus:'<path d="M12 5v14"/><path d="M5 12h14"/>',
  lock:'<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  menu:'<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  grid:'<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  rows:'<rect width="18" height="7" x="3" y="3" rx="1"/><rect width="18" height="7" x="3" y="14" rx="1"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  list:'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="m9 12 2 2 4-4"/>',
  text:'<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h10"/>',
  clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  key:'<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
  copy:'<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  restore:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  tag:'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  download:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  upload:'<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
  info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  refresh:'<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>'
};
function icon(n) {
  const s = document.createElement('span');
  s.className = 'ico';
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>';
  return s;
}
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in (props || {})) {
    const v = props[k];
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  kids.flat().forEach(c => { if (c != null && c !== false) e.append(c); });
  return e;
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ============ crypto (AES-256-GCM, key from PIN via PBKDF2) ============ */
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(pinStr, salt, iter) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pinStr), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base,
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(k, str) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(str));
  return { iv: b64(iv), ct: b64(new Uint8Array(ct)) };
}
async function open(k, box) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, k, unb64(box.ct));
  return dec.decode(pt);
}

/* ============ state ============ */
let meta = JSON.parse(localStorage.getItem('vn_meta') || 'null');
let key = null, notes = [], labels = [], settings = {}, activeLabel = null;
let view = 'notes', query = '';
let gridView = localStorage.getItem('vn_grid') !== '0';
let bioAvail = false;
let hiddenAt = 0;
const saveMeta = () => localStorage.setItem('vn_meta', JSON.stringify(meta));

let chain = Promise.resolve();
function persist() {
  if (!key) return chain;
  const k = key, snap = JSON.stringify({ notes, labels, settings });   // snapshot now, so locking can't write an empty list
  chain = chain.then(async () => {
    localStorage.setItem('vn_data', JSON.stringify(await seal(k, snap)));
  }).catch(e => {
    console.error(e);
    toast('Could not save changes — storage may be full. Export a backup.');
  });
  return chain;
}

/* ============ overlays + Android back button ============ */
const stack = [];
function pushOverlay(fn) { stack.push(fn); }
function closeTop() { const fn = stack.pop(); if (fn) fn(); }
function closeThen(fn) { closeTop(); setTimeout(fn, 40); }

/* ============ toast ============ */
let toastTimer;
function toast(msg, actionLabel, fn) {
  const t = $('#toast');
  t.replaceChildren(h('span', { text: msg }));
  if (actionLabel) t.append(h('button', { text: actionLabel, onclick: () => { fn(); t.hidden = true; } }));
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 5000);
}

/* ============ PIN pad ============ */
let padBuf = '', padRes = null, padBio = false;
function renderDots() {
  const d = $('#dots'); d.replaceChildren();
  for (let i = 0; i < PIN_LEN; i++) d.append(h('span', { class: 'dot' + (i < padBuf.length ? ' on' : '') }));
}
function buildKeys() {
  const k = $('#keys'); k.replaceChildren();
  for (let i = 1; i <= 9; i++) k.append(h('button', { text: String(i), 'aria-label': String(i), onclick: () => padKey(String(i)) }));
  k.append(
    h('button', { class: 'small ghost', id: 'padBio', text: 'Fingerprint', onclick: padBioClick }),
    h('button', { text: '0', 'aria-label': '0', onclick: () => padKey('0') }),
    h('button', { 'aria-label': 'Delete last digit', onclick: padBack }, icon('back'))
  );
}
function padKey(d) {
  if (!padRes || padBuf.length >= PIN_LEN) return;
  padBuf += d; renderDots();
  if (padBuf.length === PIN_LEN) {
    const r = padRes, p = padBuf; padRes = null;
    setTimeout(() => { padBuf = ''; renderDots(); r(p); }, 120);
  }
}
function padBack() { if (padRes) { padBuf = padBuf.slice(0, -1); renderDots(); } }
function deliver(v) {
  const r = padRes; if (!r) return;
  padRes = null; padBuf = ''; renderDots(); r(v);
}
async function padBioClick() { const p = await bioPin(); if (p) deliver(p); }
function askPin(title, sub, o = {}) {
  $('#pad').hidden = false;
  $('#padTitle').textContent = title;
  const s = $('#padSub'); s.textContent = sub || ''; s.classList.toggle('err', !!o.err);
  $('#padCancel').hidden = !o.cancel;
  padBio = !!o.bio; $('#padBio').classList.toggle('ghost', !padBio);
  padBuf = ''; renderDots();
  if (o.err) { const d = $('#dots'); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake'); }
  return new Promise(res => {
    padRes = res;
    if (o.bio && o.autoBio) setTimeout(padBioClick, 300);
  });
}
const hidePad = () => { $('#pad').hidden = true; };
$('#padCancel').addEventListener('click', () => deliver(null));

/* ============ fingerprint (stores the PIN in the Android Keystore) ============ */
async function bioPin() {
  const nb = NB(); if (!nb) return null;
  try {
    await nb.verifyIdentity({ reason: 'Unlock your notes', title: 'Unlock Vault Notes', subtitle: '', description: '' });
    const c = await nb.getCredentials({ server: BIO_SERVER });
    return c && c.password ? c.password : null;
  } catch (e) { return null; }
}
async function toggleBio() {
  const nb = NB();
  if (meta.bio) {
    try { if (nb) await nb.deleteCredentials({ server: BIO_SERVER }); } catch (e) {}
    meta.bio = false; saveMeta(); toast('Fingerprint unlock turned off'); return;
  }
  if (!nb || !bioAvail) { toast('Set up a fingerprint or face unlock in your phone settings first'); return; }
  const p = await confirmCurrentPin('Confirm your PIN to turn on fingerprint unlock.');
  if (!p) return;
  try {
    await nb.verifyIdentity({ reason: 'Confirm to turn on fingerprint unlock', title: 'Turn on fingerprint unlock', subtitle: '', description: '' });
    await nb.setCredentials({ username: 'vault', password: p, server: BIO_SERVER });
    meta.bio = true; saveMeta(); toast('Fingerprint unlock turned on');
  } catch (e) { toast('Could not turn on fingerprint unlock'); }
}

/* ============ lock / unlock ============ */
const lockLeft = () => Math.max(0, Math.ceil(((+localStorage.getItem('vn_until') || 0) - Date.now()) / 1000));
function registerFail() {
  const n = (+localStorage.getItem('vn_fail') || 0) + 1;
  localStorage.setItem('vn_fail', n);
  if (n >= 5) localStorage.setItem('vn_until', Date.now() + Math.min(900, 30 * Math.pow(2, n - 5)) * 1000);
}
function isWeakPin(p) {
  return /^(\d)\1+$/.test(p) || p === '123456' || p === '654321' || p === '012345' || p === '123123';
}
async function verifyCurrentPin(p) {
  if (!meta) return false;
  try {
    const k = await deriveKey(p, unb64(meta.salt), meta.iter);
    return (await open(k, meta.verifier)) === 'ok';
  } catch (e) { return false; }
}
async function confirmCurrentPin(sub) {
  const left = lockLeft();
  if (left > 0) { toast('Too many wrong PINs. Try again in ' + left + ' seconds.'); return null; }
  const p = await askPin('Confirm your PIN', sub, { cancel: true });
  hidePad();
  if (p === null) return null;
  if (lockLeft() > 0) { toast('Too many wrong PINs. Try again in ' + lockLeft() + ' seconds.'); return null; }
  if (!(await verifyCurrentPin(p))) {
    registerFail();
    const l2 = lockLeft();
    toast(l2 > 0 ? 'Too many wrong PINs. Try again in ' + l2 + ' seconds.' : 'That PIN is not right');
    return null;
  }
  localStorage.removeItem('vn_fail'); localStorage.removeItem('vn_until');
  return p;
}
async function createVault(p) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const k = await deriveKey(p, salt, KDF_ITER);
  meta = { v: 1, salt: b64(salt), iter: KDF_ITER, verifier: await seal(k, 'ok'), bio: false, autolock: 0 };
  saveMeta(); key = k; notes = []; labels = []; settings = {};
  await persist();
}
async function tryPin(p) {
  let k;
  try {
    k = await deriveKey(p, unb64(meta.salt), meta.iter);
    if ((await open(k, meta.verifier)) !== 'ok') return false;
  } catch (e) { return false; }
  const raw = localStorage.getItem('vn_data');
  let list = [], lbls = [], sets = {};
  if (raw) {
    try { const d = JSON.parse(await open(k, JSON.parse(raw))); list = d.notes || []; lbls = d.labels || []; sets = d.settings && typeof d.settings === 'object' ? d.settings : {}; }
    catch (e) { throw new Error('unreadable'); }
  }
  const hadTok = Object.prototype.hasOwnProperty.call(sets, 'ghToken');
  if (hadTok) delete sets.ghToken;
  list.forEach(n => { n.labels = n.labels || []; n.labels.forEach(l => { if (!lbls.includes(l)) lbls.push(l); }); });
  key = k; notes = list; labels = lbls; settings = sets; sortLabels();
  if (hadTok) persist();
  return true;
}
async function setupFlow() {
  let note = 'Choose 6 digits. You need it each time you open the app, and it cannot be recovered if you forget it.', err = false;
  for (;;) {
    const a = await askPin('Create a PIN', note, { err });
    if (isWeakPin(a)) { note = 'That PIN is too easy to guess. Choose a less common PIN.'; err = true; continue; }
    const b = await askPin('Confirm your PIN', 'Enter the same 6 digits again.');
    if (a !== b) { note = 'The PINs did not match. Try again.'; err = true; continue; }
    $('#padSub').textContent = 'Securing your notes…';
    await createVault(a);
    showApp(); return;
  }
}
async function unlockFlow() {
  if (!meta) { await setupFlow(); return; }
  let msg = '', err = false, first = true;
  for (;;) {
    const left = lockLeft();
    if (left > 0) { msg = 'Too many wrong PINs. Try again in ' + left + ' seconds.'; err = true; }
    const p = await askPin('Enter your PIN', msg, { bio: meta.bio && bioAvail, autoBio: first && left === 0, err });
    first = false;
    const l2 = lockLeft();
    if (l2 > 0) { msg = 'Too many wrong PINs. Try again in ' + l2 + ' seconds.'; err = true; continue; }
    $('#padSub').textContent = 'Unlocking…';
    let ok = false;
    try { ok = await tryPin(p); }
    catch (e) { msg = 'Your notes could not be read.'; err = true; continue; }
    if (ok) {
      localStorage.removeItem('vn_fail'); localStorage.removeItem('vn_until');
      showApp(); return;
    }
    registerFail();
    const l3 = lockLeft();
    msg = l3 > 0 ? 'Too many wrong PINs. Try again in ' + l3 + ' seconds.' : 'Wrong PIN. Try again.';
    err = true;
  }
}
function showApp() {
  hidePad();
  view = 'notes'; query = ''; $('#q').value = '';
  $('#app').hidden = false;
  updateChrome(); render();
  cleanExports();
}
function lockNow() {
  if (!key) return;
  while (stack.length) { try { stack.pop()(); } catch (e) {} }   // saves an open editor first
  key = null; notes = []; labels = []; settings = {}; activeLabel = null; ed = null;
  ['#editor', '#sheet', '#dlg', '#lbl', '#modal'].forEach(s => { $(s).hidden = true; });
  $('#app').hidden = true; $('#list').replaceChildren(); $('#q').value = ''; query = '';
  unlockFlow();
}
let pickerOpen = false;   // true while the system file chooser is showing
document.addEventListener('visibilitychange', () => {
  if (!key) return;
  const wait = (meta && meta.autolock) || 0;
  if (document.hidden) {
    hiddenAt = Date.now();
    if (wait === 0 && !pickerOpen) lockNow();
  } else {
    if (pickerOpen) { hiddenAt = 0; setTimeout(() => { pickerOpen = false; }, 1000); return; }
    if (hiddenAt && (Date.now() - hiddenAt) / 1000 >= wait) lockNow();
  }
});

/* ============ notes list ============ */
const noteText = n => (n.title + ' ' + n.body + ' ' + n.items.map(i => i.t).join(' ') + ' ' + (n.labels || []).join(' ')).toLowerCase();
const sig = n => JSON.stringify(Object.assign({}, n, { updated: 0 }));

function updateChrome() {
  $('#viewTitle').hidden = view !== 'archive';
  $('#fabs').hidden = view === 'archive';
  $('#btnView').replaceChildren(icon(gridView ? 'rows' : 'grid'));
  $('#btnView').setAttribute('aria-label', gridView ? 'Show as one column' : 'Show as grid');
  renderChips();
}
function card(n) {
  const el = h('article', { class: 'card c' + n.color, tabindex: '0', role: 'button', onclick: () => openEditor(n.id) });
  el.addEventListener('keydown', e => { if (e.key === 'Enter') openEditor(n.id); });
  if (n.pinned) el.append(h('span', { class: 'pinmark' }, icon('pin')));
  if (n.title) el.append(h('h3', { text: n.title }));
  if (n.type === 'list') {
    const ul = h('ul', { class: 'peek' });
    n.items.slice(0, 8).forEach(it => ul.append(h('li', { class: it.done ? 'done' : '' }, h('span', { class: 'box' + (it.done ? ' on' : '') }), it.t)));
    if (n.items.length > 8) ul.append(h('li', { class: 'more', text: '+' + (n.items.length - 8) + ' more' }));
    el.append(ul);
  } else if (n.body) el.append(h('p', { class: 'bodytxt', text: n.body }));
  if (n.labels && n.labels.length) {
    el.append(h('div', { class: 'lchips' },
      n.labels.slice(0, 3).map(l => h('span', { text: l })),
      n.labels.length > 3 ? h('span', { text: '+' + (n.labels.length - 3) }) : null));
  }
  return el;
}
function render() {
  const root = $('#list'); root.replaceChildren();
  const q = query.trim().toLowerCase();
  let list = notes.filter(n => !!n.archived === (view === 'archive'));
  if (activeLabel) list = list.filter(n => (n.labels || []).includes(activeLabel));
  if (q) list = list.filter(n => noteText(n).includes(q));
  list.sort((a, b) => b.updated - a.updated);
  if (!list.length) {
    root.append(h('div', { class: 'empty' },
      h('b', { text: (q || activeLabel) ? 'No matches' : (view === 'archive' ? 'Nothing archived' : 'No notes yet') }),
      (q || activeLabel) ? 'Try a different word or label.' : (view === 'archive' ? 'Archived notes stay here, out of the way.' : 'Tap Note or List to add your first one.')));
    return;
  }
  const pinned = view === 'notes' ? list.filter(n => n.pinned) : [];
  const rest = list.filter(n => !pinned.includes(n));
  const grid = a => h('div', { class: 'cols' + (gridView ? '' : ' one') }, a.map(x => card(x)));
  if (pinned.length) {
    root.append(h('div', { class: 'grp', text: 'Pinned' }), grid(pinned));
    if (rest.length) root.append(h('div', { class: 'grp', text: 'Others' }));
  }
  if (rest.length) root.append(grid(rest));
}

/* ============ editor ============ */
let ed = null;
const COLORS = ['Default', 'Coral', 'Sand', 'Green', 'Teal', 'Blue', 'Purple', 'Pink'];
const blankNote = type => ({ id: uid(), type, title: '', body: '', items: type === 'list' ? [{ t: '', done: false }] : [], color: 0, labels: [], pinned: false, archived: false, updated: Date.now() });

function openEditor(id, type) {
  const found = id ? notes.find(n => n.id === id) : null;
  ed = { n: found ? JSON.parse(JSON.stringify(found)) : blankNote(type), isNew: !found, action: null };
  if (!ed.n.labels) ed.n.labels = [];
  if (ed.n.type === 'list' && !ed.n.items.length) ed.n.items.push({ t: '', done: false });
  fillEditor();
  $('#editor').hidden = false;
  pushOverlay(closeEditor);
  if (ed.isNew) setTimeout(() => { if (ed.n.type === 'list') renderEdList(0); else $('#edText').focus(); }, 60);
}
function fillEditor() {
  const n = ed.n;
  $('#editor').className = 'editor c' + n.color;
  $('#edTitle').value = n.title;
  $('#edText').value = n.body;
  $('#edText').hidden = n.type !== 'text';
  $('#edList').hidden = n.type !== 'list';
  $('#edPin').replaceChildren(icon('pin'));
  $('#edPin').style.color = n.pinned ? 'var(--accent)' : '';
  $('#edPin').setAttribute('aria-label', n.pinned ? 'Unpin note' : 'Pin note');
  $('#edArchive').setAttribute('aria-label', n.archived ? 'Unarchive note' : 'Archive note');
  $('#edConvert').replaceChildren(icon(n.type === 'text' ? 'list' : 'text'));
  $('#edConvert').setAttribute('aria-label', n.type === 'text' ? 'Switch to checklist' : 'Switch to plain text');
  const cr = $('#edColors'); cr.replaceChildren();
  COLORS.forEach((nm, i) => cr.append(h('button', {
    class: 'sw c' + i + (i === n.color ? ' sel' : ''), role: 'radio',
    'aria-checked': String(i === n.color), 'aria-label': nm,
    onclick: () => { syncEd(); ed.n.color = i; fillEditor(); }
  })));
  fillEditorLabels();
  renderEdList();
}
function syncEd() {
  ed.n.title = $('#edTitle').value;
  if (ed.n.type === 'text') ed.n.body = $('#edText').value;
}
function renderEdList(focusIdx) {
  const box = $('#edList'); box.replaceChildren();
  if (ed.n.type !== 'list') return;
  ed.n.items.forEach((it, i) => {
    const inp = h('input', { type: 'text', placeholder: 'List item', 'aria-label': 'List item ' + (i + 1) });
    inp.value = it.t;
    inp.addEventListener('input', () => { it.t = inp.value; });
    inp.addEventListener('keydown', ev => {
      if (ev.key === 'Enter') { ev.preventDefault(); ed.n.items.splice(i + 1, 0, { t: '', done: false }); renderEdList(i + 1); }
      else if (ev.key === 'Backspace' && inp.value === '' && ed.n.items.length > 1) { ev.preventDefault(); ed.n.items.splice(i, 1); renderEdList(Math.max(0, i - 1)); }
    });
    const chk = h('button', { class: 'chk', role: 'checkbox', 'aria-checked': String(it.done), 'aria-label': 'Mark done', onclick: () => { it.done = !it.done; renderEdList(); } },
      h('span', { class: 'box' + (it.done ? ' on' : '') }, it.done ? icon('check') : null));
    const rm = h('button', { class: 'rm', 'aria-label': 'Remove item', onclick: () => {
      ed.n.items.splice(i, 1); if (!ed.n.items.length) ed.n.items.push({ t: '', done: false }); renderEdList();
    } }, icon('x'));
    box.append(h('div', { class: 'li' + (it.done ? ' done' : '') }, chk, inp, rm));
  });
  box.append(h('button', { class: 'addli', onclick: () => { ed.n.items.push({ t: '', done: false }); renderEdList(ed.n.items.length - 1); } },
    h('span', { class: 'chk' }, icon('plus')), 'Add item'));
  if (focusIdx != null) { const ins = box.querySelectorAll('input'); if (ins[focusIdx]) ins[focusIdx].focus(); }
}
function closeEditor() {
  if (!ed) return;
  syncEd();
  const n = ed.n, act = ed.action;
  if (n.type === 'list') n.items = n.items.filter(it => it.t.trim());
  n.labels = (n.labels || []).filter(l => labels.includes(l));
  const empty = !n.title.trim() && !n.body.trim() && !n.items.length;
  const idx = notes.findIndex(x => x.id === n.id);
  $('#editor').hidden = true;
  ed = null;
  if (act === 'delete') {
    if (idx >= 0) {
      const gone = notes.splice(idx, 1)[0]; persist();
      toast('Note deleted', 'Undo', () => { notes.push(gone); persist(); render(); });
    }
  } else if (empty) {
    if (idx >= 0) { notes.splice(idx, 1); persist(); }
  } else {
    if (act === 'archive') n.archived = !n.archived;
    if (idx < 0 || sig(notes[idx]) !== sig(n)) {
      n.updated = Date.now();
      if (idx >= 0) notes[idx] = n; else notes.push(n);
      persist();
    }
    if (act === 'archive') {
      toast(n.archived ? 'Note archived' : 'Note unarchived', 'Undo', () => {
        const x = notes.find(m => m.id === n.id); if (x) { x.archived = !x.archived; persist(); render(); }
      });
    }
  }
  render();
}
$('#edBack').addEventListener('click', () => closeTop());
$('#edPin').addEventListener('click', () => { syncEd(); ed.n.pinned = !ed.n.pinned; fillEditor(); });
$('#edArchive').addEventListener('click', () => { ed.action = 'archive'; closeTop(); });
$('#edDelete').addEventListener('click', () => { ed.action = 'delete'; closeTop(); });
$('#edTitle').addEventListener('input', () => { ed.n.title = $('#edTitle').value; });
$('#edText').addEventListener('input', () => { ed.n.body = $('#edText').value; });
$('#edConvert').addEventListener('click', () => {
  syncEd();
  if (ed.n.type === 'text') {
    const lines = ed.n.body.split('\n').map(s => s.trim()).filter(Boolean);
    ed.n.items = lines.length ? lines.map(t => ({ t, done: false })) : [{ t: '', done: false }];
    ed.n.type = 'list'; ed.n.body = '';
  } else {
    ed.n.body = ed.n.items.map(i => i.t).filter(Boolean).join('\n');
    ed.n.type = 'text'; ed.n.items = [];
  }
  fillEditor();
});

/* ============ menu ============ */
const AUTO = [[0, 'Right away'], [60, 'After 1 minute'], [300, 'After 5 minutes']];
function buildSheet() {
  const b = $('#sheetBody'); b.replaceChildren();
  const row = (ic, label, sub, fn) => h('button', { class: 'row', onclick: fn },
    icon(ic), h('span', { class: 'rl' }, h('b', { text: label }), sub ? h('small', { text: sub }) : null));
  const cur = AUTO.find(a => a[0] === (meta.autolock || 0)) || AUTO[0];
  b.append(
    row('lock', 'Lock now', '', () => closeThen(lockNow)),
    row('lock', 'Fingerprint unlock', meta.bio ? 'On' : (bioAvail ? 'Off' : 'Not set up on this phone'), async () => { await toggleBio(); buildSheet(); }),
    row('clock', 'Lock when I leave the app', cur[1], () => { meta.autolock = AUTO[(AUTO.indexOf(cur) + 1) % AUTO.length][0]; saveMeta(); buildSheet(); }),
    row('key', 'Change PIN', '', () => closeThen(changePin)),
    row('tag', 'Labels', labels.length ? labels.length + (labels.length === 1 ? ' label' : ' labels') : 'Create and manage', () => closeThen(() => openLabelSheet('manage'))),
    row('archive', 'Archive', '', () => closeThen(() => {
      view = 'archive'; updateChrome(); render();
      pushOverlay(() => { view = 'notes'; updateChrome(); render(); });
    })),
    row('download', 'Export notes', 'Text or JSON file', () => closeThen(exportNotes)),
    row('upload', 'Import from Google Keep', 'Takeout .zip or .json files', () => closeThen(openImport)),
    row('upload', 'Back up to Google Drive', gdLastText(), () => closeThen(gdBackup)),
    row('download', 'Restore from Google Drive', '', () => closeThen(gdRestore)),
    row('copy', 'Copy encrypted backup', 'Paste it somewhere safe', () => closeThen(copyBackup)),
    row('restore', 'Restore from backup', '', () => closeThen(openRestore)),
    row('refresh', 'Check for updates', 'v' + BUILD.version + (BUILD.commit && BUILD.commit !== 'dev' ? ' · ' + BUILD.commit : ''), () => closeThen(openUpdates)),
    row('info', 'About Vault Notes', 'Version, security, and stats', () => closeThen(openAbout)),
    h('p', { class: 'fine', text: 'Notes are encrypted on this phone with AES-256, using a key made from your PIN. If you forget the PIN they cannot be recovered, so keep a backup.' })
  );
}
function openSheet() {
  buildSheet(); $('#sheet').hidden = false;
  pushOverlay(() => { $('#sheet').hidden = true; });
}
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeTop(); });

async function changePin() {
  const old = await confirmCurrentPin('Enter your current PIN.');
  if (!old) return;
  let note = 'Choose 6 new digits.', err = false;
  for (;;) {
    const a = await askPin('New PIN', note, { cancel: true, err });
    if (a === null) { hidePad(); return; }
    if (isWeakPin(a)) { note = 'That PIN is too easy to guess. Choose a less common PIN.'; err = true; continue; }
    const b = await askPin('Confirm new PIN', 'Enter the same 6 digits again.', { cancel: true });
    if (b === null) { hidePad(); return; }
    if (a !== b) { note = 'The PINs did not match. Try again.'; err = true; continue; }
    $('#padSub').textContent = 'Securing your notes…';
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const k2 = await deriveKey(a, salt, KDF_ITER);
    const verifier = await seal(k2, 'ok');
    const box = await seal(k2, JSON.stringify({ notes, labels, settings }));
    await chain;
    localStorage.setItem('vn_data', JSON.stringify(box));
    meta = Object.assign(meta, { salt: b64(salt), iter: KDF_ITER, verifier });
    saveMeta(); key = k2;
    if (meta.bio) { try { await NB().setCredentials({ username: 'vault', password: a, server: BIO_SERVER }); } catch (e) { meta.bio = false; saveMeta(); } }
    hidePad(); toast('PIN changed'); return;
  }
}

/* ============ backup / restore ============ */
function backupText() {
  const raw = localStorage.getItem('vn_data');
  return JSON.stringify({ app: 'vault-notes', v: 1, meta: Object.assign({}, meta, { bio: false }), data: raw ? JSON.parse(raw) : null });
}
async function copyBackup() {
  await chain;
  const text = backupText();
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; }
  catch (e) {
    const t = h('textarea', { style: 'position:fixed;opacity:0' }); t.value = text;
    document.body.append(t); t.select();
    try { ok = document.execCommand('copy'); } catch (_) {}
    t.remove();
  }
  toast(ok ? 'Encrypted backup copied. Paste it somewhere safe.' : 'Could not copy the backup');
}
function openRestore() {
  $('#dlgText').value = ''; $('#dlg').hidden = false;
  pushOverlay(() => { $('#dlg').hidden = true; });
}
function isValidBox(b) {
  return !!b && typeof b === 'object' && typeof b.iv === 'string' && b.iv.length > 0 && typeof b.ct === 'string' && b.ct.length > 0;
}
async function applyBackup(obj) {
  const m = obj && obj.meta;
  const valid = obj && typeof obj === 'object' && obj.app === 'vault-notes' &&
    m && typeof m === 'object' && typeof m.salt === 'string' && m.salt.length >= 16 &&
    Number.isInteger(m.iter) && m.iter >= 100000 && m.iter <= 1000000 &&
    isValidBox(m.verifier) && (obj.data == null || isValidBox(obj.data));
  if (!valid) { toast('That is not a valid backup'); return false; }
  await chain;
  m.bio = false;
  try { const nb = NB(); if (nb) await nb.deleteCredentials({ server: BIO_SERVER }); } catch (e) {}
  localStorage.setItem('vn_meta', JSON.stringify(m));
  if (obj.data) localStorage.setItem('vn_data', JSON.stringify(obj.data)); else localStorage.removeItem('vn_data');
  meta = m;
  return true;
}
async function doRestore() {
  let obj;
  try { obj = JSON.parse($('#dlgText').value.trim()); } catch (e) { obj = null; }
  if (!(await applyBackup(obj))) return;
  closeTop();
  lockNow();
}
$('#dlgCancel').addEventListener('click', () => closeTop());
$('#dlgOk').addEventListener('click', doRestore);

/* ============ Google Drive backup (hidden app folder, same encrypted backup text) ============ */
const GD_WEB_CLIENT = '384177795485-s28gfbugf3jkbp3stlegq4c23fb1qcgk.apps.googleusercontent.com';
const GD_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const GD_NAME = 'vault-notes-backup.json';
const GA = () => (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.GoogleAuth) || null;
let gdReady = false;
let gdBusy = false;
function gdFormatBytes(n) {
  const bytes = +n || 0;
  if (bytes <= 0) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}
function gdLastText() {
  const t = +localStorage.getItem('vn_gdlast') || 0;
  const acct = localStorage.getItem('vn_gdacct') || '';
  if (!t) return 'Encrypted copy in your Google Drive';
  return 'Last backup: ' + new Date(t).toLocaleString() + (acct ? ' · ' + acct : '');
}
function gdProgress(title) {
  const m = $('#modal');
  $('#mTitle').textContent = title;
  const statusEl = h('p', { text: 'Starting…' });
  const kvBox = h('div', { class: 'about-kv', hidden: '' });
  const bar = h('div', { class: 'pbar indet', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100' }, h('i'));
  const fill = bar.firstChild;
  const pctEl = h('p', { class: 'fine', style: 'padding:0;text-align:right', text: '' });
  const mb = $('#mBody');
  mb.replaceChildren(statusEl, kvBox, bar, pctEl);
  $('#mActs').replaceChildren();
  m.hidden = false;
  let open = true;
  const dismiss = () => { if (open) { open = false; m.hidden = true; } };
  pushOverlay(dismiss);
  return {
    update(status, opts) {
      if (status != null) statusEl.textContent = status;
      const o = opts || {};
      if (o.rows) {
        kvBox.replaceChildren(...o.rows.filter(Boolean).map(([k, v]) => h('div', {}, h('span', { text: k }), h('strong', { text: v }))));
        kvBox.hidden = !kvBox.childNodes.length;
      }
      if (typeof o.pct === 'number') {
        const p = Math.max(0, Math.min(100, Math.round(o.pct)));
        bar.classList.remove('indet');
        bar.setAttribute('aria-valuenow', String(p));
        fill.style.width = p + '%';
        pctEl.textContent = p + '%';
      } else if (o.indet !== false) {
        bar.classList.add('indet');
        bar.removeAttribute('aria-valuenow');
        fill.style.width = '';
        pctEl.textContent = '';
      }
    },
    close() {
      if (!open) return;
      const idx = stack.lastIndexOf(dismiss);
      if (idx >= 0) stack.splice(idx, 1);
      dismiss();
    }
  };
}
async function gdAuth() {
  const ga = GA();
  if (!ga) throw new Error('Google sign-in is not available in this build');
  if (!gdReady) { await ga.initialize({ clientId: GD_WEB_CLIENT, scopes: [GD_SCOPE], grantOfflineAccess: false }); gdReady = true; }
  const u = await ga.signIn();
  const token = u && u.authentication && u.authentication.accessToken;
  if (!token) throw new Error('Google did not give access');
  const email = (u && u.email) || '';
  return { token, email };
}
function gdXhr(tok, url, opts, onProgress) {
  return new Promise((resolve, reject) => {
    const o = opts || {};
    const xhr = new XMLHttpRequest();
    xhr.open(o.method || 'GET', url, true);
    xhr.timeout = 45000;
    xhr.setRequestHeader('Authorization', 'Bearer ' + tok);
    const hdrs = o.headers || {};
    Object.keys(hdrs).forEach(k => xhr.setRequestHeader(k, hdrs[k]));
    if (onProgress) {
      if (o.body != null && xhr.upload) {
        xhr.upload.onprogress = e => { if (e.lengthComputable && e.total > 0) onProgress(e.loaded, e.total); };
      } else {
        xhr.onprogress = e => { if (e.total > 0) onProgress(e.loaded, e.total); else if (o.totalBytes > 0) onProgress(e.loaded, o.totalBytes); };
      }
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.responseText);
      else { const e = new Error('Drive error ' + xhr.status); e.status = xhr.status; reject(e); }
    };
    xhr.onerror = () => reject(new Error('NetworkError'));
    xhr.ontimeout = () => reject(new Error('NetworkError: request timed out'));
    xhr.send(o.body != null ? o.body : null);
  });
}
async function gdCall(tok, url, opts) {
  const r = await fetchWithTimeout(url, Object.assign({}, opts, { headers: Object.assign({ Authorization: 'Bearer ' + tok }, (opts && opts.headers) || {}) }), 30000);
  if (!r.ok) { const e = new Error('Drive error ' + r.status); e.status = r.status; throw e; }
  return r;
}
async function gdFind(tok) {
  const q = encodeURIComponent("name='" + GD_NAME + "' and trashed=false");
  const r = await gdCall(tok, 'https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&orderBy=modifiedTime%20desc&fields=files(id,modifiedTime,size)&q=' + q);
  const j = await r.json();
  return (j.files && j.files[0]) || null;
}
async function gdPut(tok, id, text, onProgress) {
  if (id) {
    await gdXhr(tok, 'https://www.googleapis.com/upload/drive/v3/files/' + id + '?uploadType=media', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: text }, onProgress);
    return;
  }
  const bd = 'vnbd' + uid();
  const body = '--' + bd + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify({ name: GD_NAME, parents: ['appDataFolder'] }) +
    '\r\n--' + bd + '\r\nContent-Type: application/json\r\n\r\n' + text + '\r\n--' + bd + '--';
  await gdXhr(tok, 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + bd }, body }, onProgress);
}
function gdErr(e) {
  const m = String((e && (e.message || e.error || e.code)) || e || '');
  if (/cancel|12501|closed/i.test(m)) return 'Sign-in cancelled';
  if (e && (e.status === 401 || e.status === 403)) return 'Google Drive refused access. It can take a few hours after setup.';
  if (/Failed to fetch|NetworkError|network/i.test(m)) return 'Could not reach Google Drive. Check your connection.';
  return 'Google Drive: ' + m.slice(0, 80);
}
async function gdAskPin(sub) {
  return !!(await confirmCurrentPin(sub));
}
async function gdBackup() {
  if (gdBusy) { toast('Google Drive operation already in progress'); return; }
  gdBusy = true;
  let prog = null;
  try {
    await chain;
    const text = backupText();
    const sizeText = gdFormatBytes(enc.encode(text).length);
    prog = gdProgress('Backing up to Google Drive');
    prog.update('Choose your Google account…', { indet: true });
    pickerOpen = true;
    let auth;
    try { auth = await gdAuth(); }
    finally { hiddenAt = 0; setTimeout(() => { pickerOpen = false; }, 1000); }
    const { token, email } = auth;
    const acct = email || 'Google account';
    const checkRows = [['Account', acct], sizeText ? ['Backup size', sizeText] : null];
    prog.update('Checking existing backup…', { rows: checkRows, indet: true });
    const f = await gdFind(token);
    prog.close();
    prog = null;
    const kv = (k, v) => h('div', {}, h('span', { text: k }), h('strong', { text: v }));
    const existingText = f ? new Date(f.modifiedTime).toLocaleString() : 'None yet';
    const confirmBody = h('div', {},
      h('div', { class: 'about-kv' },
        kv('Account', acct),
        kv('Existing backup', existingText),
        sizeText ? kv('Backup size', sizeText) : null
      ),
      h('p', { text: f ? 'This replaces your previous encrypted backup in this Google account.' : 'This uploads an encrypted copy of your notes to this Google account.' })
    );
    const ok = await modal({
      title: 'Back up to Google Drive?',
      body: confirmBody,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Back up now', value: true, primary: true }]
    });
    if (!ok) return;
    if (!(await gdAskPin('Confirm your PIN to back up to ' + acct + '.'))) return;
    prog = gdProgress('Backing up to Google Drive');
    prog.update('Uploading encrypted backup…', { rows: checkRows, pct: 0 });
    await gdPut(token, f && f.id, text, (loaded, total) => {
      prog.update('Uploading encrypted backup…', { rows: checkRows, pct: (loaded / total) * 100 });
    });
    const now = Date.now();
    localStorage.setItem('vn_gdlast', String(now));
    if (email) localStorage.setItem('vn_gdacct', email); else localStorage.removeItem('vn_gdacct');
    prog.update('Backup complete!', { rows: [['Account', acct], ['Backed up', new Date(now).toLocaleString()], sizeText ? ['Backup size', sizeText] : null], pct: 100 });
    await new Promise(r => setTimeout(r, 700));
    prog.close();
    prog = null;
    toast('Backed up to Google Drive' + (email ? ' (' + email + ')' : ''));
  } catch (e) {
    if (prog) prog.close();
    toast(gdErr(e));
  } finally {
    if (prog) prog.close();
    gdBusy = false;
  }
}
async function gdRestore() {
  if (gdBusy) { toast('Google Drive operation already in progress'); return; }
  gdBusy = true;
  let prog = null;
  try {
    prog = gdProgress('Restore from Google Drive');
    prog.update('Choose your Google account…', { indet: true });
    pickerOpen = true;
    let auth;
    try { auth = await gdAuth(); }
    finally { hiddenAt = 0; setTimeout(() => { pickerOpen = false; }, 1000); }
    const { token, email } = auth;
    const acct = email || 'Google account';
    prog.update('Looking for backup…', { rows: [['Account', acct]], indet: true });
    const f = await gdFind(token);
    prog.close();
    prog = null;
    if (!f) { toast('No backup found in ' + acct); return; }
    const createdText = new Date(f.modifiedTime).toLocaleString();
    const sizeText = gdFormatBytes(f.size);
    const kv = (k, v) => h('div', {}, h('span', { text: k }), h('strong', { text: v }));
    const confirmBody = h('div', {},
      h('div', { class: 'about-kv' },
        kv('Account', acct),
        kv('Backup created', createdText),
        sizeText ? kv('Backup size', sizeText) : null
      ),
      h('p', { text: 'This replaces every note on this phone with that backup, and you will need the PIN that was in use when it was made.' })
    );
    const ok = await modal({
      title: 'Restore from Google Drive?',
      body: confirmBody,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Restore', value: true, primary: true }]
    });
    if (!ok) return;
    if (!(await gdAskPin('Confirm your PIN to restore from ' + acct + '.'))) return;
    const rows = [['Account', acct], ['Backup created', createdText], sizeText ? ['Backup size', sizeText] : null];
    prog = gdProgress('Restoring from Google Drive');
    prog.update('Downloading encrypted backup…', { rows, pct: 0 });
    const rawText = await gdXhr(token, 'https://www.googleapis.com/drive/v3/files/' + f.id + '?alt=media', { totalBytes: +f.size || 0 }, (loaded, total) => {
      prog.update('Downloading encrypted backup…', { rows, pct: (loaded / total) * 100 });
    });
    prog.update('Applying backup…', { rows, pct: 100 });
    let obj; try { obj = JSON.parse(rawText); } catch (e) { obj = null; }
    if (!(await applyBackup(obj))) { prog.close(); prog = null; return; }
    localStorage.setItem('vn_gdlast', String(new Date(f.modifiedTime).getTime() || Date.now()));
    if (email) localStorage.setItem('vn_gdacct', email);
    prog.close();
    prog = null;
    lockNow();
  } catch (e) {
    if (prog) prog.close();
    toast(gdErr(e));
  } finally {
    if (prog) prog.close();
    gdBusy = false;
  }
}

/* ============ labels ============ */
const cleanLabel = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 40);
function sortLabels() { labels.sort((a, b) => a.localeCompare(b)); }
function ensureLabel(name) {
  const c = cleanLabel(name); if (!c) return '';
  const ex = labels.find(l => l.toLowerCase() === c.toLowerCase());
  if (ex) return ex;
  labels.push(c); sortLabels(); return c;
}
function renderChips() {
  const c = $('#chips');
  if (activeLabel && !labels.includes(activeLabel)) activeLabel = null;
  c.replaceChildren(); c.hidden = !labels.length;
  if (!labels.length) return;
  c.append(h('button', { class: 'chip' + (!activeLabel ? ' on' : ''), text: 'All notes', onclick: () => { activeLabel = null; renderChips(); render(); } }));
  labels.forEach(l => c.append(h('button', { class: 'chip' + (activeLabel === l ? ' on' : ''), text: l, onclick: () => { activeLabel = l; renderChips(); render(); } })));
}
function fillEditorLabels() {
  const box = $('#edLabels'); box.replaceChildren();
  ed.n.labels.forEach(l => box.append(h('button', { class: 'chip', text: l, 'aria-label': 'Label ' + l + '. Change labels', onclick: () => { syncEd(); openLabelSheet('pick'); } })));
  box.append(h('button', { class: 'chip add', text: ed.n.labels.length ? 'Edit labels' : 'Add label', onclick: () => { syncEd(); openLabelSheet('pick'); } }));
}
function renameLabel(oldN, newN) {
  newN = cleanLabel(newN);
  if (!newN || newN === oldN) return;
  const exist = labels.find(l => l !== oldN && l.toLowerCase() === newN.toLowerCase());
  const target = exist || newN;
  notes.forEach(n => { if (n.labels.includes(oldN)) n.labels = Array.from(new Set(n.labels.map(l => l === oldN ? target : l))); });
  labels = labels.filter(l => l !== oldN);
  if (!labels.includes(target)) labels.push(target);
  sortLabels();
  if (activeLabel === oldN) activeLabel = target;
  persist();
}
function deleteLabel(name) {
  notes.forEach(n => { n.labels = n.labels.filter(l => l !== name); });
  labels = labels.filter(l => l !== name);
  if (activeLabel === name) activeLabel = null;
  persist();
}
let lblMode = 'manage';
function openLabelSheet(mode) {
  lblMode = mode; buildLabelSheet(); $('#lbl').hidden = false;
  pushOverlay(() => {
    $('#lbl').hidden = true;
    if (mode === 'pick' && ed) fillEditorLabels(); else { renderChips(); render(); }
  });
}
function buildLabelSheet() {
  const b = $('#lblBody'); b.replaceChildren();
  $('#lblTitle').textContent = lblMode === 'pick' ? 'Add labels to this note' : 'Labels';
  const input = h('input', { type: 'text', placeholder: 'Create a label', maxlength: '40', 'aria-label': 'New label name' });
  const add = () => {
    const c = ensureLabel(input.value); if (!c) return;
    if (lblMode === 'pick' && !ed.n.labels.includes(c)) ed.n.labels.push(c);
    persist(); buildLabelSheet();
  };
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
  b.append(h('div', { class: 'newlbl' }, input, h('button', { class: 'btn p', text: 'Add', onclick: add })));
  if (!labels.length) b.append(h('p', { class: 'fine', text: 'No labels yet. Create one above, then tick it on any note.' }));
  labels.forEach(l => {
    if (lblMode === 'pick') {
      const on = ed.n.labels.includes(l);
      b.append(h('button', { class: 'row', role: 'checkbox', 'aria-checked': String(on), onclick: () => {
        ed.n.labels = on ? ed.n.labels.filter(x => x !== l) : ed.n.labels.concat(l); buildLabelSheet();
      } }, h('span', { class: 'cbox' + (on ? ' on' : '') }, on ? icon('check') : null), h('b', { text: l })));
    } else {
      const count = notes.filter(n => n.labels.includes(l)).length;
      b.append(h('button', { class: 'row', onclick: () => editLabel(l) }, icon('tag'),
        h('span', { class: 'rl' }, h('b', { text: l }), h('small', { text: count + (count === 1 ? ' note' : ' notes') }))));
    }
  });
}
async function editLabel(name) {
  const input = h('input', { type: 'text', maxlength: '40', 'aria-label': 'Label name' }); input.value = name;
  const r = await modal({ title: 'Edit label', body: [
      h('p', { text: 'Deleting a label keeps your notes. It only removes the label from them.' }), input],
    buttons: [{ label: 'Cancel', value: null }, { label: 'Delete', value: 'delete', danger: true }, { label: 'Save', value: 'save', primary: true }] });
  if (r === 'save') renameLabel(name, input.value);
  else if (r === 'delete') deleteLabel(name);
  if (r && !$('#lbl').hidden) buildLabelSheet();
}

/* ============ dialog helper ============ */
function modal({ title, text, body, buttons }) {
  return new Promise(res => {
    const m = $('#modal'); $('#mTitle').textContent = title;
    const mb = $('#mBody'); mb.replaceChildren();
    if (text) mb.append(h('p', { text }));
    if (body) mb.append(body);
    const acts = $('#mActs'); acts.replaceChildren();
    let result = null;
    buttons.forEach(b => acts.append(h('button', {
      class: 'btn' + (b.primary ? ' p' : '') + (b.danger ? ' d' : ''), text: b.label,
      onclick: () => { result = b.value; closeTop(); }
    })));
    m.hidden = false;
    pushOverlay(() => { m.hidden = true; res(result); });
  });
}

/* ============ export ============ */
const today = () => new Date().toISOString().slice(0, 10);
function notesToText() {
  const sorted = notes.slice().sort((a, b) => b.updated - a.updated);
  return 'Vault Notes export, ' + today() + '\n\n' + sorted.map(n => {
    const out = [n.title ? '# ' + n.title : '# (no title)'];
    const bits = [];
    if (n.pinned) bits.push('pinned');
    if (n.archived) bits.push('archived');
    if (n.labels.length) bits.push('labels: ' + n.labels.join(', '));
    bits.push('edited ' + new Date(n.updated).toLocaleString());
    out.push(bits.join(' | '), '');
    if (n.type === 'list') n.items.forEach(i => out.push((i.done ? '- [x] ' : '- [ ] ') + i.t));
    else out.push(n.body);
    return out.join('\n');
  }).join('\n\n---\n\n') + '\n';
}
function notesToJson() {
  return JSON.stringify({
    app: 'vault-notes-export', v: 1, exported: new Date().toISOString(), labels,
    notes: notes.map(n => ({ type: n.type, title: n.title, body: n.body, items: n.items, color: n.color, pinned: n.pinned, archived: n.archived, labels: n.labels, updated: n.updated }))
  }, null, 2);
}
async function shareFile(name, text) {
  const pl = (window.Capacitor && window.Capacitor.Plugins) || {};
  try {
    const list = JSON.parse(localStorage.getItem('vn_exports') || '[]'); list.push(name);
    localStorage.setItem('vn_exports', JSON.stringify(list));
    const r = await pl.Filesystem.writeFile({ path: name, data: text, directory: 'CACHE', encoding: 'utf8' });
    await pl.Share.share({ title: name, dialogTitle: 'Save or send your export', url: r.uri });
    return 'shared';
  } catch (e) {
    try { await navigator.clipboard.writeText(text); return 'copied'; } catch (_) { return 'failed'; }
  }
}
async function cleanExports() {
  const list = JSON.parse(localStorage.getItem('vn_exports') || '[]');
  if (!list.length) return;
  const fs = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem;
  for (const name of list) { try { if (fs) await fs.deleteFile({ path: name, directory: 'CACHE' }); } catch (e) {} }
  localStorage.removeItem('vn_exports');
}
async function exportNotes() {
  if (!notes.length) { toast('You have no notes to export yet'); return; }
  if (!(await confirmCurrentPin('Exported files are not encrypted, so confirm it is you.'))) return;
  const fmt = await modal({
    title: 'Export ' + notes.length + (notes.length === 1 ? ' note' : ' notes'),
    text: 'The file is not encrypted. Anyone who gets it can read your notes, so store it somewhere private. Choose JSON if you want to import it back later.',
    buttons: [{ label: 'Cancel', value: null }, { label: 'Text (.txt)', value: 'txt' }, { label: 'JSON (.json)', value: 'json', primary: true }]
  });
  if (!fmt) return;
  const name = 'vault-notes-' + today() + '-' + Date.now().toString(36).slice(-4) + '.' + fmt;
  const res = await shareFile(name, fmt === 'txt' ? notesToText() : notesToJson());
  if (res === 'copied') toast('Sharing is not available here, so the notes were copied instead');
  else if (res === 'failed') toast('Could not export your notes');
}

/* ============ import (Google Keep Takeout or a Vault Notes export) ============ */
const KEEP_COLORS = { DEFAULT: 0, RED: 1, ORANGE: 2, YELLOW: 2, BROWN: 2, GREEN: 3, TEAL: 4, BLUE: 5, CERULEAN: 5, PURPLE: 6, PINK: 7, GRAY: 0 };
function fromKeep(o) {
  if (o.isTrashed) return null;
  const isList = Array.isArray(o.listContent);
  const items = isList ? o.listContent.map(i => ({ t: String(i.text || ''), done: !!i.isChecked })).filter(i => i.t.trim()) : [];
  const body = isList ? '' : String(o.textContent || '');
  const title = String(o.title || '');
  if (!title.trim() && !body.trim() && !items.length) return null;
  return { id: uid(), type: isList ? 'list' : 'text', title, body, items,
    color: KEEP_COLORS[o.color] || 0, pinned: !!o.isPinned, archived: !!o.isArchived,
    labels: (o.labels || []).map(l => cleanLabel(l && l.name)).filter(Boolean),
    updated: Math.round((+o.userEditedTimestampUsec || Date.now() * 1000) / 1000) };
}
function fromOwn(o) {
  const isList = o.type === 'list';
  const items = isList && Array.isArray(o.items) ? o.items.map(i => ({ t: String(i.t || ''), done: !!i.done })).filter(i => i.t.trim()) : [];
  const body = isList ? '' : String(o.body || '');
  const title = String(o.title || '');
  if (!title.trim() && !body.trim() && !items.length) return null;
  return { id: uid(), type: isList ? 'list' : 'text', title, body, items,
    color: Math.min(7, Math.max(0, +o.color || 0)), pinned: !!o.pinned, archived: !!o.archived,
    labels: Array.isArray(o.labels) ? o.labels.map(cleanLabel).filter(Boolean) : [], updated: +o.updated || Date.now() };
}
const dupKey = n => [n.type, n.title.trim(), n.body.trim(), n.items.map(i => (i.done ? '1:' : '0:') + i.t.trim()).join('\n')].join('\u0001');

// Zip reader: reads only the directory and the .json entries, so big Takeout zips (with photos) are fine
async function readZip(file) {
  const size = file.size;
  const tail = new Uint8Array(await file.slice(Math.max(0, size - 66000), size).arrayBuffer());
  const tdv = new DataView(tail.buffer);
  let e = tail.length - 22;
  while (e >= 0 && tdv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('This does not look like a zip file');
  const count = tdv.getUint16(e + 10, true), cdSize = tdv.getUint32(e + 12, true), cdOff = tdv.getUint32(e + 16, true);
  if (cdOff === 0xFFFFFFFF) throw new Error('This zip is too large to read. Download Takeout in smaller parts.');
  const cd = new Uint8Array(await file.slice(cdOff, cdOff + cdSize).arrayBuffer());
  const dv = new DataView(cd.buffer);
  const out = []; let off = 0;
  for (let i = 0; i < count; i++) {
    if (off + 46 > cd.length || dv.getUint32(off, true) !== 0x02014b50) break;
    const method = dv.getUint16(off + 10, true), csize = dv.getUint32(off + 20, true), usize = dv.getUint32(off + 24, true);
    const nlen = dv.getUint16(off + 28, true), xlen = dv.getUint16(off + 30, true), clen = dv.getUint16(off + 32, true);
    const lho = dv.getUint32(off + 42, true);
    const name = dec.decode(cd.subarray(off + 46, off + 46 + nlen));
    off += 46 + nlen + xlen + clen;
    if (!/\.json$/i.test(name)) continue;
    if (csize === 0xFFFFFFFF || usize === 0xFFFFFFFF || lho === 0xFFFFFFFF) throw new Error('This zip uses ZIP64 entries. Unzip it and pick the .json files instead.');
    if (usize > 10 * 1024 * 1024) continue;
    const head = new DataView(await file.slice(lho, lho + 30).arrayBuffer());
    const start = lho + 30 + head.getUint16(26, true) + head.getUint16(28, true);
    const data = file.slice(start, start + csize);
    let text;
    if (method === 0) text = await data.text();
    else if (method === 8) {
      if (typeof DecompressionStream === 'undefined') throw new Error('This phone cannot unzip here. Unzip the file and pick the .json files instead.');
      text = await new Response(data.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    } else continue;
    if (text.length > 10 * 1024 * 1024) continue;
    out.push({ name, text });
  }
  return out;
}
async function openImport() {
  let picked = null;
  const input = h('input', { type: 'file', multiple: '', hidden: '' });
  input.addEventListener('click', () => { pickerOpen = true; });
  input.addEventListener('change', () => { pickerOpen = false; picked = Array.from(input.files); closeTop(); });
  const body = h('div', {},
    h('ol', {},
      h('li', { text: 'On a computer or phone, open takeout.google.com.' }),
      h('li', { text: 'Choose "Deselect all", then tick only Keep, and create the export.' }),
      h('li', { text: 'Download the .zip to this phone, then pick it below. You can also pick the .json note files.' })),
    h('p', { text: 'Text, checklists, colors, labels, pins and archived notes come across. Images and drawings do not, and trashed notes are skipped. Notes you already have are not duplicated.' }),
    h('label', { class: 'btn p', onclick: () => { pickerOpen = true; } }, 'Choose files', input));
  await modal({ title: 'Import from Google Keep', body, buttons: [{ label: 'Cancel', value: null }] });
  if (picked && picked.length) importFiles(picked);
}
async function importFiles(files) {
  try { await importFilesInner(files); }
  catch (e) { await modal({ title: 'Import failed', text: (e && e.message) || 'Something went wrong while importing.', buttons: [{ label: 'Close', value: true, primary: true }] }); }
}
async function importFilesInner(files) {
  toast('Importing…');
  const objs = []; let bad = 0;
  let firstErr = '';
  for (const f of files) {
    try {
      const u = new Uint8Array(await f.slice(0, 2).arrayBuffer());
      if (u[0] === 0x50 && u[1] === 0x4B) {
        for (const en of await readZip(f)) { try { objs.push(JSON.parse(en.text)); } catch (_) { bad++; } }
      } else objs.push(JSON.parse(await f.text()));
    } catch (e) { bad++; if (!firstErr) firstErr = e && e.message ? e.message : String(e); }
  }
  const cand = []; let skipped = 0;
  const take = o => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(take); return; }
    if (o.app === 'vault-notes-export' && Array.isArray(o.notes)) { o.notes.forEach(x => { const n = fromOwn(x); if (n) cand.push(n); else skipped++; }); return; }
    if ('userEditedTimestampUsec' in o || 'textContent' in o || 'listContent' in o) { const n = fromKeep(o); if (n) cand.push(n); else skipped++; }
  };
  objs.forEach(take);
  const seen = new Set(notes.map(dupKey)); let added = 0, dups = 0;
  cand.forEach(n => {
    const k = dupKey(n);
    if (seen.has(k)) { dups++; return; }
    seen.add(k);
    n.labels = Array.from(new Set(n.labels.map(ensureLabel).filter(Boolean)));
    notes.push(n); added++;
  });
  if (added) { persist(); renderChips(); render(); }
  const lines = [];
  if (added) lines.push('Imported ' + added + (added === 1 ? ' note.' : ' notes.'));
  else lines.push('No new notes were found in those files.');
  if (dups) lines.push(dups + ' already here, so skipped.');
  if (skipped) lines.push(skipped + ' skipped (trashed or empty).');
  if (bad) lines.push(bad + ' file(s) could not be read' + (firstErr ? ' (' + firstErr + ')' : '') + '. If the zip fails, unzip it and pick the .json files from the Keep folder.');
  await modal({ title: 'Import finished', text: lines.join(' '), buttons: [{ label: 'Done', value: true, primary: true }] });
}

/* ============ about & app updates ============ */
function formatBuildDate(iso) {
  if (!iso) return 'Local build';
  const d = new Date(iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleString();
}
async function openAbout() {
  const archivedCount = notes.filter(n => n.archived).length;
  const activeCount = notes.length - archivedCount;
  const lastBackup = +localStorage.getItem('vn_gdlast') || 0;
  const lastAcct = localStorage.getItem('vn_gdacct') || '';
  const kv = (k, v) => h('div', {}, h('span', { text: k }), h('strong', { text: v }));
  const body = h('div', {},
    h('p', { text: 'Private Keep-style notes encrypted locally with your PIN and optional fingerprint unlock.' }),
    h('div', { class: 'about-kv' },
      kv('Version', 'v' + BUILD.version),
      kv('Build', BUILD.commit || 'dev'),
      kv('Built', formatBuildDate(BUILD.builtAt)),
      kv('Notes', activeCount + ' active · ' + archivedCount + ' archived'),
      kv('Labels', String(labels.length)),
      kv('Last Drive backup', lastBackup ? new Date(lastBackup).toLocaleString() + (lastAcct ? ' · ' + lastAcct : '') : 'Never'),
      kv('Encryption', 'AES-256-GCM · PBKDF2 (' + ((meta && meta.iter) || KDF_ITER).toLocaleString() + ')'),
      kv('Screen capture', 'Blocked on Android (FLAG_SECURE)')
    )
  );
  const act = await modal({
    title: 'About Vault Notes',
    body,
    buttons: [
      { label: 'Check for updates', value: 'updates' },
      { label: 'Close', value: null, primary: true }
    ]
  });
  if (act === 'updates') openUpdates();
}

async function fetchWithTimeout(url, opts, ms) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), ms || 15000);
  try { return await fetch(url, Object.assign({}, opts, { signal: ac.signal })); }
  finally { clearTimeout(timer); }
}
async function sha256Hex(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  let out = '';
  for (let i = 0; i < digest.length; i++) out += digest[i].toString(16).padStart(2, '0');
  return out;
}
async function ghReleaseInfo() {
  const r = await fetchWithTimeout('https://api.github.com/repos/' + BUILD.repo + '/releases/tags/latest', {
    headers: { Accept: 'application/vnd.github+json' }
  }, 15000);
  if (r.status === 403 || r.status === 429) throw new Error('GitHub rate limit reached. Try again later or open Releases in your browser.');
  if (r.status === 404) throw new Error('No "latest" release was found.');
  if (!r.ok) throw new Error('GitHub returned HTTP ' + r.status);
  const rel = await r.json();
  const assets = Array.isArray(rel.assets) ? rel.assets : [];
  const apk = assets.find(a => /\.apk$/i.test(a.name)) || null;
  let remoteCommit = '', remoteBuiltAt = rel.published_at || '', remoteVersion = '';
  if (rel.body) {
    const mc = /commit\s+([0-9a-f]{7,40})/i.exec(rel.body);
    if (mc) remoteCommit = mc[1].slice(0, 7);
    const mv = /\bv(\d+\.\d+\.\d+)\b/i.exec(rel.body);
    if (mv) remoteVersion = mv[1];
  }
  if (!remoteVersion && rel.name) {
    const mv2 = /\bv(\d+\.\d+\.\d+)\b/i.exec(rel.name);
    if (mv2) remoteVersion = mv2[1];
  }
  return { apk, commit: remoteCommit, builtAt: remoteBuiltAt, version: remoteVersion, url: rel.html_url || RELEASES_URL };
}
async function downloadReleaseApk(apk) {
  const pl = (window.Capacitor && window.Capacitor.Plugins) || {};
  const directUrl = apk.browser_download_url || apk.url;
  const expectedSha = typeof apk.digest === 'string' && /^sha256:[0-9a-f]{64}$/i.test(apk.digest) ? apk.digest.slice(7).toLowerCase() : '';

  if (pl.Filesystem && pl.Filesystem.downloadFile) {
    const name = 'vault-notes-update.apk';
    const list = JSON.parse(localStorage.getItem('vn_exports') || '[]');
    if (!list.includes(name)) { list.push(name); localStorage.setItem('vn_exports', JSON.stringify(list)); }
    try {
      const dl = await pl.Filesystem.downloadFile({ url: directUrl, path: name, directory: 'CACHE' });
      if (expectedSha && pl.Filesystem.readFile) {
        const read = await pl.Filesystem.readFile({ path: name, directory: 'CACHE' });
        if (read && typeof read.data === 'string') {
          const gotSha = await sha256Hex(unb64(read.data));
          if (gotSha !== expectedSha) {
            try { await pl.Filesystem.deleteFile({ path: name, directory: 'CACHE' }); } catch (_) {}
            throw new Error('Downloaded APK failed SHA-256 verification. Please try again.');
          }
        }
      }
      if (pl.ApkInstaller && pl.ApkInstaller.installApk) {
        const inst = await pl.ApkInstaller.installApk({ fileName: name });
        if (inst && inst.status === 'permission_required') return 'permission_required';
        return 'launched';
      }
      let fileUrl = dl && dl.path;
      if (fileUrl && !/^(file|content):\/\//i.test(fileUrl) && pl.Filesystem.getUri) {
        const u = await pl.Filesystem.getUri({ path: name, directory: 'CACHE' });
        if (u && u.uri) fileUrl = u.uri;
      }
      if (pl.Share && fileUrl) {
        await pl.Share.share({ title: apk.name || 'vault-notes.apk', dialogTitle: 'Install Vault Notes update', url: fileUrl });
        return 'shared';
      }
      return 'downloaded';
    } catch (e) {
      if (e && /SHA-256/i.test(e.message || '')) throw e;
      if (directUrl) {
        window.open(directUrl, '_blank', 'noopener');
        return 'browser';
      }
      throw e;
    }
  }
  window.open(directUrl, '_blank', 'noopener');
  return 'browser';
}
async function openUpdates() {
  const statusEl = h('p', { class: 'upd-status', text: 'Current build: v' + BUILD.version + ' (' + (BUILD.commit || 'dev') + ')' });
  const dlBtn = h('button', { class: 'btn p', text: 'Update now', hidden: '' });
  const checkBtn = h('button', { class: 'btn p', text: 'Check now' });
  let latest = null;
  let busy = false;

  const setStatus = (msg, kind) => {
    statusEl.textContent = msg;
    statusEl.className = 'upd-status' + (kind ? ' ' + kind : '');
  };
  const runCheck = async () => {
    if (busy) return;
    busy = true; dlBtn.hidden = true;
    setStatus('Checking GitHub Releases…');
    try {
      latest = await ghReleaseInfo();
      const localC = (BUILD.commit || '').slice(0, 7);
      const remoteC = (latest.commit || '').slice(0, 7);
      if (remoteC && localC && localC !== 'dev' && remoteC === localC) {
        setStatus('You are up to date (commit ' + remoteC + ').', 'ok');
      } else if (remoteC) {
        setStatus('Update available: ' + (latest.version ? 'v' + latest.version + ' ' : '') + '(' + remoteC + ')' + (latest.builtAt ? ' · built ' + formatBuildDate(latest.builtAt) : ''), 'ok');
        if (latest.apk) dlBtn.hidden = false;
      } else {
        setStatus('Latest release found' + (latest.builtAt ? ' (' + formatBuildDate(latest.builtAt) + ')' : '') + '.', 'ok');
        if (latest.apk) dlBtn.hidden = false;
      }
    } catch (e) {
      latest = null;
      setStatus(e && e.message ? e.message : 'Could not check for updates.', 'err');
    } finally { busy = false; }
  };

  checkBtn.addEventListener('click', runCheck);
  dlBtn.addEventListener('click', async () => {
    if (busy || !latest || !latest.apk) return;
    busy = true;
    setStatus('Downloading and verifying update…');
    try {
      const res = await downloadReleaseApk(latest.apk);
      if (res === 'launched') setStatus('Update verified. Confirm "Update" in the Android installer prompt.', 'ok');
      else if (res === 'permission_required') setStatus('Allow "Install unknown apps" for Vault Notes, then tap Update now again.', 'ok');
      else if (res === 'shared') setStatus('APK verified. Open it from the share sheet to install.', 'ok');
      else if (res === 'browser') setStatus('Opening APK download in your browser…', 'ok');
      else setStatus('APK downloaded and verified.', 'ok');
    } catch (e) {
      setStatus(e && e.message ? e.message : 'Could not download APK.', 'err');
    } finally { busy = false; }
  });

  const body = h('div', {},
    statusEl,
    h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, checkBtn, dlBtn)
  );
  const act = await modal({
    title: 'App updates',
    body,
    buttons: [
      { label: 'Open Releases', value: 'open' },
      { label: 'Close', value: null, primary: true }
    ]
  });
  if (act === 'open') window.open(RELEASES_URL, '_blank', 'noopener');
}

/* ============ wiring ============ */
$('#q').addEventListener('input', e => { query = e.target.value; render(); });
$('#lbl').addEventListener('click', e => { if (e.target.id === 'lbl') closeTop(); });
$('#btnLock').addEventListener('click', lockNow);
$('#btnMenu').addEventListener('click', openSheet);
$('#btnView').addEventListener('click', () => { gridView = !gridView; localStorage.setItem('vn_grid', gridView ? '1' : '0'); updateChrome(); render(); });
$('#btnBackNotes').addEventListener('click', () => closeTop());
$('#newNote').addEventListener('click', () => openEditor(null, 'text'));
$('#newList').addEventListener('click', () => openEditor(null, 'list'));

function minimizeApp() {
  const a = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (a && a.minimizeApp) a.minimizeApp();
}
function onBackButton() {
  if (!$('#pad').hidden) {                       // PIN screen
    if (!$('#padCancel').hidden) deliver(null); else minimizeApp();
    return;
  }
  if (stack.length) { closeTop(); return; }      // editor, menu, dialogs, archive
  if (!$('#toast').hidden) $('#toast').hidden = true;
  minimizeApp();
}

(async function init() {
  try {
    const a = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (a && a.addListener) a.addListener('backButton', onBackButton);
  } catch (e) {}
  document.querySelectorAll('[data-i]').forEach(e => e.prepend(icon(e.dataset.i)));
  $('#padIcon').append(icon('lock'));
  buildKeys(); renderDots();
  cleanExports();
  try { const nb = NB(); if (nb) { const r = await nb.isAvailable(); bioAvail = !!(r && r.isAvailable); } } catch (e) {}
  unlockFlow();
})();
})();
