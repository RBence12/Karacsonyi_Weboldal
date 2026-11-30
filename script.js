'use strict';

/* ===== Elemek ===== */
const nameIn  = document.getElementById('nameIn');
const saveBtn = document.getElementById('saveBtn');
const title   = document.getElementById('title');
const santa   = document.getElementById('santa');
const cd      = document.getElementById('cd');
const arrived = document.getElementById('arrived');
const dEl = document.getElementById('d');
const hEl = document.getElementById('h');
const mEl = document.getElementById('m');
const sEl = document.getElementById('s');

const DEFAULT_TITLE = 'Boldog Mikulást!';
const STORAGE_KEY   = 'm_nev';

/* ===== Segédfüggvények ===== */
const random = (min, max) => Math.random() * (max - min) + min;
const pick   = (arr) => arr[Math.floor(Math.random() * arr.length)];
const pad    = (n) => String(n).padStart(2, '0');


/* =========================================================
   1. Névre szóló üdvözlés és mentés
   ========================================================= */
function updateTitle(name) {
  // textContent: a beírt szöveg sosem értelmeződik HTML-ként
  title.textContent = name ? `Boldog Mikulást, ${name}!` : DEFAULT_TITLE;
}

function saveName() {
  const name = nameIn.value.trim();
  updateTitle(name);

  try {
    if (name) {
      localStorage.setItem(STORAGE_KEY, name);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch (e) {
    // ha a böngésző letiltja a tárhelyet, a cím attól még frissül
  }
}

function loadName() {
  // 1) URL-paraméter: index.html?nev=Anna
  let name = (new URLSearchParams(window.location.search).get('nev') || '').trim();

  // 2) ha nincs az URL-ben, a korábban elmentett név
  if (!name) {
    try {
      name = localStorage.getItem(STORAGE_KEY) || '';
    } catch (e) {
      name = '';
    }
  }

  if (name) {
    nameIn.value = name.slice(0, 30);
    saveName();
  }
}

saveBtn.addEventListener('click', saveName);

nameIn.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    saveName();
  }
});

loadName();


/* =========================================================
   2. Élő visszaszámláló december 6-ig
   ========================================================= */
