'use strict';


const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const esc = value => String(value).replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);
const up = value => String(value).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z]/g, '');
const nz = value => String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const fd = value => value.split('-').reverse().join('/');

/* Tema chiaro/scuro: transizione circolare dal selettore, con fallback morbido. */
const th = $('#th');
const themeSwitch = th.closest('.switch');
let brandArtworkReady = false;
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.content = theme === 'dark' ? '#171717' : '#efede5';
  const dark = theme === 'dark';
  th.checked = dark;
  th.setAttribute('aria-label', dark ? 'Passa al tema chiaro' : 'Passa al tema scuro');
  th.title = dark ? 'Passa al tema chiaro' : 'Passa al tema scuro';
  if (themeSwitch) themeSwitch.title = th.title;
  if (brandArtworkReady) refreshBrandArtwork();
}
function setTheme(theme, animate = false) {
  const root = document.documentElement;
  if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    applyTheme(theme);
    return;
  }
  const rect = themeSwitch?.getBoundingClientRect();
  if (rect) {
    root.style.setProperty('--theme-x', `${rect.left + rect.width / 2}px`);
    root.style.setProperty('--theme-y', `${rect.top + rect.height / 2}px`);
  }
  themeSwitch?.classList.add('is-changing');
  if (typeof document.startViewTransition === 'function') {
    const transition = document.startViewTransition(() => applyTheme(theme));
    const clearTransitionState = () => {
      themeSwitch?.classList.remove('is-changing');
      root.style.removeProperty('--theme-x');
      root.style.removeProperty('--theme-y');
    };
    transition.finished.then(clearTransitionState, clearTransitionState);
  } else {
    root.classList.add('theme-fading');
    applyTheme(theme);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => root.classList.remove('theme-fading'));
    });
    window.setTimeout(() => {
      themeSwitch?.classList.remove('is-changing');
      root.style.removeProperty('--theme-x');
      root.style.removeProperty('--theme-y');
    }, 650);
  }
}
let initialTheme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
try {
  const savedTheme = localStorage.getItem('cflab-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') initialTheme = savedTheme;
} catch (_) { /* La pagina funziona anche senza storage. */ }
setTheme(initialTheme);
th.addEventListener('change', () => {
  const next = th.checked ? 'dark' : 'light';
  setTheme(next, true);
  try { localStorage.setItem('cflab-theme', next); } catch (_) { /* Preferenza non persistita. */ }
});
$('#year').textContent = new Date().getFullYear();

/* Marchio originale del progetto: disegnato su canvas e riutilizzato come favicon e nel PDF. */
function drawBrandMark(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return '';
  const size = canvas.width;
  context.clearRect(0, 0, size, size);
  const night = document.documentElement.dataset.theme === 'dark';
  context.fillStyle = night ? '#222222' : '#405866';
  context.beginPath();
  context.roundRect(2, 2, size - 4, size - 4, 17);
  context.fill();
  context.fillStyle = night ? '#f2f2f2' : '#f2f0e9';
  context.beginPath();
  context.roundRect(18, 10, 36, 51, 5);
  context.fill();
  context.fillStyle = night ? '#bcbcbc' : '#d7dfdc';
  context.beginPath();
  context.moveTo(43, 10);
  context.lineTo(54, 21);
  context.lineTo(43, 21);
  context.closePath();
  context.fill();
  context.strokeStyle = night ? '#3d3d3d' : '#7b8d8d';
  context.lineWidth = 3.2;
  context.lineCap = 'round';
  [[25, 29, 45], [25, 37, 45], [25, 45, 37]].forEach(([x1, y, x2]) => {
    context.beginPath(); context.moveTo(x1, y); context.lineTo(x2, y); context.stroke();
  });
  context.fillStyle = night ? '#a82e35' : '#718c7d';
  context.beginPath();
  context.arc(47, 49, 9, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = '#f7f5ef';
  context.lineWidth = 2.4;
  context.beginPath();
  context.moveTo(43, 49); context.lineTo(46, 52); context.lineTo(51, 46); context.stroke();
  try { return canvas.toDataURL('image/png'); } catch (_) { return ''; }
}
const brandCanvas = $('.brand-mark');
let brandLogoData = '';
function refreshBrandArtwork() {
  $$('.brand-mark').forEach(canvas => {
    const data = drawBrandMark(canvas);
    if (canvas === brandCanvas) brandLogoData = data;
  });
  if (brandLogoData && $('#site-favicon')) $('#site-favicon').href = brandLogoData;
}
refreshBrandArtwork();
brandArtworkReady = true;

/* Un breve suono discreto accompagna il caricamento, solo dopo un'interazione dell'utente. */
let soundContext = null;
function playLoadingCue(delay = 0) {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    soundContext ||= new AudioContextClass();
    if (soundContext.state === 'suspended') soundContext.resume();
    const oscillator = soundContext.createOscillator();
    const gain = soundContext.createGain();
    const now = soundContext.currentTime + Math.max(0, delay);
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(540, now);
    oscillator.frequency.exponentialRampToValueAtTime(720, now + 0.11);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
    oscillator.connect(gain); gain.connect(soundContext.destination);
    oscillator.start(now); oscillator.stop(now + 0.2);
  } catch (_) { /* Il suono è facoltativo: l'elaborazione prosegue anche se il browser lo blocca. */ }
}

/* Contatori e avvisi sui limiti dei campi. */
function bindCounter(input, counter, warning, max, completeIsExpected = false) {
  if (!input || !counter) return;
  const update = () => {
    const length = input.value.length;
    counter.textContent = `${length}/${max} caratteri`;
    if (warning) {
      const reached = length >= max;
      warning.textContent = reached ? (completeIsExpected ? 'Codice completo' : 'Limite massimo raggiunto') : '';
      warning.classList.toggle('visible', reached);
      counter.classList.toggle('at-limit', reached && !completeIsExpected);
      counter.classList.toggle('complete', reached && completeIsExpected);
    }
  };
  input.refreshCounter = update;
  input.addEventListener('input', update);
  update();
}
bindCounter($('#nm'), $('#nm-count'), $('#nm-warning'), 40);
bindCounter($('#cg'), $('#cg-count'), $('#cg-warning'), 40);
bindCounter($('#co'), $('#co-count'), $('#co-warning'), 80);
bindCounter($('#cfin'), $('#cf-count'), $('#cf-warning'), 16, true);
['fc', 'fr'].forEach(formId => {
  $(`#${formId}`).addEventListener('reset', () => {
    requestAnimationFrame(() => {
      ['nm', 'cg', 'co', 'cfin'].forEach(id => $(`#${id}`)?.refreshCounter?.());
      closeSuggestions?.();
      ['nm-sg', 'cg-sg'].forEach(id => { const list = $(`#${id}`); if (list) list.innerHTML = ''; });
    });
  });
});

/* Archivio comuni, Stati e codici catastali. */
const CL = [];
const PL = new Map();
const citiesByName = new Map();
const cityPrefixIndex = new Map();

CM.split(';').forEach(entry => {
  const historical = entry[0] === '~';
  const [rawName, province, code] = (historical ? entry.slice(1) : entry).split('|');
  const city = { name: rawName, norm: nz(rawName), code, historical, province };
  CL.push(city);
  if (!PL.has(code) || (PL.get(code).historical && !historical)) PL.set(code, city);
  if (!citiesByName.has(city.norm)) citiesByName.set(city.norm, []);
  citiesByName.get(city.norm).push(city);
  for (const size of [2, 3]) {
    if (city.norm.length < size) continue;
    const prefix = city.norm.slice(0, size);
    if (!cityPrefixIndex.has(prefix)) cityPrefixIndex.set(prefix, []);
    cityPrefixIndex.get(prefix).push(city);
  }
});

const lab = city => city.province === 'EE' ? city.name : `${city.name} (${city.province})`;
function cz(value) {
  const input = String(value).trim();
  if (/^[A-Za-z]\d{3}$/.test(input)) {
    const code = input.toUpperCase();
    const city = PL.get(code);
    return city ? { n: city.name, c: code } : { n: `Codice ${code}`, c: code };
  }
  const match = /^(.*?)\s+\(([A-Z]{2})\)$/i.exec(input);
  const name = nz(match ? match[1] : input);
  const matches = citiesByName.get(name) || [];
  const city = match
    ? matches.find(item => item.province === match[2].toUpperCase())
    : matches.find(item => !item.historical) || matches[0];
  return city ? { n: city.name, c: city.code } : null;
}

/* Suggerimenti rapidi: prefissi indicizzati, ricerca parziale come fallback. */
const co = $('#co');
const sg = $('#sg');
let suggestionIndex = -1;
let visibleSuggestions = [];
function closeSuggestions() {
  sg.innerHTML = '';
  co.setAttribute('aria-expanded', 'false');
  co.removeAttribute('aria-activedescendant');
  visibleSuggestions = [];
  suggestionIndex = -1;
}
function chooseSuggestion(city) {
  co.value = lab(city);
  co.refreshCounter?.();
  closeSuggestions();
}
function cityMatches(query) {
  const prefixKey = query.slice(0, Math.min(3, query.length));
  const indexed = cityPrefixIndex.get(prefixKey) || [];
  const starts = indexed.filter(city => city.norm.startsWith(query));
  if (starts.length >= 8) return starts.slice(0, 8);
  const seen = new Set(starts.map(city => city.code));
  const contains = [];
  for (const city of CL) {
    if (seen.has(city.code) || !city.norm.includes(query)) continue;
    contains.push(city);
    if (starts.length + contains.length >= 8) break;
  }
  return starts.concat(contains).slice(0, 8);
}
function renderSuggestions() {
  const query = nz(co.value);
  closeSuggestions();
  if (query.length < 2) return;
  visibleSuggestions = cityMatches(query);
  if (!visibleSuggestions.length) return;
  sg.innerHTML = visibleSuggestions.map((city, index) => `
    <li id="city-option-${index}" role="option" aria-selected="false" data-index="${index}">
      <span>${esc(city.name)}</span>
      <small>${city.province === 'EE' ? 'Stato estero' : `${city.province}${city.historical ? ' · denominazione storica' : ''}`}</small>
    </li>`).join('');
  co.setAttribute('aria-expanded', 'true');
}
function highlightSuggestion(index) {
  suggestionIndex = Math.max(0, Math.min(index, visibleSuggestions.length - 1));
  $$('#sg li').forEach((item, i) => {
    const active = i === suggestionIndex;
    item.classList.toggle('active', active);
    item.setAttribute('aria-selected', String(active));
  });
  co.setAttribute('aria-activedescendant', `city-option-${suggestionIndex}`);
}
co.addEventListener('input', renderSuggestions);
co.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown' && visibleSuggestions.length) {
    event.preventDefault();
    highlightSuggestion(suggestionIndex < 0 ? 0 : suggestionIndex + 1);
  } else if (event.key === 'ArrowUp' && visibleSuggestions.length) {
    event.preventDefault();
    highlightSuggestion(suggestionIndex < 0 ? visibleSuggestions.length - 1 : suggestionIndex - 1);
  } else if (event.key === 'Enter' && suggestionIndex >= 0 && visibleSuggestions[suggestionIndex]) {
    event.preventDefault();
    chooseSuggestion(visibleSuggestions[suggestionIndex]);
  } else if (event.key === 'Escape') {
    closeSuggestions();
  }
});
sg.addEventListener('pointerdown', event => {
  const option = event.target.closest('[data-index]');
  if (!option) return;
  event.preventDefault();
  const city = visibleSuggestions[Number(option.dataset.index)];
  if (city) chooseSuggestion(city);
});
co.addEventListener('blur', () => setTimeout(closeSuggestions, 140));