function updateCountdown() {
  const now  = new Date();
  const year = now.getFullYear();

  // december 6. egész napján a kártyák helyett az üzenet látszik
  // (a hónapok 0-tól számozódnak, ezért a december = 11)
  const isSantaDay = now.getMonth() === 11 && now.getDate() === 6;
  cd.hidden      = isSantaDay;
  arrived.hidden = !isSantaDay;
  if (isSantaDay) {
    return;
  }

  // idei december 6. éjfél, vagy ha már elmúlt, a jövő évi
  let target = new Date(year, 11, 6);
  if (now >= target) {
    target = new Date(year + 1, 11, 6);
  }

  const diff    = Math.floor((target - now) / 1000); // hátralévő másodpercek
  const days    = Math.floor(diff / 86400);
  const hours   = Math.floor((diff % 86400) / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;

  dEl.textContent = pad(days);
  hEl.textContent = pad(hours);
  mEl.textContent = pad(minutes);
  sEl.textContent = pad(seconds);
}

updateCountdown();                   // azonnal, hogy ne 00-val induljon
setInterval(updateCountdown, 1000);  // utána másodpercenként


/* =========================================================
   3. Ajándékszórás a szánra kattintva
   ========================================================= */
const GIFTS = ['🎁', '🧸', '🍫', '🍬', '🍭', '🧦', '🚂', '⚽'];

santa.addEventListener('click', (e) => {
  for (let i = 0; i < 3; i++) {
    const gift = document.createElement('span');
    gift.className = 'gift';
    gift.textContent = pick(GIFTS);

    // a kurzor pozíciójánál jelenik meg
    gift.style.left = `${e.clientX}px`;
    gift.style.top  = `${e.clientY}px`;

    // mindegyik kicsit más irányba sodródik és forog
    gift.style.setProperty('--dx',  `${random(-90, 90)}px`);
    gift.style.setProperty('--rot', `${random(-540, 540)}deg`);

    document.body.appendChild(gift);

    // 2,2 mp múlva törlés a DOM-ból
    setTimeout(() => gift.remove(), 2200);
  }
});


/* =========================================================
   4. Folyamatos hóesés
   ========================================================= */
const FLAKES = ['❄', '❅', '❆', '•'];

function createSnowflake() {
  const flake = document.createElement('span');
  flake.className = 'snow';
  flake.textContent = pick(FLAKES);

  const duration = random(4, 8); // hullási idő másodpercben

  flake.style.left = `${random(0, 100)}vw`;
  flake.style.fontSize = `${random(10, 24)}px`;
  flake.style.opacity = random(0.5, 1).toFixed(2);
  flake.style.animationDuration = `${duration}s`;

  document.body.appendChild(flake);

  // a hullási idő letelte után eltávolítjuk
  setTimeout(() => flake.remove(), duration * 1000);
}

setInterval(createSnowflake, 130);


/* =========================================================
   5. Hulló csillag: a bal felső sarokból a jobb alsó havas dombra
   ========================================================= */
const ground = document.querySelector('.ground');
const SPARKS = ['✦', '✧', '⋆', '•'];

// A havas domb felső ívének magassága (y) egy adott x pontban,
// hogy a csillag pontosan a hó felszínén érjen földet.
// A domb teteje egy fél ellipszis (border-radius: 50% 50% 0 0).
function groundSurfaceY(x) {
  if (!ground) {
    return window.innerHeight * 0.9;
  }
  const r  = ground.getBoundingClientRect();
  const rx = r.width / 2;    // az ív vízszintes sugara
  const ry = r.height / 2;   // az ív függőleges sugara
  const cx = r.left + rx;    // a domb közepe
  const t  = Math.min(Math.abs(x - cx) / rx, 1);
  return r.top + ry - ry * Math.sqrt(1 - t * t);
}

// apró, lehulló csillagpor a csóva mögött
function spawnDust(x, y) {
  const dust = document.createElement('span');
  dust.className = 'star-dust';
  dust.style.left = `${x}px`;
  dust.style.top  = `${y}px`;
  dust.style.setProperty('--size', `${random(2, 5)}px`);
  dust.style.setProperty('--dx', `${random(-10, 10)}px`);
  dust.style.setProperty('--dy', `${random(8, 28)}px`);
  document.body.appendChild(dust);
  setTimeout(() => dust.remove(), 1200);
}

// földet éréskor: felvillanás + felfelé szóródó szikrák
function starBurst(x, y) {
  const flash = document.createElement('span');
  flash.className = 'star-flash';
  flash.style.left = `${x}px`;
  flash.style.top  = `${y}px`;
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 1000);

  for (let i = 0; i < 16; i++) {
    const spark = document.createElement('span');
    spark.className = 'star-spark';
    spark.textContent = pick(SPARKS);

    const angle = random(-170, -10) * Math.PI / 180; // felfelé, legyezőszerűen
    const dist  = random(40, 120);

    spark.style.left = `${x}px`;
    spark.style.top  = `${y}px`;
    spark.style.fontSize = `${random(14, 26)}px`;
    spark.style.setProperty('--bx', `${Math.cos(angle) * dist}px`);
    spark.style.setProperty('--by', `${Math.sin(angle) * dist}px`);

    document.body.appendChild(spark);
    setTimeout(() => spark.remove(), 1400);
  }
}