const birthDate = $('#birthDate');
const todayISO = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
birthDate.max = todayISO();
[...document.querySelectorAll('#fc .in')].forEach(input => input.addEventListener('input', () => { input.removeAttribute('aria-invalid'); input.closest('.field')?.classList.remove('invalid'); const error = $(`#${input.id}-error`); if (error) error.textContent = ''; }));


/* Regole per il calcolo del codice fiscale. */
const MC = 'ABCDEHLMPRST';
const OD = [1, 0, 5, 7, 9, 13, 15, 17, 19, 21, 2, 4, 18, 20, 11, 3, 6, 8, 12, 14, 16, 10, 22, 25, 24, 23];
const cons = value => value.replace(/[AEIOU]/g, '');
const vow = value => value.replace(/[^AEIOU]/g, '');
const sur = value => {
  const normalized = up(value);
  return (cons(normalized) + vow(normalized) + 'XXX').slice(0, 3);
};
const nam = value => {
  const normalized = up(value);
  let consonants = cons(normalized);
  if (consonants.length > 3) consonants = consonants[0] + consonants.slice(2);
  return (consonants + vow(normalized) + 'XXX').slice(0, 3);
};
function ck(value) {
  let total = 0;
  for (let index = 0; index < 15; index += 1) {
    const char = value[index];
    const numeric = /\d/.test(char);
    const val = numeric ? Number(char) : char.charCodeAt(0) - 65;
    total += index % 2 ? val : OD[val];
  }
  return String.fromCharCode(65 + (total % 26));
}
function mk(name, surname, sex, date, placeCode) {
  const [year, month, day] = date.split('-').map(Number);
  const partial = sur(surname) + nam(name) + String(year).slice(-2) + MC[month - 1]
    + String(day + (sex === 'F' ? 40 : 0)).padStart(2, '0') + placeCode;
  return partial + ck(partial);
}
function validISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime())
    && date.getFullYear() === Number(value.slice(0, 4))
    && date.getMonth() + 1 === Number(value.slice(5, 7))
    && date.getDate() === Number(value.slice(8, 10))
    && value <= todayISO();
}

const AV = '<svg viewBox="0 0 100 120" aria-hidden="true"><circle cx="50" cy="34" r="21"/><path d="M8 120c0-36 19-50 42-50s42 14 42 50z"/></svg>';
const rows = data => `
  <dt>Cognome</dt><dd>${esc(data.c)}</dd>
  <dt>Nome</dt><dd>${esc(data.n)}</dd>
  <dt>Sesso</dt><dd>${data.s === 'M' ? 'Maschile' : 'Femminile'}</dd>
  <dt>Nato/a a</dt><dd>${esc(data.z)}</dd>
  <dt>Data</dt><dd>${fd(data.d)}</dd>`;
const resultCard = data => `
  <div class="tw"><div class="tess">
    <div class="av">${AV}</div>
    <div class="dt">
      <small>Tessera simbolica · non ufficiale</small>
      <dl>${rows(data)}</dl>
      <div class="cfb">${data.cf}</div>
    </div>
  </div></div>`;

const T = {
  cf: 'Il codice fiscale è composto da 16 caratteri: cognome, nome, anno, mese, giorno, codice catastale del luogo di nascita e carattere di controllo. Questa pagina genera una simulazione: non sostituisce una verifica o un certificato dell’Agenzia delle Entrate.',
  rev: 'L’analisi inversa legge dal codice il sesso, la data e il codice catastale del luogo di nascita. Le prime sei lettere non identificano univocamente nome e cognome: il sito confronta le combinazioni compatibili con gli archivi disponibili e mostra una graduatoria indicativa, non un’identificazione certa.'
};
let rev = false;
function ex() {
  const element = $('#ex');
  element.textContent = rev ? T.rev : T.cf;
}
ex();

function setError(message, selector = '.err') {
  $$(selector).forEach(element => { element.textContent = message; });
}
function setLoading(visible, text = 'Elaborazione in corso…', withSound = true) {
  const wasVisible = !$('#ld').classList.contains('hid');
  $('#loading-label').textContent = text;
  $('#ld').classList.toggle('hid', !visible);
  if (visible && !wasVisible && withSound) playLoadingCue();
}
function clearFieldErrors() {
  ['nm', 'cg', 'dt', 'co', 'cf'].forEach(id => {
    const input = id === 'dt' ? $('#birthDate') : id === 'cf' ? $('#cfin') : $(`#${id}`);
    const error = $(`#${id}-error`);
    input?.removeAttribute('aria-invalid');
    input?.closest('.field')?.classList.remove('invalid');
    if (error) error.textContent = '';
  });
}
function showFieldError(input, errorId, message) {
  input?.setAttribute('aria-invalid', 'true');
  input?.closest('.field')?.classList.add('invalid');
  const error = $(`#${errorId}`);
  if (error) error.textContent = message;
}
function showForm() {
  $('#out').classList.add('hid');
  setLoading(false);
  $(rev ? '#fr' : '#fc').classList.remove('hid');
  setError('');
  clearFieldErrors();
}
function switchMode(reverseMode) {
  const nextMode = Boolean(reverseMode);
  const nextForm = nextMode ? $('#fr') : $('#fc');
  rev = nextMode;
  if (rev) lo().catch(() => { /* Il caricamento verrà riprovato all'invio. */ });
  $('#nav-calc').classList.toggle('active', !rev);
  $('#nav-rev').classList.toggle('active', rev);
  $('#nav-calc').setAttribute('aria-pressed', String(!rev));
  $('#nav-rev').setAttribute('aria-pressed', String(rev));
  $('#h1').textContent = rev ? 'Analisi inversa del codice fiscale' : 'Calcola il Codice Fiscale';
  $('#subtitle').textContent = rev ? 'Inserisci un codice fiscale per leggere i dati codificati e le possibili corrispondenze.' : 'Inserisci i dati anagrafici per ottenere il codice fiscale.';
  $('#fc').classList.add('hid');
  $('#fr').classList.add('hid');
  showForm();
  /* La modalità entra con un breve movimento carta, senza spostare il resto della pagina. */
  nextForm.classList.remove('mode-enter');
  void nextForm.offsetWidth;
  nextForm.classList.add('mode-enter');
  nextForm.addEventListener('animationend', () => nextForm.classList.remove('mode-enter'), { once: true });
  ['nm-sg', 'cg-sg', 'sg'].forEach(id => {
    const list = $(`#${id}`);
    if (list) list.innerHTML = '';
  });
  [$('#nm'), $('#cg'), $('#co')].forEach(input => input?.setAttribute('aria-expanded', 'false'));
  ex();
}
$('#nav-calc').addEventListener('click', () => switchMode(false));
$('#nav-rev').addEventListener('click', () => switchMode(true));

function run(callback, formSelector = (rev ? '#fr' : '#fc')) {
  setError('');
  const form = $(formSelector);
  form.classList.add('is-submitting');
  /* Pianifica il cue dal gesto dell'utente, in modo compatibile con le policy autoplay. */
  playLoadingCue(0.13);
  setTimeout(() => {
    form.classList.add('hid');
    form.classList.remove('is-submitting');
    setLoading(true, 'Elaborazione in corso…', false);
    setTimeout(() => {
      setLoading(false);
      callback();
    }, 420);
  }, 130);
}
function done(html) {
  const output = $('#out');
  output.innerHTML = html;
  output.classList.remove('hid');
}

/* Cronologia della sessione: compatta sotto il risultato, mai in colonna laterale. */
const H = [];
function hr(animateLatest = false) {
  $('#hl').innerHTML = H.map((item, index) => `
    <li class="${animateLatest && index === 0 ? 'history-item-new' : ''}"><button type="button" data-i="${index}">
      <b>${esc(item.t)}</b><small>${esc(item.k)} · ${esc(item.s)}</small>
    </button></li>`).join('');
}
function addHistory(item) {
  H.unshift(item);
  if (H.length > 30) H.length = 30;
  hr(true);
  const history = $('#hist');
  if (history.classList.contains('hid')) {
    history.classList.remove('hid');
    history.classList.remove('history-enter');
    void history.offsetWidth;
    history.classList.add('history-enter');
    history.addEventListener('animationend', () => history.classList.remove('history-enter'), { once: true });
  }
}
$('#hl').addEventListener('click', event => {
  const button = event.target.closest('button[data-i]');
  if (button && H[Number(button.dataset.i)]) openModal(H[Number(button.dataset.i)].h);
});
$('#tr').addEventListener('click', () => {
  H.length = 0;
  hr();
  $('#hist').classList.add('hid');
});

/* Finestre informative: chiusura con pulsante, sfondo o tasto Escape. */
let lastFocusedElement = null;
function openModal(html) {
  lastFocusedElement = document.activeElement;
  const content = html.replace('<h3>', '<h3 id="modal-title">');
  $('#mb').innerHTML = content;
  $('#modal').classList.remove('hid');
  $('#mx').focus();
}
function closeModal() {
  $('#modal').classList.add('hid');
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') lastFocusedElement.focus();
}
$('#mx').addEventListener('click', closeModal);
$('#modal').addEventListener('click', event => {
  if (event.target.id === 'modal') closeModal();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !$('#modal').classList.contains('hid')) closeModal();
});
$('#pv').addEventListener('click', () => openModal(`
  <h3>Privacy e trattamento dei dati</h3>
  <p>I dati inseriti per il calcolo e per l’analisi inversa vengono elaborati direttamente nel browser. Il sito non invia i dati anagrafici o il codice fiscale a un server.</p>
  <p>La cronologia vive soltanto nella memoria della pagina e viene eliminata quando chiudi o aggiorni la scheda. La preferenza del tema può essere salvata localmente nel browser.</p>
  <p>Il servizio è indipendente e non è gestito né approvato dall’Agenzia delle Entrate.</p>`));
$('#sm').addEventListener('click', () => openModal(`
  <h3>Documenti smarriti</h3>
  <p>Per richiedere il duplicato del tesserino di codice fiscale o della Tessera Sanitaria, utilizza il servizio ufficiale dell’Agenzia delle Entrate.</p>
  <p>Il servizio senza autenticazione consente la richiesta per codice fiscale o per dati anagrafici. Per le Tessere Sanitarie con microchip (TS/CNS) può essere necessario utilizzare l’area riservata con le credenziali previste.</p>
  <p>Per altri documenti personali, come la carta d’identità, rivolgiti al Comune di rilascio e segui le procedure previste in caso di furto o smarrimento.</p>
  <a class="btn" href="https://telematici.agenziaentrate.gov.it/RichiestaDuplicatoWeb/ScegliModalita.jsp" target="_blank" rel="noopener noreferrer">Apri il servizio ufficiale</a>
  <p class="modal-footnote">Il collegamento apre una pagina esterna dell’Agenzia delle Entrate.</p>`));