function launchShootingStar() {
  const w = window.innerWidth;

  // indulás: bal felső sarok (épp a képernyőn kívül)
  const x0 = random(-30, w * 0.08);
  const y0 = -20;

  // érkezés: jobb alul, a havas domb felszínén
  const x1 = w * random(0.8, 0.92);
  const y1 = groundSurfaceY(x1);

  // a csóva dőlésszöge és a repülési idő a megtett úthoz igazítva
  const dx = x1 - x0;
  const dy = y1 - y0;
  const angle    = Math.atan2(dy, dx) * 180 / Math.PI;
  const distance = Math.hypot(dx, dy);
  const duration = Math.min(Math.max(distance / 750, 1.6), 2.8); // mp

  const star = document.createElement('div');
  star.className = 'shooting-star';
  star.innerHTML = '<span class="star-tail"></span><span class="star-head"></span>';

  // az értékeket CSS-változókként adjuk át a @keyframes shoot animációnak
  star.style.setProperty('--x0', `${x0}px`);
  star.style.setProperty('--y0', `${y0}px`);
  star.style.setProperty('--x1', `${x1}px`);
  star.style.setProperty('--y1', `${y1}px`);
  star.style.setProperty('--angle', `${angle}deg`);
  star.style.setProperty('--len', `${Math.min(320, w * 0.4)}px`);
  star.style.setProperty('--dur', `${duration}s`);

  document.body.appendChild(star);

  // repülés közben ~30 ms-onként csillagport szórunk a fej helyére
  const head = star.querySelector('.star-head');
  let lastDust = 0;

  function dustLoop(time) {
    if (!star.isConnected) {
      return;
    }
    if (time - lastDust > 30) {
      lastDust = time;
      const r = head.getBoundingClientRect();
      spawnDust(r.left + r.width / 2, r.top + r.height / 2);
    }
    requestAnimationFrame(dustLoop);
  }
  requestAnimationFrame(dustLoop);

  // földet érés: a csillag eltűnik, szikrák szállnak, majd jöhet a következő
  star.addEventListener('animationend', (e) => {
    if (e.animationName !== 'shoot') {
      return; // a csóva saját animációjának vége is ide "buborékol"
    }
    star.remove();
    starBurst(x1, y1);
    setTimeout(launchShootingStar, random(6000, 12000));
  });
}

// az első csillag 1,5 mp után indul, utána 6–12 mp-enként jön újabb
setTimeout(launchShootingStar, 1500);


/* =========================================================
   6. Interaktív karácsonyfa
      – a fát SVG-ben rajzoljuk meg (csillag, lomb, díszek, fényfüzér)
      – a fényfüzér 9 mp-enként programot vált
      – idővel behavazódik, kattintásra lerázza a havat
   ========================================================= */
const treeSvg = document.getElementById('xmasTree');
const SVG_NS  = 'http://www.w3.org/2000/svg';
const TREE_CX = 150;   // a fa középvonala (SVG-koordinátában)

// a lombszintek fentről lefelé: csúcs (top), alsó él (bottom), fél szélesség (half)
const TIERS = [
  { top: 52,  bottom: 138, half: 56 },
  { top: 94,  bottom: 206, half: 84 },
  { top: 148, bottom: 282, half: 112 },
  { top: 208, bottom: 362, half: 140 },
];

const bulbs       = [];  // fényfüzér-izzók
const clumps      = [];  // hókupacok a lombon
const snowCaps    = [];  // hósávok a szintek "vállán"
const presentLids = [];  // hó az ajándékok tetején
let snowLevel       = 0; // 0 = tiszta fa, 1 = teljesen havas
let snowPausedUntil = 0; // lerázás után egy kis szünet

// SVG-elem létrehozása attribútumokkal
function svgEl(tag, attrs = {}, parent = null) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, value);
  }
  if (parent) {
    parent.appendChild(el);
  }
  return el;
}

// a lomb fél szélessége adott magasságban (kicsit beljebb, hogy a díszek a lombon maradjanak)
function halfAt(tier, y) {
  return tier.half * ((y - tier.top) / (tier.bottom - tier.top)) * 0.82;
}

// egy szint látható része: a felette lévő szint alsó éle alatt kezdődik
function visibleRange(k) {
  const tier = TIERS[k];
  const start = k === 0 ? tier.top + 20 : TIERS[k - 1].bottom + 12;
  return [start, tier.bottom - 4];
}

// egy lombszint körvonala: homorú oldalak, alul lelógó ágvégek (hullámos él)
function tierPath(tier) {
  const h = tier.bottom - tier.top;
  const n = Math.round(tier.half / 14);  // ágvégek száma
  const step = (2 * tier.half) / n;

  let d = `M ${TREE_CX} ${tier.top} Q ${TREE_CX + tier.half * 0.45} ${tier.top + h * 0.6} ${TREE_CX + tier.half} ${tier.bottom}`;
  for (let i = 0; i < n; i++) {
    const x = TREE_CX + tier.half - step * (i + 1);
    d += ` Q ${x + step / 2} ${tier.bottom + 14} ${x} ${tier.bottom}`;
  }
  d += ` Q ${TREE_CX - tier.half * 0.45} ${tier.top + h * 0.6} ${TREE_CX} ${tier.top} Z`;
  return d;
}

// az ágvégek legalsó pontjainak x-koordinátái (ide akasztjuk a gömböket)
function tierTips(tier) {
  const n = Math.round(tier.half / 14);
  const step = (2 * tier.half) / n;
  return Array.from({ length: n }, (_, i) => TREE_CX + tier.half - step * (i + 0.5));
}

// hósáv: egyenes teteje, "csöpögő" alja
function wavyBand(y0, y1) {
  let d = `M 0 ${y0} L 300 ${y0} L 300 ${y1}`;
  for (let x = 300; x > 0; x -= 15) {
    d += ` Q ${x - 7.5} ${(y1 + random(4, 12)).toFixed(1)} ${x - 15} ${y1}`;
  }
  return `${d} Z`;
}

// színátmenetek, szűrők
function buildDefs() {
  const defs = svgEl('defs', {}, treeSvg);
  defs.innerHTML = `
    <linearGradient id="tierGrad" x1="0" x2="1">
      <stop offset="0" stop-color="#0a3a22"/>
      <stop offset="0.5" stop-color="#1c7a45"/>
      <stop offset="1" stop-color="#0b3f25"/>
    </linearGradient>
    <linearGradient id="tierShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.5" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.3"/>
    </linearGradient>
    <linearGradient id="trunkGrad" x1="0" x2="1">
      <stop offset="0" stop-color="#4a2e19"/>
      <stop offset="0.5" stop-color="#8b5a2b"/>
      <stop offset="1" stop-color="#4a2e19"/>
    </linearGradient>
    <linearGradient id="snowGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#dde8f6"/>
    </linearGradient>
    <linearGradient id="presentShade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.25"/>
      <stop offset="0.6" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.25"/>
    </linearGradient>
    <radialGradient id="treeGlow">
      <stop offset="0" stop-color="#ffd27f" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#ffd27f" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="starHalo">
      <stop offset="0" stop-color="#fff7c2" stop-opacity="0.95"/>
      <stop offset="0.4" stop-color="#ffd34d" stop-opacity="0.4"/>
      <stop offset="1" stop-color="#ffd34d" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="starGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff6c8"/>
      <stop offset="0.5" stop-color="#ffd34d"/>
      <stop offset="1" stop-color="#e09b17"/>
    </linearGradient>
    <linearGradient id="rayGrad" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#fff3b0" stop-opacity="0.9"/>
      <stop offset="1" stop-color="#fff3b0" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="ball-red" cx="0.38" cy="0.32" r="0.75">
      <stop offset="0" stop-color="#ffb3b3"/>
      <stop offset="0.35" stop-color="#e3263b"/>
      <stop offset="1" stop-color="#7a0c1a"/>
    </radialGradient>
    <radialGradient id="ball-gold" cx="0.38" cy="0.32" r="0.75">
      <stop offset="0" stop-color="#fff6c9"/>
      <stop offset="0.35" stop-color="#f2c14e"/>
      <stop offset="1" stop-color="#94620d"/>
    </radialGradient>
    <radialGradient id="ball-silver" cx="0.38" cy="0.32" r="0.75">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.35" stop-color="#d6e0ec"/>
      <stop offset="1" stop-color="#6b7d96"/>
    </radialGradient>
    <radialGradient id="glow-red">
      <stop offset="0" stop-color="#ff4d4d" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#ff4d4d" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow-gold">
      <stop offset="0" stop-color="#ffd34d" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#ffd34d" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow-silver">
      <stop offset="0" stop-color="#e8f1ff" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#e8f1ff" stop-opacity="0"/>
    </radialGradient>
    <filter id="tierShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3"/>
    </filter>`;
  return defs;
}