/* Calcolo diretto. */
$('#fc').addEventListener('submit', event => {
  event.preventDefault();
  closeSuggestions();
  const form = event.currentTarget;
  clearFieldErrors();
  const name = form.elements.nm.value.trim().replace(/\s+/g, ' ');
  const surname = form.elements.cg.value.trim().replace(/\s+/g, ' ');
  const sex = form.elements.sx.value;
  const date = form.elements.dt.value;
  const place = cz(form.elements.co.value);
  const personPattern = /^[\p{L}][\p{L}\s.'’\-]*$/u;
  let invalid = false;
  if (!name || name.length > 40 || !personPattern.test(name) || !up(name)) {
    showFieldError($('#nm'), 'nm-error', 'Inserisci un nome valido, massimo 40 caratteri.'); invalid = true;
  }
  if (!surname || surname.length > 40 || !personPattern.test(surname) || !up(surname)) {
    showFieldError($('#cg'), 'cg-error', 'Inserisci un cognome valido, massimo 40 caratteri.'); invalid = true;
  }
  if (!validISODate(date)) {
    showFieldError($('#birthDate'), 'dt-error', 'Seleziona una data reale, non futura.'); invalid = true;
  }
  if (!place) {
    showFieldError($('#co'), 'co-error', 'Seleziona un comune o uno Stato presente nell’elenco, oppure inserisci un codice catastale valido.'); invalid = true;
  }
  if (invalid) {
    const firstInvalid = $('.field.invalid .in');
    firstInvalid?.focus();
    return setError('Controlla i campi evidenziati prima di procedere.');
  }
  const data = { n: name, c: surname, s: sex, d: date, z: place.n };
  data.cf = mk(name, surname, sex, date, place.c);
  run(() => {
    const resultHtml = `${resultCard(data)}
      <div class="acts">
        <button class="btn sm secondary" type="button" id="b1">Modifica dati</button>
        <button class="btn sm secondary" type="button" id="copy-cf">Copia codice</button>
        <button class="btn sm secondary" type="button" id="b3">Stampa PDF</button>
        <button class="btn sm" type="button" id="b2">Nuovo calcolo</button>
      </div>`;
    done(resultHtml);
    $('#b1').addEventListener('click', showForm);
    $('#b2').addEventListener('click', () => { $('#fc').reset(); showForm(); });
    $('#copy-cf').addEventListener('click', async event => {
      const button = event.currentTarget;
      try {
        await navigator.clipboard.writeText(data.cf);
        button.textContent = 'Copiato';
      } catch (_) {
        button.textContent = 'Copia non disponibile';
      }
    });
    $('#b3').addEventListener('click', () => {
      const siteUrl = window.location.href.split('#')[0];
      const printedAt = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeStyle: 'short' }).format(new Date());
      $('#pdf').innerHTML = `<article class="cv">
        <header class="cv-header"><img src="${brandLogoData}" alt=""/><div><strong>Calcolo Codice Fiscale</strong><span>Riepilogo del calcolo</span></div></header>
        <div class="cv-meta">Documento generato il ${esc(printedAt)}</div>
        <section class="cv-person"><h2>${esc(data.n)} ${esc(data.c)}</h2><dl>${rows(data)}</dl></section>
        <section class="cv-code"><span>Codice fiscale calcolato</span><strong>${esc(data.cf)}</strong></section>
        <footer class="cv-footer"><span>Calcolo Codice Fiscale · strumento informativo indipendente</span><a href="${esc(siteUrl)}">${esc(siteUrl)}</a><small>Il risultato è una simulazione e non sostituisce una verifica ufficiale presso l’Agenzia delle Entrate.</small></footer>
      </article>`;
      window.print();
    });
    const historyHtml = `<h3>Codice fiscale</h3><dl>${rows(data)}</dl><div class="cfb">${data.cf}</div>`;
    addHistory({ k: 'Codice fiscale', t: `${data.n} ${data.c}`, s: data.cf, h: historyHtml });
  });
});

/* Analisi inversa e caricamento dei dataset solo quando necessari. */
function rv(value) {
  const compact = String(value).toUpperCase().replace(/\s/g, '');
  if (!/^[A-Z]{6}[A-Z\d]{2}[A-Z][A-Z\d]{2}[A-Z][A-Z\d]{3}[A-Z]$/.test(compact)) return null;
  const chars = [...compact];
  [6, 7, 9, 10, 12, 13, 14].forEach(index => {
    const digit = 'LMNPQRSTUV'.indexOf(chars[index]);
    if (digit >= 0) chars[index] = String(digit);
  });
  const decoded = chars.join('');
  if (!/^[A-Z]{6}\d{2}[ABCDEHLMPRST]\d{2}[A-Z]\d{3}[A-Z]$/.test(decoded)) return null;
  if (ck(compact) !== compact[15]) return false;
  const yearPart = Number(decoded.slice(6, 8));
  const month = MC.indexOf(decoded[8]) + 1;
  let day = Number(decoded.slice(9, 11));
  let sex = 'M';
  if (day > 40) { day -= 40; sex = 'F'; }
  const currentYearPart = new Date().getFullYear() % 100;
  const year = (yearPart > currentYearPart ? 1900 : 2000) + yearPart;
  const date = new Date(year, month - 1, day);
  if (!month || date.getMonth() !== month - 1 || date.getDate() !== day || day < 1 || day > 31) return null;
  const placeCode = decoded.slice(11, 15);
  const knownPlace = PL.get(placeCode);
  const placeName = knownPlace ? knownPlace.name : placeCode[0] === 'Z' ? `Stato estero (${placeCode})` : `Comune non in elenco (${placeCode})`;
  return {
    v: compact,
    s: sex,
    d: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    z: placeName,
    S: decoded.slice(0, 3),
    N: decoded.slice(3, 6),
    ab: placeCode[0] === 'Z'
  };
}
const loadScript = src => new Promise((resolve, reject) => {
  const script = document.createElement('script');
  script.src = src;
  script.onload = resolve;
  script.onerror = () => reject(new Error(`Impossibile caricare ${src}`));
  document.head.appendChild(script);
});
let namesPromise;
const lo = () => namesPromise || (namesPromise = loadScript('data/nomi.js').catch(error => {
  namesPromise = null;
  throw error;
}));
const shardPromises = new Map();
function sh(type, key) {
  const first = key[0];
  if (DNW[type] && DNW[type][first]) return Promise.resolve();
  const cacheKey = `${type}${first}`;
  if (!shardPromises.has(cacheKey)) {
    shardPromises.set(cacheKey, loadScript(`data/n/${cacheKey}.js`).catch(error => {
      shardPromises.delete(cacheKey);
      throw error;
    }));
  }
  return shardPromises.get(cacheKey);
}