// fényfüzér-izzó: színes fényudvar + mag + apró csillanás
function addBulb(parent, x, y) {
  const g = svgEl('g', { class: 'bulb' }, parent);
  svgEl('circle', { class: 'halo', cx: x.toFixed(1), cy: y.toFixed(1), r: 6 }, g);
  svgEl('circle', { class: 'core', cx: x.toFixed(1), cy: y.toFixed(1), r: 2.4 }, g);
  svgEl('circle', { class: 'spark', cx: (x - 0.7).toFixed(1), cy: (y - 0.7).toFixed(1), r: 0.9 }, g);
  bulbs.push({ el: g, y });
}

// lelógó gömbdísz egy ágvégen
function addBauble(parent, x, tipY, color) {
  const stringLen = random(4, 9);
  const r  = random(5.5, 7.5);
  const cy = tipY + stringLen + r;

  const g = svgEl('g', { class: 'bauble' }, parent);
  g.style.setProperty('--ox', `${x}px`);
  g.style.setProperty('--oy', `${tipY}px`);
  g.style.setProperty('--d', `${-random(0, 3).toFixed(2)}s`); // mind máskor ragyog

  svgEl('line', { class: 'bauble-string', x1: x, y1: tipY, x2: x, y2: cy - r }, g);
  svgEl('circle', { class: 'bauble-glow', cx: x, cy, r: r * 2.4, fill: `url(#glow-${color})` }, g);
  svgEl('circle', { cx: x, cy, r, fill: `url(#ball-${color})` }, g);
  svgEl('rect', { x: x - 1.8, y: cy - r - 2, width: 3.6, height: 2.6, rx: 0.6, fill: '#e9c46a' }, g);
  svgEl('ellipse', { class: 'bauble-shine', cx: x - r * 0.35, cy: cy - r * 0.38, rx: r * 0.28, ry: r * 0.18, fill: '#fff' }, g);
}

// csillag a fa tetején: fényudvar, forgó sugarak, ötágú csillag
function buildStar(parent) {
  const cx = TREE_CX;
  const cy = 32;
  const g = svgEl('g', { class: 'tree-star' }, parent);

  svgEl('circle', { class: 'star-halo', cx, cy, r: 38, fill: 'url(#starHalo)' }, g);

  const rays = svgEl('g', { class: 'star-rays' }, g);
  for (let i = 0; i < 8; i++) {
    const len = i % 2 ? 34 : 52;
    svgEl('polygon', {
      points: `${cx - 1.4},${cy} ${cx},${cy - len} ${cx + 1.4},${cy}`,
      transform: `rotate(${i * 45} ${cx} ${cy})`,
      fill: 'url(#rayGrad)',
    }, rays);
  }

  const points = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 22 : 9.5;               // külső és belső csúcsok
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    points.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  svgEl('polygon', {
    class: 'star-body', points: points.join(' '), fill: 'url(#starGrad)',
    stroke: '#fff3b0', 'stroke-width': 1, 'stroke-linejoin': 'round',
  }, g);
  svgEl('circle', { cx, cy, r: 3.2, fill: '#fff' }, g);
}

// ajándékdoboz a fa alatt (tetején gyűlhet a hó)
function addPresent(parent, x, y, w, h, boxColor, ribbonColor) {
  const g = svgEl('g', {}, parent);
  svgEl('rect', { x, y, width: w, height: h, rx: 2, fill: boxColor }, g);
  svgEl('rect', { x: x + w / 2 - 2, y, width: 4, height: h, fill: ribbonColor }, g);
  svgEl('rect', { x, y: y + h * 0.38, width: w, height: 3.5, fill: ribbonColor }, g);
  svgEl('rect', { x, y, width: w, height: h, rx: 2, fill: 'url(#presentShade)' }, g);

  // hó a doboz tetején
  svgEl('rect', { class: 'snow-cap snow-lid', x: x - 1.5, y: y - 4, width: w + 3, height: 5, rx: 2.5 }, g);
  presentLids.push({ x, y, w });

  // masni
  const bx = x + w / 2;
  svgEl('ellipse', { cx: bx - 4, cy: y - 2, rx: 4.5, ry: 2.6, fill: ribbonColor, transform: `rotate(-25 ${bx - 4} ${y - 2})` }, g);
  svgEl('ellipse', { cx: bx + 4, cy: y - 2, rx: 4.5, ry: 2.6, fill: ribbonColor, transform: `rotate(25 ${bx + 4} ${y - 2})` }, g);
  svgEl('circle', { cx: bx, cy: y - 1.5, r: 1.8, fill: ribbonColor }, g);
}