/* Suggerimenti separati per nome e cognome. Le liste italiane frequenti integrano gli archivi generali. */
const normalizeLookup = value => up(value);
const ITALIAN_NAME_SUGGESTIONS = [
  'Alessandro','Alessia','Alessio','Andrea','Angela','Anna','Antonio','Aurora','Beatrice','Camilla',
  'Chiara','Cristian','Daniele','Davide','Edoardo','Elena','Elisa','Emma','Federico','Filippo',
  'Francesca','Francesco','Gabriele','Giacomo','Giada','Gianluca','Giorgia','Giorgio','Giovanni','Giulia',
  'Giulio','Giuseppe','Leonardo','Lorenzo','Luca','Marco','Maria','Martina','Matteo','Mattia',
  'Michele','Nicola','Noemi','Paolo','Riccardo','Roberta','Roberto','Sara','Simone','Sofia',
  'Tommaso','Valentina','Vittoria'
];
const ITALIAN_SURNAME_SUGGESTIONS = [
  'Rossi','Russo','Ferrari','Esposito','Bianchi','Romano','Colombo','Ricci','Marino','Greco',
  'Bruno','Gallo','Conti','Giordano','Mancini','Rizzo','Lombardi','Moretti','Barbieri','Fontana',
  'Mariani','Caruso','Ferrara','Santoro','Rinaldi','Leone','Longo','Gentile','Martinelli','Vitale',
  'Serra','Coppola','De Luca','De Santis','D’Angelo','Grasso','Parisi','Amato','Silvestri','Monti',
  'Testa','Palmieri','Farina','Pellegrini','Benedetti','Sanna','Ferri','Bianco','Riva','Fabbri',
  'Galli','Marchetti','Villa','Costa','Barone','Lombardo','Martini','Piras','Ruggeri','Bernardi'
];
function extractFieldMatches(type, query, codeInitial) {
  const shard = DNW?.[type]?.[codeInitial];
  if (!shard) return [];
  const found = new Map();
  Object.values(shard).forEach(raw => {
    String(raw).split('|').forEach(entry => {
      const splitAt = entry.lastIndexOf('~');
      if (splitAt < 1) return;
      const label = entry.slice(0, splitAt);
      const normalized = normalizeLookup(label);
      if (!normalized.startsWith(query)) return;
      const weightText = entry.slice(splitAt + 1);
      const weight = Number.parseInt(weightText, 10) || 0;
      const previous = found.get(label);
      if (!previous || weight > previous.weight) found.set(label, { label, weight });
    });
  });
  return [...found.values()].sort((a, b) => b.weight - a.weight || a.label.localeCompare(b.label, 'it')).slice(0, 7);
}
function bindNameAutocomplete(inputId, listId, type) {
  const input = $(`#${inputId}`);
  const list = $(`#${listId}`);
  let requestId = 0;
  let timer = null;
  let results = [];
  let activeIndex = -1;
  const close = () => {
    list.innerHTML = '';
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    results = [];
    activeIndex = -1;
  };
  const choose = item => {
    input.value = item.label;
    input.refreshCounter?.();
    close();
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const paint = () => {
    if (!results.length) {
      list.innerHTML = '';
      input.setAttribute('aria-expanded', 'false');
      return;
    }
    list.innerHTML = results.map((item, index) => `
      <li id="${listId}-option-${index}" role="option" aria-selected="false" data-index="${index}">
        <span class="suggestion-label">${esc(item.label)}</span>
      </li>`).join('');
    input.setAttribute('aria-expanded', 'true');
  };
  const render = async () => {
    const query = normalizeLookup(input.value);
    close();
    const currentRequest = ++requestId;
    if (query.length < 2) return;
    const italianPool = type === 'F' ? ITALIAN_NAME_SUGGESTIONS : ITALIAN_SURNAME_SUGGESTIONS;
    results = italianPool
      .filter(label => normalizeLookup(label).startsWith(query))
      .map((label, index) => ({ label, weight: 100000 - index, italian: true }));
    paint();
    /* Il codice fiscale scarta le vocali iniziali: carica solo il frammento della consonante utile. */
    const codeInitial = query.match(/[BCDFGHJKLMNPQRSTVWXYZ]/)?.[0] || query[0];
    try {
      await lo();
      await sh(type, codeInitial);
      if (currentRequest !== requestId || normalizeLookup(input.value) !== query) return;
      const archiveMatches = extractFieldMatches(type, query, codeInitial).map(item => ({ ...item, italian: false }));
      const merged = new Map();
      [...results, ...archiveMatches].forEach(item => {
        const key = normalizeLookup(item.label);
        const previous = merged.get(key);
        if (!previous || (item.italian && !previous.italian) || item.weight > previous.weight) merged.set(key, item);
      });
      results = [...merged.values()]
        .sort((a, b) => Number(b.italian) - Number(a.italian) || b.weight - a.weight || a.label.localeCompare(b.label, 'it'))
        .slice(0, 8);
      paint();
    } catch (_) {
      /* Se l'archivio generale non è disponibile, restano utilizzabili i suggerimenti italiani locali. */
      if (currentRequest !== requestId) return;
      paint();
    }
  };
  input.addEventListener('input', () => {
    clearTimeout(timer);
    close();
    timer = setTimeout(render, 190);
  });
  input.addEventListener('keydown', event => {
    if (!results.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      activeIndex = activeIndex < 0 ? (delta > 0 ? 0 : results.length - 1) : (activeIndex + delta + results.length) % results.length;
      [...list.querySelectorAll('[role="option"]')].forEach((option, index) => {
        const active = index === activeIndex;
        option.classList.toggle('active', active);
        option.setAttribute('aria-selected', String(active));
      });
      input.setAttribute('aria-activedescendant', `${listId}-option-${activeIndex}`);
    } else if (event.key === 'Enter' && activeIndex >= 0 && results[activeIndex]) {
      event.preventDefault();
      choose(results[activeIndex]);
    } else if (event.key === 'Escape') close();
  });
  list.addEventListener('pointerdown', event => {
    const option = event.target.closest('[data-index]');
    if (!option) return;
    event.preventDefault();
    const item = results[Number(option.dataset.index)];
    if (item) choose(item);
  });
  input.addEventListener('blur', () => setTimeout(close, 130));
}
bindNameAutocomplete('nm', 'nm-sg', 'F');
bindNameAutocomplete('cg', 'cg-sg', 'L');
function cand(index, extra, key, indexFactor, extraFactor, sex) {
  const candidates = new Map();
  [[index[key] || '', indexFactor], [(extra[key[0]] || {})[key] || '', extraFactor]].forEach(([raw, factor]) => {
    raw.split('|').filter(Boolean).forEach(entry => {
      const splitAt = entry.lastIndexOf('~');
      if (splitAt < 1) return;
      const name = entry.slice(0, splitAt);
      const weightValue = entry.slice(splitAt + 1);
      const candidateSex = /[MFU]$/.test(weightValue) ? weightValue.slice(-1) : 'U';
      const weight = Number.parseInt(weightValue, 10) * factor;
      if (!Number.isFinite(weight) || weight <= 0) return;
      if (sex && candidateSex !== 'U' && candidateSex !== sex) return;
      if (weight > (candidates.get(name) || 0)) candidates.set(name, weight);
    });
  });
  const total = [...candidates.values()].reduce((sum, value) => sum + value, 0);
  if (!total) return [];
  return [...candidates].map(([name, weight]) => [name, weight / total * 100]).sort((a, b) => b[1] - a[1]);
}
const percent = item => item[1] < 1 ? item[1].toFixed(1) : item[1].toFixed(0);
let refreshHistorySelection = () => {};
const candidateOptions = (values, placeholder) => {
  const matches = values.length
    ? values.slice(0, 12).map((item, index) => `<option value="${esc(item[0])}" ${index === 0 ? 'selected' : ''}>${esc(item[0])} · ${percent(item)}%</option>`).join('')
    : `<option value="" selected disabled>${placeholder}</option>`;
  return `${matches}<option value="__other__">Altro — inserisci manualmente</option>`;
};
const candidateField = (id, title, values, placeholder, hint, inputLabel) => `
  <div class="field candidate-field">
    <label for="${id}">${title}</label>
    <div class="candidate-picker" id="${id}-picker">
      <select class="in candidate-select" id="${id}">${candidateOptions(values, placeholder)}</select>
      <div class="candidate-manual hid" id="${id}-manual-wrap">
        <input class="in candidate-manual-input" id="${id}-manual" type="text" maxlength="40" autocomplete="off" spellcheck="false" placeholder="Scrivi ${inputLabel}" aria-label="${inputLabel}">
        <button class="candidate-back" id="${id}-back" type="button" data-tooltip="Indietro" aria-label="Indietro, torna alle corrispondenze">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        </button>
      </div>
    </div>
    <small class="field-hint">${hint}</small>
  </div>`;
function bindCandidateFallback(id) {
  const select = $(`#${id}`);
  const picker = $(`#${id}-picker`);
  const manualWrap = $(`#${id}-manual-wrap`);
  const manualInput = $(`#${id}-manual`);
  const back = $(`#${id}-back`);
  if (!select || !picker || !manualWrap || !manualInput || !back) return;
  let lastChoice = select.value;
  const animateReturn = () => {
    picker.classList.remove('candidate-returning');
    void picker.offsetWidth;
    picker.classList.add('candidate-returning');
    picker.addEventListener('animationend', () => picker.classList.remove('candidate-returning'), { once: true });
  };
  select.addEventListener('change', () => {
    if (select.value !== '__other__') {
      lastChoice = select.value;
      refreshHistorySelection();
      return;
    }
    select.classList.add('hid');
    manualWrap.classList.remove('hid');
    manualInput.value = '';
    requestAnimationFrame(() => manualInput.focus());
  });
  manualInput.addEventListener('input', refreshHistorySelection);
  back.addEventListener('click', () => {
    manualWrap.classList.add('hid');
    select.classList.remove('hid');
    select.value = lastChoice;
    manualInput.value = '';
    animateReturn();
    refreshHistorySelection();
    requestAnimationFrame(() => select.focus());
  });
}
$('#cfin').addEventListener('input', event => {
  event.currentTarget.value = event.currentTarget.value.toUpperCase().replace(/\s/g, '').slice(0, 16);
  event.currentTarget.refreshCounter?.();
  event.currentTarget.removeAttribute('aria-invalid');
  $('#cf-error').textContent = '';
});
$('#fr').addEventListener('submit', async event => {
  event.preventDefault();
  clearFieldErrors();
  const cfInput = $('#cfin');
  const reverse = rv(cfInput.value);
  if (reverse === null) {
    showFieldError(cfInput, 'cf-error', 'Inserisci un codice fiscale completo e formalmente valido di 16 caratteri.');
    setError('Il codice fiscale non supera i controlli di formato o di data.');
    cfInput.focus();
    return;
  }
  if (reverse === false) {
    showFieldError(cfInput, 'cf-error', 'Il carattere di controllo non corrisponde al codice inserito.');
    setError('Verifica il codice fiscale: il carattere finale non è corretto.');
    cfInput.focus();
    return;
  }
  setError('');
  setLoading(true, 'Caricamento degli archivi di nomi e cognomi…');
  let names;
  try {
    await lo();
    await Promise.all([sh('F', reverse.N), sh('L', reverse.S)]);
    names = cand(DN.FI, DNW.F, reverse.N, reverse.ab ? .5 : 1, reverse.ab ? 1.5 : .15, reverse.s);
  } catch (_) {
    setLoading(false);
    return setError('Non è stato possibile caricare i dati per l’analisi. Riprova tra poco.');
  }
  const surnames = cand(DN.LI, DNW.L, reverse.S, reverse.ab ? .5 : 1, reverse.ab ? 1.5 : .15, '');
  run(() => {
    const info = `<dl>
      <dt>Sesso</dt><dd>${reverse.s === 'M' ? 'Maschile' : 'Femminile'}</dd>
      <dt>Data</dt><dd>${fd(reverse.d)}</dd>
      <dt>Luogo</dt><dd>${esc(reverse.z)}</dd>
      <dt>Codici</dt><dd>Cognome ${reverse.S} · Nome ${reverse.N}</dd>
    </dl>`;
    const explanation = '<div class="result-note">Le percentuali indicano il peso relativo delle voci compatibili negli archivi disponibili. Non sono probabilità ufficiali e non consentono di identificare con certezza una persona.</div>';
    const nameSelect = candidateField(
      'name-pick', 'Possibili nomi', names, 'Nessun nome trovato',
      'Scegli una corrispondenza oppure seleziona Altro per inserire un nome manualmente.', 'il nome'
    );
    const surnameSelect = candidateField(
      'surname-pick', 'Possibili cognomi', surnames, 'Nessun cognome trovato',
      'Scegli una corrispondenza oppure seleziona Altro per inserire un cognome manualmente.', 'il cognome'
    );
    done(`<article class="res reverse-result">
      <span class="panel-eyebrow">ANALISI DEL CODICE FISCALE</span>
      <h3 class="cf-input">${reverse.v}</h3>
      ${info}
      <div class="candidate-grid">${nameSelect}${surnameSelect}</div>
      <div class="candidate-note"><strong>Da ricordare</strong><span>Nome e cognome non sono ricostruibili in modo univoco: il codice fiscale ne contiene soltanto tre caratteri per parte.</span></div>
      ${explanation}
      <div class="acts"><button class="btn sm secondary" id="reverse-print" type="button">Stampa analisi</button><button class="btn sm" id="b2" type="button">Nuova analisi</button></div>
    </article>`);
    const chosenValue = id => {
      const select = $(`#${id}`);
      const manualWrap = $(`#${id}-manual-wrap`);
      const manualInput = $(`#${id}-manual`);
      if (manualWrap && !manualWrap.classList.contains('hid')) return manualInput.value.trim() || 'Inserimento manuale non completato';
      return select?.value && select.value !== '__other__' ? select.value : 'Non disponibile';
    };
    const updateChosen = () => ({
      selectedName: chosenValue('name-pick'),
      selectedSurname: chosenValue('surname-pick')
    });
    $('#b2').addEventListener('click', () => { $('#fr').reset(); showForm(); });
    $('#reverse-print').addEventListener('click', () => {
      const siteUrl = window.location.href.split('#')[0];
      const printedAt = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeStyle: 'short' }).format(new Date());
      const chosen = updateChosen();
      $('#pdf').innerHTML = `<article class="cv">
        <header class="cv-header"><img src="${brandLogoData}" alt=""/><div><strong>Calcolo Codice Fiscale</strong><span>Analisi inversa</span></div></header>
        <div class="cv-meta">Documento generato il ${esc(printedAt)}</div>
        <section class="cv-person"><h2>Codice fiscale analizzato</h2><div class="cv-code"><strong>${reverse.v}</strong></div><dl>${info.match(/<dl>([\s\S]*?)<\/dl>/)[1]}</dl></section>
        <section class="cv-candidates"><h3>Possibili corrispondenze</h3><p><b>Nome:</b> ${esc(chosen.selectedName)}</p><p><b>Cognome:</b> ${esc(chosen.selectedSurname)}</p></section>
        <footer class="cv-footer"><span>Calcolo Codice Fiscale · strumento informativo indipendente</span><a href="${esc(siteUrl)}">${esc(siteUrl)}</a><small>Le ipotesi su nome e cognome non costituiscono identificazione certa. Verificare sempre i dati presso una fonte ufficiale.</small></footer>
      </article>`;
      window.print();
    });
    const historyItem = {
      k: 'Analisi inversa',
      t: reverse.v,
      s: fd(reverse.d),
      h: ''
    };
    refreshHistorySelection = () => {
      const chosen = updateChosen();
      historyItem.h = `<h3>${reverse.v}</h3>${info}<p>Nome selezionato: <b>${esc(chosen.selectedName)}</b></p><p>Cognome selezionato: <b>${esc(chosen.selectedSurname)}</b></p>${explanation}`;
      hr();
    };
    bindCandidateFallback('name-pick');
    bindCandidateFallback('surname-pick');
    refreshHistorySelection();
    addHistory(historyItem);
  }, '#fr');
});