// a teljes fa felépítése
function buildTree() {
  const defs = buildDefs();

  // meleg fényudvar a fa mögött
  svgEl('ellipse', { class: 'tree-glow', cx: TREE_CX, cy: 220, rx: 165, ry: 220, fill: 'url(#treeGlow)' }, treeSvg);

  const body = svgEl('g', { class: 'tree-body' }, treeSvg); // ez rázkódik

  // törzs
  svgEl('rect', { x: 139, y: 350, width: 22, height: 56, rx: 3, fill: 'url(#trunkGrad)' }, body);

  // díszek színei: piros–arany, néhol ezüst (mint a Vörösmarty téri fán)
  const COLORS = ['red', 'gold', 'red', 'silver'];
  // fényfüzér-ívek szintenként (a látható rész hányadától hányadáig)
  const DRAPES = [
    [[0.2, 0.85]],
    [[0.1, 0.8]],
    [[0.05, 0.45], [0.55, 0.95]],
    [[0.05, 0.42], [0.52, 0.92]],
  ];

  // alulról felfelé rajzolunk, így a felső szintek takarják az alsókat
  for (let k = TIERS.length - 1; k >= 0; k--) {
    const tier = TIERS[k];
    const d = tierPath(tier);
    const [vs, ve] = visibleRange(k);

    // árnyék az alatta lévő szintre
    if (k < TIERS.length - 1) {
      svgEl('path', { d, fill: '#000', opacity: 0.35, transform: 'translate(0 7)', filter: 'url(#tierShadow)' }, body);
    }

    // lomb + sötétedés az alján
    svgEl('path', { d, fill: 'url(#tierGrad)' }, body);
    svgEl('path', { d, fill: 'url(#tierShade)' }, body);

    // hósáv a szint "vállán" (a lomb körvonalára vágva)
    const clip = svgEl('clipPath', { id: `tierClip${k}` }, defs);
    svgEl('path', { d }, clip);
    const capTop    = k === 0 ? tier.top - 2 : TIERS[k - 1].bottom;
    const capBottom = capTop + (k === 0 ? 26 : 24);
    const capGroup  = svgEl('g', { 'clip-path': `url(#tierClip${k})` }, body);
    svgEl('path', { class: 'snow-cap', d: wavyBand(capTop, capBottom) }, capGroup);
    snowCaps.push({ k, capTop, capBottom });

    // hókupacok szétszórva (mindegyik más "hómennyiségnél" jelenik meg)
    const clumpCount = [6, 9, 12, 15][k];
    for (let i = 0; i < clumpCount; i++) {
      const y  = random(vs + 6, ve);
      const x  = TREE_CX + random(-1, 1) * halfAt(tier, y);
      const rx = random(3.5, 7);
      const clump = svgEl('ellipse', {
        class: 'snow-clump', cx: x.toFixed(1), cy: y.toFixed(1),
        rx: rx.toFixed(1), ry: (rx * 0.5).toFixed(1),
      }, body);
      clump.threshold = random(0.05, 0.95);
      clumps.push(clump);
    }

    // fényfüzér: ferde, belógó ívek, rajtuk izzók
    DRAPES[k].forEach(([f0, f1], j) => {
      const y0 = vs + (ve - vs) * f0;
      const y2 = vs + (ve - vs) * f1;
      const dir = (k + j) % 2 === 0 ? 1 : -1;   // váltakozó irány, mint egy spirál
      const p0 = { x: TREE_CX - dir * halfAt(tier, y0), y: y0 };
      const p2 = { x: TREE_CX + dir * halfAt(tier, y2), y: y2 };
      const p1 = { x: (p0.x + p2.x) / 2, y: (p0.y + p2.y) / 2 + 16 };

      svgEl('path', { class: 'garland', d: `M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}` }, body);

      const n = Math.max(4, Math.round(Math.hypot(p2.x - p0.x, p2.y - p0.y) / 13));
      for (let i = 0; i <= n; i++) {
        const t = i / n;  // pont a másodfokú Bézier-görbén
        const x = (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * p1.x + t ** 2 * p2.x;
        const y = (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * p1.y + t ** 2 * p2.y;
        addBulb(body, x, y);
      }
    });

    // gömbdíszek minden második ágvégen, szimmetrikusan
    const tips = tierTips(tier);
    tips.forEach((x, i) => {
      const j = Math.min(i, tips.length - 1 - i);
      if (j % 2 === 0) {
        addBauble(body, x, tier.bottom + 7, COLORS[(k + j / 2) % COLORS.length]);
      }
    });
  }

  buildStar(body);

  // ajándékok és kis hókupac a fa tövében (ezek nem rázkódnak)
  const base = svgEl('g', { class: 'tree-base' }, treeSvg);
  addPresent(base, 94, 378, 30, 26, '#c62839', '#f2c14e');
  addPresent(base, 177, 384, 26, 20, '#e0a526', '#c62839');
  addPresent(base, 120, 391, 19, 15, '#2f5fa8', '#f4f4f4');
  svgEl('ellipse', { cx: TREE_CX, cy: 413, rx: 105, ry: 15, fill: '#fff' }, base);
}

/* --- fényfüzér-programok (dinamikusan váltakoznak) --- */
const LIGHT_MODES = [
  { // meleg fehér, véletlenszerű pislákolás – mint a Vörösmarty téren
    color: () => pick(['#fff6d5', '#ffe39a', '#ffd166']),
    dur:   () => random(1.4, 2.8),
    delay: (bulb, i, dur) => -random(0, dur),
  },
  { // színes hullám fentről lefelé
    color: (i) => ['#ff4d4d', '#ffd34d', '#5ee37b', '#55b9ff', '#ff7ae0'][i % 5],
    dur:   () => 1.8,
    delay: (bulb, i, dur) => -(1 - bulb.y / 430) * dur,
  },
  { // piros–arany felváltva villog
    color: (i) => (i % 2 ? '#ffd34d' : '#ff4d4d'),
    dur:   () => 1.2,
    delay: (bulb, i, dur) => (i % 2 ? -dur / 2 : 0),
  },
];
let lightMode = 0;

function applyLightMode() {
  const mode = LIGHT_MODES[lightMode];
  bulbs.forEach((bulb, i) => {
    const dur = mode.dur();
    bulb.el.style.setProperty('--c', mode.color(i));
    bulb.el.style.setProperty('--dur', `${dur.toFixed(2)}s`);
    bulb.el.style.setProperty('--delay', `${mode.delay(bulb, i, dur).toFixed(2)}s`);
  });
}

/* --- behavazás --- */
function applySnow() {
  treeSvg.style.setProperty('--snow', snowLevel.toFixed(3));
  clumps.forEach((clump) => clump.classList.toggle('on', snowLevel > clump.threshold));
}

// SVG-koordináta átváltása képernyő-koordinátára
function svgToScreen(x, y) {
  return new DOMPoint(x, y).matrixTransform(treeSvg.getScreenCTM());
}

// egy lehulló hódarab
function spawnTreeSnow(x, y, size, groundY) {
  const piece = document.createElement('span');
  piece.className = 'tree-snow';
  const dur = random(0.8, 1.4);

  piece.style.left = `${x}px`;
  piece.style.top  = `${y}px`;
  piece.style.width = piece.style.height = `${size.toFixed(1)}px`;
  piece.style.setProperty('--dx', `${random(-28, 28)}px`);
  piece.style.setProperty('--fall', `${Math.max(groundY - y + random(-6, 10), 20)}px`);
  piece.style.animationDuration = `${dur}s`;
  piece.style.animationDelay = `${random(0, 0.15)}s`;

  document.body.appendChild(piece);
  setTimeout(() => piece.remove(), (dur + 0.3) * 1000);
}

// a fán lévő hó leesik: hódarabokat indítunk a havas pontokról
function shakeOffSnow() {
  const scale   = treeSvg.getScreenCTM().a;     // 1 SVG-egység hány pixel
  const groundY = svgToScreen(TREE_CX, 412).y;

  clumps.forEach((clump) => {
    if (clump.classList.contains('on')) {
      const r = clump.getBoundingClientRect();
      spawnTreeSnow(r.left + r.width / 2, r.top + r.height / 2, Math.max(r.width * 0.8, 4), groundY);
    }
  });

  snowCaps.forEach(({ k, capTop, capBottom }) => {
    const y = capTop + 8 + (capBottom - capTop - 8) * snowLevel * 0.5;
    const w = halfAt(TIERS[k], y);
    for (let x = -w; x <= w; x += 9) {
      const p = svgToScreen(TREE_CX + x, y);
      spawnTreeSnow(p.x, p.y, random(4, 9) * scale, groundY);
    }
  });

  presentLids.forEach(({ x, y, w }) => {
    for (let i = 0; i < 3; i++) {
      const p = svgToScreen(x + random(0, w), y - 2);
      spawnTreeSnow(p.x, p.y, random(3, 6) * scale, groundY);
    }
  });
}

/* --- indítás --- */
buildTree();
applyLightMode();
applySnow();

const treeBody = treeSvg.querySelector('.tree-body');

// fényprogram-váltás 9 mp-enként
setInterval(() => {
  lightMode = (lightMode + 1) % LIGHT_MODES.length;
  applyLightMode();
}, 9000);

// lassú behavazódás: kb. 30 mp alatt lesz teljesen havas
setInterval(() => {
  if (Date.now() < snowPausedUntil || snowLevel >= 1) {
    return;
  }
  snowLevel = Math.min(1, snowLevel + 0.008);
  applySnow();
}, 250);

// kattintás: a fa megrázkódik, a hó leesik, aztán újra gyűlni kezd
treeSvg.addEventListener('click', () => {
  treeBody.classList.remove('shake');
  treeBody.getBoundingClientRect(); // újraindítja a rázás animációt
  treeBody.classList.add('shake');

  if (snowLevel > 0.03) {
    shakeOffSnow();
  }
  snowLevel = 0;
  applySnow();
  snowPausedUntil = Date.now() + 2500;
});

treeBody.addEventListener('animationend', (e) => {
  if (e.animationName === 'treeShake') {
    treeBody.classList.remove('shake');
  }
});
