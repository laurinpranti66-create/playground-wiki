/* PlayGround Wiki – laeuft komplett im Browser aus data.js (window.WIKI). Gebaut von tools/wiki/build.py. */
(function () {
  'use strict';
  const W = window.WIKI || {};
  const $ = (s, el) => (el || document).querySelector(s);
  const main = $('#main');
  const QL = new URLSearchParams(location.search).get('lang');
  if (QL === 'de' || QL === 'en') localStorage.setItem('pgwiki-lang', QL);
  let L = localStorage.getItem('pgwiki-lang') || ((navigator.language || 'de').startsWith('de') ? 'de' : 'en');
  const en = () => L === 'en';
  const T = (de, e) => (en() && e != null && e !== '' ? e : de);
  const N = (o, f) => (o ? T(o[f || 'name'], o[(f || 'name') + '_en']) : '');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n, d) => (n == null ? '' : Number(n).toLocaleString(en() ? 'en-US' : 'de-DE', { maximumFractionDigits: d == null ? 2 : d }));
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'];
  const roman = s => ROMAN[s] || String(s);

  // ------------------------------------------------------------------ Daten aufbereiten
  const items = W.items || {};
  const vanilla = W.vanilla || {};
  const rar = W.rarities || {};
  const recipes = W.recipes || [];
  const sources = W.sources || [];
  const recipeOf = {}, usedIn = {}, obtain = {};
  recipes.forEach(r => {
    (recipeOf[r.result] = recipeOf[r.result] || []).push(r);
    r.ingredients.forEach(i => { const l = (usedIn[i.ref] = usedIn[i.ref] || []); if (!l.includes(r)) l.push(r); });
  });
  sources.forEach((s, si) => { s._i = si; (s.drops || []).forEach(d => (obtain[d.ref] = obtain[d.ref] || []).push({ s, d })); });
  // Abgeleitete Quellen aus build.py (z. B. jede Ultra aus jeder Quelle für zufällige Ultra-Bücher)
  const DV = W.derived || {};
  (DV.list || []).forEach(([r, i, di, f, ni]) => {
    const s = sources[i]; const d0 = s && (s.drops || [])[di]; if (!d0) return;
    const nt = (DV.notes || [])[ni] || [];
    const d = Object.assign({}, d0, { ref: r, pct: d0.pct == null ? null : d0.pct * f, note: [nt[0], d0.note].filter(Boolean).join(' · '), note_en: [nt[1], d0.note_en || d0.note].filter(Boolean).join(' · ') });
    (obtain[r] = obtain[r] || []).push({ s, d });
  });
  const mobs = (W.mobs && W.mobs.bestiary) || [];
  const bosses = (W.mobs && W.mobs.bosses) || [];
  // Dungeon-Bosse (F1–F7, M1–M7): Bild = ihre Trophaee bzw. ihr Meister-Splitter
  const dBosses = (W.dungeons && W.dungeons.bosses) || [];
  function dImg(b) { const l = (b && b.loot) || {}; const r = l.trophy || l.shard; return (r && items[r] && items[r].icon) || (vanilla['vanilla:WITHER_SKELETON_SKULL'] || {}).icon; }
  const zones = (W.mobs && W.mobs.zones) || [];
  const guide = W.guide || { categories: [], articles: [], synonyms: {} };
  const arts = {}; (guide.articles || []).forEach(a => (arts[a.id] = a));
  // Boss-Namen in Quellen nachtragen (PGItems kennt sie nicht)
  sources.forEach(s => { if (!s.name) { const b = bosses.find(b => b.id === s.id); if (b) { s.name = b.name; s.name_en = b.name_en; } } });

  const TYPE = {
    material: ['Funde', 'Materials'], compacted: ['Verdichtet', 'Compacted'], weapon: ['Waffen', 'Weapons'], armor: ['Rüstung', 'Armor'],
    tool: ['Werkzeuge', 'Tools'], talisman: ['Talismane', 'Talismans'], potion: ['Tränke', 'Potions'], gadget: ['Hilfsmittel', 'Gadgets'],
    storage: ['Lager', 'Storage'], summon: ['Beschwörungen', 'Summons'], shield: ['Schilde', 'Shields']
  };
  const itemType = x => x.kind === 'material' ? 'material' : x.kind === 'compacted' ? 'compacted' : (x.type || 'gadget');
  const STYPE = {
    mob: ['Mob', 'Mob'], boss: ['Boss', 'Boss'], ore: ['Erz', 'Ore'], tree: ['Baum', 'Tree'], crop: ['Pflanze', 'Crop'], fishing: ['Angeln', 'Fishing'],
    chest: ['Truhe', 'Chest'], visitor: ['Besucher', 'Visitor'], pest: ['Schädling', 'Pest'], shop: ['Shop', 'Shop'], reward: ['Belohnung', 'Reward'],
    world: ['Welt', 'World'], animal: ['Hof-Tier', 'Farm animal'], other: ['Sonstiges', 'Other']
  };
  const PLUG = {
    items: ['Vanilla Plus', 'Vanilla Plus'], mobs: ['Kampf', 'Combat'], fishing: ['Angeln', 'Fishing'], hunt: ['Jagd', 'Hunt'], mining: ['Tiefe', 'The Deep'],
    grove: ['Hain', 'The Grove'], realms: ['Gebiete', 'Realms'], garden: ['Garten', 'Garden'], pets: ['Haustiere', 'Pets'], enchants: ['Verzauberungen', 'Enchanting'], dungeons: ['Dungeons', 'Dungeons']
  };
  const MISC = {
    'book:ultra': { name: 'Ultra-Buch (zufällig)', name_en: 'Ultra Book (random)', icon: (vanilla['vanilla:ENCHANTED_BOOK'] || {}).icon, glint: true },
    money: { name: 'Geld', name_en: 'Money', icon: (vanilla['vanilla:GOLD_NUGGET'] || {}).icon }
  };

  const OTHER = {
    dungeon_essence: ['Dungeon-Essenz', 'Dungeon essence', 'GLOWSTONE_DUST', '#/s/dungeons'], kernstaub: ['Kernstaub', 'Core dust', 'GLOWSTONE_DUST', '#/s/mining'],
    waldessenz: ['Waldessenz', 'Forest essence', 'BONE_MEAL', '#/s/grove'], hunt_marks: ['Jagd-Marken', 'Hunt marks', 'NAME_TAG', '#/s/hunt'], xp_levels: ['XP-Level', 'XP levels', 'EXPERIENCE_BOTTLE', '#/s/enchants'],
    garden_fertilizer: ['Dünger', 'Fertilizer', 'BONE_MEAL', '#/s/garden'], garden_compost: ['Kompost', 'Compost', 'BONE_MEAL', '#/s/garden'], pest_bait: ['Schädlings-Köder', 'Pest bait', 'TRIPWIRE_HOOK', '#/s/garden'],
    visitor_bell: ['Besucher-Glocke', 'Visitor bell', 'BELL', '#/s/garden']
  };
  function ref(r) {
    if (!r) return { name: '?', href: '#/' };
    const x = items[r];
    if (x) return { name: N(x), icon: x.icon, href: '#/i/' + encodeURIComponent(r), color: (rar[x.rarity] || {}).color, glint: x.glint, ref: r };
    const v = vanilla[r];
    if (v) return { name: N(v), icon: v.icon, href: '#/i/' + encodeURIComponent(r), ref: r };
    if (MISC[r]) return { name: N(MISC[r]), icon: MISC[r].icon, glint: MISC[r].glint, href: '#/i/' + encodeURIComponent(r), ref: r };
    const [ns, id] = r.split(':');
    if (ns === 'pet') { const p = petById(id); if (p) return { name: N(p), icon: p.img, href: (W.pets.pets || []).includes(p) ? '#/pet/' + p.id : '#/s/pets', ref: r }; }
    if (ns === 'ultra') { const u = ultraById(id); if (u) return { name: N(u), icon: (vanilla['vanilla:ENCHANTED_BOOK'] || {}).icon, glint: true, href: '#/i/' + encodeURIComponent(r), color: '#ff55ff', ref: r }; }
    if (ns === 'other') {
      if (id.startsWith('trophy_') && W.fishing) { const f = (W.fishing.trophy_fish || []).find(f => f.id === id.slice(7)); if (f) return { name: T('Trophäe: ', 'Trophy: ') + N(f), icon: f.img, href: '#/s/fishing', ref: r }; }
      const o = OTHER[id]; if (o) return { name: T(o[0], o[1]), icon: (vanilla['vanilla:' + o[2]] || {}).icon, href: o[3] || '#/', ref: r };
    }
    if (r === 'money') return { name: T('Geld', 'Money'), icon: (vanilla['vanilla:GOLD_NUGGET'] || {}).icon, href: '#/', ref: r };
    if (ns === 'xp') return { name: T('Erfahrung', 'XP') + (id ? ' (' + id + ')' : ''), icon: (vanilla['vanilla:EXPERIENCE_BOTTLE'] || {}).icon, href: '#/', ref: r };
    if (ns === 'vanilla') return { name: id.replace(/_/g, ' ').toLowerCase(), href: '#/i/' + encodeURIComponent(r), ref: r };
    return { name: (id || r).replace(/_/g, ' '), href: '#/i/' + encodeURIComponent(r), ref: r };
  }
  function petList() { const p = W.pets || {}; return (p.pets || []).concat(p.vanilla_pets || []); }
  function petById(id) { return petList().find(p => p.ref === 'pet:' + id) || petList().find(p => p.id === id); }
  function ultraList() { const e = W.enchants || {}; return e.ultras || []; }
  function ultraById(id) { return ultraList().find(u => u.id === id); }

  function img(src, cls, alt) { return src ? `<img class="px ${cls || ''}" src="${src}" alt="${esc(alt || '')}" loading="lazy">` : `<span class="noimg">?</span>`; }
  function slot(r, amount) {
    const x = ref(r);
    return `<span class="slot${x.glint ? ' glint' : ''}" data-ref="${esc(r)}">${img(x.icon)}${amount > 1 ? `<span class="amt">${amount}</span>` : ''}</span>`;
  }
  function link(r, amount) {
    const x = ref(r);
    return `<a class="ing" href="${x.href}" data-ref="${esc(r)}">${slot(r, amount)}<span style="${x.color ? 'color:' + x.color : ''}">${esc(x.name)}</span></a>`;
  }
  function inlineRef(r) {
    const x = ref(r);
    return `<a class="ic" href="${x.href}" data-ref="${esc(r)}"><span class="${x.glint ? 'glint' : ''}">${img(x.icon)}</span><span style="${x.color ? 'color:' + x.color : ''}">${esc(x.name)}</span></a>`;
  }
  function rarityBadge(id) { const r = rar[id]; return r ? `<span class="badge" style="color:${r.color}">${esc(N(r)).toUpperCase()}</span>` : ''; }

  // MiniMessage-artige Text-Stuecke -> HTML
  function segs(list) {
    if (!list) return '';
    return list.map(s => {
      let t = s.t || '';
      if (s.f && s.f !== 'minecraft:default' && s.f !== 'minecraft:uniform') return '';   // Pack-Symbole (eigener Font) gibt es im Browser nicht
      t = t.replace(/[-]/g, '');
      if (!t) return '';
      let st = '';
      if (s.c) st += 'color:' + s.c + ';';
      if (s.b) st += 'font-weight:700;';
      if (s.i) st += 'font-style:italic;';
      if (s.s) st += 'text-decoration:line-through;';
      if (s.u) st += 'text-decoration:underline;';
      return `<span style="${st}">${esc(t)}</span>`;
    }).join('');
  }
  function tooltip(x) {
    if (!x || !x.tt) return '';
    const name = en() && x.tt.name_en ? x.tt.name_en : x.tt.name;
    const lore = en() && x.tt.lore_en && x.tt.lore_en.length ? x.tt.lore_en : (x.tt.lore || []);
    const rc = (rar[x.rarity] || {}).color || '#aaaaaa';
    return `<div class="mctip tsh" style="--rc:${rc}"><span class="c1 a"></span><span class="c1 b"></span><div class="nm">${segs(name) || esc(N(x))}</div>${lore.map(l => `<div class="ln">${segs(l) || '&nbsp;'}</div>`).join('')}</div>`;
  }

  function chance(d) {
    if (d.pct == null) return '<span class="dim">–</span>';
    const p = d.pct;
    const one = p > 0 && p < 50 ? Math.round(100 / p) : null;
    return `<span class="pct">${num(p, p < 1 ? 3 : 2)} %${one && one > 1 ? `<small>(1 ${T('zu', 'in')} ${num(one, 0)})</small>` : ''}</span>`;
  }
  function amount(d) {
    if (d.min == null) return '';
    return d.min === d.max ? num(d.min) + '×' : num(d.min) + '–' + num(d.max) + '×';
  }

  // ------------------------------------------------------------------ Navigation
  function countType(t) { return Object.values(items).filter(x => itemType(x) === t).length; }
  function sideIcon(r) { const x = items[r] || vanilla[r]; return x ? img(x.icon) : ''; }
  function firstIcon(t) { const x = Object.values(items).find(x => itemType(x) === t && x.icon); return x ? img(x.icon) : ''; }
  function nav() {
    const sys = [['mining', 'vanilla:DIAMOND_PICKAXE'], ['grove', 'vanilla:OAK_LOG'], ['realms', 'vanilla:SNOW_BLOCK'], ['garden', 'vanilla:WHEAT'], ['fishing', 'vanilla:FISHING_ROD'],
      ['hunt', 'vanilla:BOW'], ['dungeons', 'vanilla:WITHER_SKELETON_SKULL'], ['pets', 'vanilla:BONE'], ['enchants', 'vanilla:ENCHANTED_BOOK']].filter(([k]) => W[k]);
    let h = `<a href="#/">${img((vanilla['vanilla:GRASS_BLOCK'] || {}).icon)}${T('Startseite', 'Home')}</a>`;
    h += `<div class="grp">Items</div>`;
    h += `<a href="#/items/all">${firstIcon('weapon')}${T('Alle Items', 'All items')}<span class="n">${Object.keys(items).length}</span></a>`;
    Object.keys(TYPE).forEach(t => { const n = countType(t); if (n) h += `<a href="#/items/${t}">${firstIcon(t)}${T(...TYPE[t])}<span class="n">${n}</span></a>`; });
    h += `<a href="#/sets">${firstIcon('armor')}${T('Rüstungs-Sets', 'Armor sets')}</a>`;
    h += `<div class="grp">${T('Welt', 'World')}</div>`;
    sys.forEach(([k, icon]) => { h += `<a href="#/s/${k}">${sideIcon(icon)}${T(...PLUG[k])}</a>`; });
    h += `<a href="#/zones">${sideIcon('vanilla:IRON_SWORD')}${T('Kampf-Gebiete', 'Combat zones')}</a>`;
    h += `<div class="grp">${T('Gegner', 'Enemies')}</div>`;
    h += `<a href="#/mobs">${sideIcon('vanilla:ZOMBIE_HEAD')}${T('Bestiarium', 'Bestiary')}<span class="n">${mobs.length}</span></a>`;
    h += `<a href="#/bosses">${sideIcon('vanilla:WITHER_SKELETON_SKULL')}${T('Bosse', 'Bosses')}<span class="n">${bosses.length}</span></a>`;
    h += `<div class="grp">Guides</div>`;
    (guide.categories || []).forEach(c => { h += `<a href="#/g/${c.id}">${img(c.img)}${esc(N(c, 'title'))}</a>`; });
    $('#side').innerHTML = h;
    markNav();
  }
  function markNav() {
    const h = location.hash || '#/';
    document.querySelectorAll('#side a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === h));
  }

  // ------------------------------------------------------------------ Seiten
  const routes = [];
  const route = (re, fn) => routes.push([re, fn]);
  function render() {
    const h = decodeURIComponent((location.hash || '#/').slice(1));
    for (const [re, fn] of routes) { const m = h.match(re); if (m) { main.innerHTML = fn(...m.slice(1)) + foot(); window.scrollTo(0, 0); after(); markNav(); $('#side').classList.remove('open'); return; } }
    main.innerHTML = `<div class="empty">${T('Seite nicht gefunden.', 'Page not found.')} <a href="#/">${T('Zur Startseite', 'Home')}</a></div>`;
  }
  function foot() {
    const d = W.generated ? new Date(W.generated) : null;
    return `<div class="foot">${T('Daten direkt aus dem Spiel exportiert', 'Data exported straight from the game')}${d ? ' · ' + d.toLocaleDateString(en() ? 'en-GB' : 'de-DE') : ''} · PlayGround Vanilla Plus</div>`;
  }
  function after() { document.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => copy(b.dataset.copy)); }
  function copy(t) {
    navigator.clipboard && navigator.clipboard.writeText(t);
    const d = document.createElement('div'); d.className = 'toast'; d.textContent = T('Kopiert: ', 'Copied: ') + t; document.body.appendChild(d); setTimeout(() => d.remove(), 1400);
  }

  // Start
  route(/^\/?$/, () => {
    const nItems = Object.keys(items).length;
    const tiles = [];
    Object.keys(TYPE).forEach(t => { const n = countType(t); if (n) tiles.push([`#/items/${t}`, firstIcon(t), T(...TYPE[t]), n + ' ' + T('Einträge', 'entries')]); });
    const sys = ['mining', 'grove', 'garden', 'fishing', 'hunt', 'dungeons', 'pets', 'enchants'].filter(k => W[k]);
    return `<div class="hero"><img class="hero-logo" src="logo.png?v=80d0b502" alt=""><h1 class="hero-title"><img src="logo-text.png" alt="PlayGround" class="hero-text-logo"><span>Wiki</span></h1>
      <p>${T('Alles zu Vanilla Plus an einem Ort: jedes Item mit Rezept und Herkunft, alle Drops mit echten Chancen, Mobs, Bosse, Gebiete und Guides. Die Daten kommen direkt aus dem Spiel.',
        'Everything about Vanilla Plus in one place: every item with its recipe and source, all drops with real chances, mobs, bosses, areas and guides. The data comes straight from the game.')}</p>
      <div class="stats"><div class="stat"><b>${nItems}</b><span>Items</span></div><div class="stat"><b>${recipes.length}</b><span>${T('Rezepte', 'Recipes')}</span></div>
      <div class="stat"><b>${sources.length}</b><span>${T('Drop-Quellen', 'Drop sources')}</span></div><div class="stat"><b>${mobs.length + bosses.length}</b><span>${T('Mobs & Bosse', 'Mobs & bosses')}</span></div>
      <div class="stat"><b>${(guide.articles || []).length}</b><span>Guides</span></div></div></div>
      <h2>Items</h2><div class="tiles">${tiles.map(t => `<a class="tile" href="${t[0]}">${t[1]}<div><b>${t[2]}</b><span>${t[3]}</span></div></a>`).join('')}</div>
      <h2>${T('Welt', 'World')}</h2><div class="tiles">${sys.map(k => `<a class="tile" href="#/s/${k}">${sysIcon(k)}<div><b>${T(...PLUG[k])}</b><span>${sysSub(k)}</span></div></a>`).join('')}
        <a class="tile" href="#/mobs">${sideIcon('vanilla:ZOMBIE_HEAD')}<div><b>${T('Bestiarium', 'Bestiary')}</b><span>${mobs.length} Mobs</span></div></a>
        <a class="tile" href="#/bosses">${sideIcon('vanilla:WITHER_SKELETON_SKULL')}<div><b>${T('Bosse', 'Bosses')}</b><span>${bosses.length} ${T('Bosse', 'bosses')}</span></div></a></div>
      <h2>Guides</h2><div class="tiles">${(guide.categories || []).map(c => `<a class="tile" href="#/g/${c.id}">${img(c.img)}<div><b>${esc(N(c, 'title'))}</b><span>${esc(N(c, 'desc') || '')}</span></div></a>`).join('')}</div>`;
  });
  function sysIcon(k) { return sideIcon({ mining: 'vanilla:DIAMOND_PICKAXE', grove: 'vanilla:OAK_LOG', realms: 'vanilla:SNOW_BLOCK', garden: 'vanilla:WHEAT', fishing: 'vanilla:FISHING_ROD', hunt: 'vanilla:BOW', dungeons: 'vanilla:WITHER_SKELETON_SKULL', pets: 'vanilla:BONE', enchants: 'vanilla:ENCHANTED_BOOK' }[k]); }
  function sysSub(k) { const n = sources.filter(s => s.plugin === k).length; return n ? n + ' ' + T('Drop-Quellen', 'drop sources') : ''; }

  // Item-Listen
  const SORTS = { stage: x => (x.stage || 0) * 10 + rarIdx(x.rarity), name: x => N(x).toLowerCase(), rarity: x => rarIdx(x.rarity) * 100 + (x.stage || 0) };
  function rarIdx(r) { return Object.keys(rar).indexOf(r); }
  let listState = { rarity: '', sort: 'stage', sub: '' };
  route(/^\/items\/(\w+)$/, cat => {
    let l = Object.values(items).filter(x => cat === 'all' || itemType(x) === cat);
    const subs = {};
    l.forEach(x => { const s = subKey(x, cat); if (s) subs[s] = (subs[s] || 0) + 1; });
    if (listState.cat !== cat) listState = { rarity: '', sort: cat === 'material' ? 'rarity' : 'stage', sub: '', cat };
    if (listState.rarity) l = l.filter(x => x.rarity === listState.rarity);
    if (listState.sub) l = l.filter(x => subKey(x, cat) === listState.sub);
    const key = SORTS[listState.sort];
    l.sort((a, b) => { const ka = key(a), kb = key(b); return ka < kb ? -1 : ka > kb ? 1 : N(a).localeCompare(N(b)); });
    const rars = [...new Set(Object.values(items).filter(x => cat === 'all' || itemType(x) === cat).map(x => x.rarity))].filter(Boolean).sort((a, b) => rarIdx(a) - rarIdx(b));
    const title = cat === 'all' ? T('Alle Items', 'All items') : T(...TYPE[cat]);
    return `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a> › Items</div><h1>${title} <small class="mut">(${l.length})</small></h1>
      <div class="toolbar">
        <span class="chip ${!listState.rarity ? 'on' : ''}" data-f="rarity" data-v="">${T('Alle', 'All')}</span>
        ${rars.map(r => `<span class="chip ${listState.rarity === r ? 'on' : ''}" data-f="rarity" data-v="${r}" style="color:${rar[r].color}">${esc(N(rar[r]))}</span>`).join('')}
        <span style="flex:1"></span>
        <select data-f="sort"><option value="stage">${T('Nach Stufe', 'By stage')}</option><option value="rarity">${T('Nach Seltenheit', 'By rarity')}</option><option value="name">${T('Nach Name', 'By name')}</option></select>
      </div>
      ${Object.keys(subs).length > 1 ? `<div class="toolbar"><span class="chip ${!listState.sub ? 'on' : ''}" data-f="sub" data-v="">${T('Alle', 'All')}</span>${Object.keys(subs).sort().map(s => `<span class="chip ${listState.sub === s ? 'on' : ''}" data-f="sub" data-v="${esc(s)}">${esc(subLabel(s))} <span class="dim">${subs[s]}</span></span>`).join('')}</div>` : ''}
      <div class="grid">${l.map(card).join('') || `<div class="empty">${T('Keine Einträge.', 'No entries.')}</div>`}</div>`;
  });
  const SUBL = { melee: ['Nahkampf', 'Melee'], longbow: ['Langbogen', 'Longbow'], shortbow: ['Kurzbogen', 'Shortbow'], mage: ['Magier-Stab', 'Mage staff'], healer: ['Heiler-Stab', 'Healer staff'],
    tank: ['Tank', 'Tank'], shield: ['Schild', 'Shield'], garden: ['Garten', 'Garden'], deep: ['Tiefe', 'The Deep'], grove: ['Hain', 'The Grove'], fish: ['Angeln', 'Fishing'], combat: ['Kampf', 'Combat'],
    helmet: ['Helme', 'Helmets'], chest: ['Brustpanzer', 'Chestplates'], legs: ['Hosen', 'Leggings'], boots: ['Stiefel', 'Boots'] };
  function subKey(x, cat) {
    if (cat === 'weapon') return x.weapon_kind || '';
    if (cat === 'compacted') return x.pillar || '';
    if (cat === 'material') return x.skill || '';
    if (cat === 'armor') { const m = (x.id.match(/_(helmet|chest|legs|boots)$/) || [])[1]; return m || ''; }
    return '';
  }
  function subLabel(s) { return SUBL[s] ? T(...SUBL[s]) : s; }
  function card(x) {
    const r = rar[x.rarity] || {};
    const sub = [x.stage ? T('Stufe ', 'Tier ') + roman(x.stage) : '', N(r)].filter(Boolean).join(' · ');
    return `<a class="card" href="#/i/${encodeURIComponent(x.id)}" data-ref="${esc(x.id)}"><span class="${x.glint ? 'glint' : ''}">${img(x.icon)}</span><span class="t"><b style="color:${r.color || 'inherit'}">${esc(N(x))}</b><span>${esc(sub)}</span></span></a>`;
  }
  main.addEventListener('click', e => {
    const og = e.target.closest('tr[data-og]'); if (og && !e.target.closest('a')) { const on = og.classList.toggle('open'); og.closest('table').querySelectorAll('tr.' + og.dataset.og).forEach(t => t.classList.toggle('show', on)); return; }
    const m = e.target.closest('[data-more]'); if (m) { const t = m.closest('table'); t.classList.remove('lim'); m.closest('tr').remove(); return; }
    const c = e.target.closest('[data-f]'); if (!c || c.tagName === 'SELECT') return;
    listState[c.dataset.f] = c.dataset.v; render();
  });
  main.addEventListener('change', e => { const c = e.target.closest('select[data-f]'); if (c) { listState[c.dataset.f] = c.value; render(); } });

  // Item-Seite
  route(/^\/i\/(.+)$/, id => {
    if (id.startsWith('ultra:')) return ultraPage(id);
    const x = items[id];
    const v = vanilla[id] || MISC[id];
    if (!x && !v && !obtain[id] && !usedIn[id]) return `<div class="empty">${T('Item nicht gefunden: ', 'Item not found: ')}${esc(id)}</div>`;
    const r = x ? rar[x.rarity] || {} : {};
    const name = x ? N(x) : v ? N(v) : ref(id).name;
    const icon = x ? x.icon : v ? v.icon : null;
    const type = x ? itemType(x) : null;
    let h = `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a> › ${type ? `<a href="#/items/${type}">${T(...TYPE[type])}</a>` : 'Vanilla'}</div>`;
    h += `<div class="head"><div class="big${(x && x.glint) || (v && v.glint) ? ' glint' : ''}">${img(icon)}</div><div><h1 style="color:${r.color || 'inherit'}">${esc(name)}</h1><div class="badges">${x ? rarityBadge(x.rarity) : '<span class="badge g">VANILLA</span>'}
      ${x && x.stage ? `<span class="badge g">${T('STUFE', 'TIER')} ${roman(x.stage)}</span>` : ''}${type ? `<span class="badge g">${esc(T(...TYPE[type]).toUpperCase())}</span>` : ''}
      ${x && x.dungeon_floor ? `<span class="badge" style="color:#c084fc">DUNGEON</span>` : ''}${x && x.signature ? `<span class="badge" style="color:#55ffff">SIGNATUR</span>` : ''}</div></div></div>`;
    h += `<div class="cols"><div>${x ? tooltip(x) : ''}${infobox(x, id)}</div><div>`;
    // Herkunft: "Wo bekomme ich das?" (Rezepte, Drops, Shops, Belohnungen, Gebiete)
    h += whereSection(id, x);
    // Set
    if (x && x.set) h += setBlock(x.set, id);
    // Verdichtung
    if (x && x.kind === 'compacted') {
      const chain = [];
      let c = x; while (c && c.from) { chain.unshift(c.from); c = items[c.from]; }
      let root = x; while (root && items[root.from]) root = items[root.from];
      const base = root && root.fish_spot ? T('Fische – ', 'fish – ') + T(root.where, root.where_en || root.where) : ref(chain[0] || x.from).name;   // Gebiets-Fang: jede Art zaehlt
      h += `<h2>${T('Verdichtung', 'Compaction')}</h2><p class="mut">1× ${esc(N(x))} = ${num(x.raw_total, 0)}× ${esc(base)}</p>`;
    }
    const childs = Object.values(items).filter(c => c.from === id);
    if (childs.length) h += `<h2>${T('Verdichtet zu', 'Compacts into')}</h2><div class="grid">${childs.map(card).join('')}</div>`;
    // Verwendung
    const uses = usedIn[id] || [];
    if (uses.length) {
      h += `<h2>${T('Wird verwendet in', 'Used in')} <small class="mut">(${uses.length})</small></h2><div class="grid">${uses.map(u => {
        const rr = ref(u.result); const it = items[u.result] || {};
        const amt = (u.ingredients.find(i => i.ref === id) || {}).amount;
        return `<a class="card" href="${rr.href}" data-ref="${esc(u.result)}"><span class="${rr.glint ? 'glint' : ''}">${img(rr.icon)}</span><span class="t"><b style="color:${rr.color || 'inherit'}">${esc(rr.name)}</b><span>${amt}× · ${u.station === 'compact' ? T('Verdichten', 'Compacting') : esc(u.skill || '') + (u.level ? ' ' + u.level : '')}${it.stage ? ' · ' + T('Stufe ', 'Tier ') + roman(it.stage) : ''}</span></span></a>`;
      }).join('')}</div>`;
    }
    h += `</div></div>`;
    return h;
  });
  // ------------------------------------------------------------------ Wo bekomme ich das?
  const STATION = {
    forge: ['Werkbank (/werkstatt oder jeder Werktisch) · Rezept in der Schmiede (/schmiede)', 'Workbench (/werkstatt or any crafting table) · recipe listed in the forge (/schmiede)', 'Werkbank', 'Workbench'],
    workshop: ['Werkbank → Bauteile (/werkstatt oder jeder Werktisch)', 'Workbench → Parts (/werkstatt or any crafting table)', 'Werkbank → Bauteile', 'Workbench → Parts'],
    compact: ['Verdichten in der Werkbank (/werkstatt) oder im Verdichter', 'Compacting in the workbench (/werkstatt) or a compactor', 'Verdichten', 'Compacting']
  };
  const stationLong = r => T(...(STATION[r.station] || [r.station, r.station]).slice(0, 2));
  const stationShort = r => T(...(STATION[r.station] || [r.station, r.station, r.station, r.station]).slice(2, 4));
  const howCat = s => (s.type === 'shop' ? 'shop' : s.type === 'reward' ? 'reward' : 'drop');
  function whereSection(id, x, extra) {
    const ob = obtain[id] || [];
    const rec = recipeOf[id] || [];
    const g = { drop: [], shop: [], reward: [] };
    ob.forEach(o => g[howCat(o.s)].push(o));
    const uniq = l => l.filter((v, i) => v && l.indexOf(v) === i);
    const names = l => { const n = uniq(l.map(o => N(o.s))); return n.slice(0, 4).join(', ') + (n.length > 4 ? ' +' + (n.length - 4) : ''); };
    const sum = [];
    if (rec.length) sum.push(`<b>${T('Herstellen', 'Craft')}:</b> ${esc(uniq(rec.map(stationShort)).join(', '))}`);
    if (g.drop.length) sum.push(`<b>${T('Fund/Drop', 'Find/drop')}:</b> ${esc(names(g.drop))}`);
    if (g.shop.length) sum.push(`<b>Shop:</b> ${esc(names(g.shop))}`);
    if (g.reward.length) sum.push(`<b>${T('Belohnung', 'Reward')}:</b> ${esc(names(g.reward))}`);
    if (x && x.dungeon_floor) sum.push(`<b>Dungeon:</b> ${T('ab Etage ', 'from floor ')}${x.dungeon_floor}`);
    let h = `<h2 id="wo" style="margin-top:0">${T('Wo bekomme ich das?', 'Where to get it')}</h2>${extra || ''}`;
    if (sum.length) h += `<div class="box howsum">${sum.join('<span class="dim"> · </span>')}</div>`;
    if (x && x.where) h += `<p class="mut">${esc(N(x, 'where'))}${x.chance && x.chance !== x.where ? ` · <span class="dim">${esc(N(x, 'chance'))}</span>` : ''}</p>`;
    if (rec.length) h += `<h3>${T('Herstellen', 'Crafting')}</h3>` + rec.map(recipeBox).join('');
    if (g.drop.length) h += `<h3>${T('Funde & Drops', 'Finds & drops')} <small class="dim">(${g.drop.length})</small></h3>` + obtainTable(g.drop);
    if (g.shop.length) h += `<h3>${T('Shops & Tausch', 'Shops & trading')}</h3>` + obtainTable(g.shop);
    if (g.reward.length) h += `<h3>${T('Belohnungen', 'Rewards')}</h3>` + obtainTable(g.reward);
    if (x && x.dungeon_floor) h += `<p class="mut">${T('Nur als Dungeon-Beute ab Etage ', 'Dungeon loot only, from floor ')}${x.dungeon_floor} (${T('Abschluss-Truhe', 'completion chest')}).</p>`;
    if (!ob.length && !rec.length && !(x && (x.where || x.dungeon_floor)) && !extra) h += `<div class="empty">${T('Keine eigene Herkunft – normales Minecraft (abbauen, craften, Mobs, Handel).', 'No special source – regular Minecraft (mining, crafting, mobs, trading).')}</div>`;
    return h;
  }
  function ultraPage(id) {
    const u = ultraById(id.slice(6));
    if (!u) return `<div class="empty">${T('Ultra nicht gefunden: ', 'Ultra not found: ')}${esc(id)}</div>`;
    const book = (vanilla['vanilla:ENCHANTED_BOOK'] || {}).icon;
    let h = `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a> › <a href="#/s/enchants">${T('Verzauberungen', 'Enchanting')}</a></div>`;
    h += `<div class="head"><div class="big glint">${img(book)}</div><div><h1 style="color:#ff55ff">${esc(N(u))}</h1><div class="badges"><span class="badge" style="color:#ff55ff">ULTRA</span><span class="badge g">${esc(N(u, 'for').toUpperCase())}</span><span class="badge g">MAX ${roman(u.max)}</span></div></div></div>`;
    h += `<div class="cols"><div><div class="wrap" style="margin-top:4px"><table class="tbl"><tr><th>${T('Stufe', 'Level')}</th><th>${T('Wirkung', 'Effect')}</th></tr>${(u.levels || []).map(l => `<tr><td>${roman(l.level)}</td><td>${esc(N(l, 'effect'))}</td></tr>`).join('')}</table></div>
      <p class="note"><a href="#/s/enchants">${T('Alle Ultras und Kosten', 'All ultras and costs')} ›</a></p></div><div>`;
    const n = ultraList().length;
    h += whereSection(id, null, `<p class="mut" style="margin-top:0">${T('Ultra-Bücher sind zufällig: jede Quelle eines Ultra-Buchs gibt eine von ' + n + ' Ultras – diese hier mit 1 zu ' + n + '. Auftragen: /menu → Ausrüstung → Verzaubern.', 'Ultra books are random: every ultra book source gives one of ' + n + ' ultras – this one with 1 in ' + n + '. Apply: /menu → Gear → Enchanting.')}</p>`);
    return h + '</div></div>';
  }
  function infobox(x, id) {
    if (!x) { const v = vanilla[id]; return v ? `<table class="info" style="margin-top:16px"><tr><td>ID</td><td><code>${esc(v.mat)}</code></td></tr></table>` : ''; }
    const rows = [];
    const r = rar[x.rarity]; if (r) rows.push([T('Seltenheit', 'Rarity'), `<span style="color:${r.color}">${esc(N(r))}</span>`]);
    if (x.stage) rows.push([T('Stufe', 'Tier'), roman(x.stage)]);
    if (x.skill) rows.push(['Skill', esc(x.skill)]);
    if (x.weapon_kind) rows.push([T('Art', 'Kind'), esc(subLabel(x.weapon_kind))]);
    if (x.role) rows.push([T('Klasse', 'Class'), esc(x.role)]);
    if (x.mana) rows.push(['Mana', num(x.mana)]);
    if (x.cooldown_s) rows.push([T('Abklingzeit', 'Cooldown'), num(x.cooldown_s) + ' s']);
    if (x.pillar) rows.push([T('Bereich', 'Area'), esc(subLabel(x.pillar))]);
    if (x.dungeon_floor) rows.push([T('Dungeon ab Etage', 'Dungeon from floor'), x.dungeon_floor]);
    if (x.mat) rows.push([T('Basis-Item', 'Base item'), `<code>${esc(x.mat)}</code>`]);
    rows.push(['ID', `<code>${esc(x.id.split(':')[1])}</code>`]);
    let h = `<table class="info" style="margin-top:18px">${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`;
    return h;
  }
  // Bild einer Quelle: gleichnamiges Wesen/Boss/Fisch aus den System-Daten, sonst ein Symbol je Art
  let SRCIMG = null;
  function srcIcon(s) {
    if (!SRCIMG) {
      SRCIMG = {};
      const walk = o => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (o.name) { const egg = typeof o.entity === 'string' ? (vanilla['vanilla:' + o.entity + '_SPAWN_EGG'] || {}).icon : null; const ic = typeof o.icon === 'string' ? (/\.png$/.test(o.icon) ? o.icon : (vanilla['vanilla:' + o.icon] || {}).icon) : null;
          const c = SRCIMG[o.name] || {}; SRCIMG[o.name] = { img: c.img || o.img, egg: c.egg || egg, icon: c.icon || ic }; } Object.values(o).forEach(v => typeof v === 'object' && walk(v)); } };
      ['mobs', 'hunt', 'fishing', 'grove', 'realms', 'garden', 'mining', 'dungeons', 'pets'].forEach(k => walk(W[k]));
    }
    const base = (s.name || '').replace(/\s+(?:[IVX]+|\d+)$/, '');
    const c = SRCIMG[s.name] || SRCIMG[base], im = c && ((c.img && !/\/v_/.test(c.img) ? c.img : null) || c.egg || c.img || ((s.type === 'boss' || s.type === 'mob') ? null : c.icon));
    if (im) return im;
    const v = { chest: 'CHEST', fishing: 'FISHING_ROD', crop: 'WHEAT', tree: 'OAK_SAPLING', ore: 'IRON_ORE', shop: 'EMERALD', visitor: 'BELL', pest: 'SPIDER_EYE',
      mob: 'ROTTEN_FLESH', boss: 'WITHER_SKELETON_SKULL', animal: 'WHEAT', world: 'COMPASS', other: 'BOOK', reward: s.plugin === 'dungeons' ? 'NETHER_STAR' : 'CHEST' }[s.type] || 'CHEST';
    return (vanilla['vanilla:' + v] || {}).icon;
  }
  // "Beute-Truhe Meister-Etage 10" -> Familie "Beute-Truhe", Teil {m:true, n:10}
  function srcFamily(s) {
    const nm = N(s), m = nm.match(/^(.*?)\s+(Meister-|Master )?(?:Etage\s+|Floor\s+|Stufe\s+|Tier\s+)?(\d+|[IVX]+)$/);
    if (!m) return null;
    const v = /^\d+$/.test(m[3]) ? +m[3] : ({ I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10 }[m[3]] || 0);
    return { base: m[1], master: !!m[2], n: v, roman: !/^\d+$/.test(m[3]), floor: /Etage|Floor/.test(nm) };
  }
  function range(a, roman) { a = [...new Set(a)].sort((x, y) => x - y); const f = n => roman ? roman_(n) : n; return a.length > 1 ? f(a[0]) + '–' + f(a[a.length - 1]) : f(a[0]); }
  function roman_(n) { return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] || n; }
  function pctRange(l) {
    const p = l.map(x => x.d.pct).filter(x => x != null); if (!p.length) return '<span class="dim">–</span>';
    const lo = Math.min(...p), hi = Math.max(...p); const f = v => num(v, v < 1 ? 3 : 2);
    return `<span class="pct">${lo === hi ? f(lo) : f(lo) + ' – ' + f(hi)} %</span>`;
  }
  function srcCell(s, d, sub) {
    if (sub) return `<td><div class="srcrow">${img(srcIcon(s), 'sico')}<div><a href="#/src/${s._i}"><b>${esc(s.where ? N(s, 'where') : N(s))}</b></a>${d.note ? `<div class="note">${esc(N(d, 'note'))}</div>` : ''}</div></div></td>`;
    return `<td><div class="srcrow">${img(srcIcon(s), 'sico')}<div><a href="#/src/${s._i}"><b>${esc(N(s))}</b></a>${sub ? '' : `<div class="stype">${esc(T(...(STYPE[s.type] || [s.type, s.type])))} · ${esc(T(...(PLUG[s.plugin] || [s.plugin, s.plugin])))}</div>`}${s.where && s.where !== s.name ? `<div class="note">${esc(N(s, 'where'))}</div>` : ''}${d.note ? `<div class="note">${esc(N(d, 'note'))}</div>` : ''}</div></div></td>`;
  }
  let OBG = 0;
  function obtainTable(ob) {
    // doppelte Quellen (gleicher Name, gleiche Art, gleiche Chance) nur einmal
    const hasPct = new Set(ob.filter(o => o.d.pct != null).map(o => N(o.s) + '|' + o.s.type));
    ob = ob.filter(o => o.d.pct != null || !hasPct.has(N(o.s) + '|' + o.s.type));   // gleiche Quelle einmal mit, einmal ohne Chance -> nur die mit Chance
    const seen = new Set(); ob = ob.filter(({ s, d }) => { const k = N(s) + '|' + s.type + '|' + d.pct + '|' + d.min + '|' + d.max; if (seen.has(k)) return false; seen.add(k); return true; });
    // Gruppen: gleiche Quelle in mehreren Stufen (Dungeon-Etagen, Jagd-Stufen …) -> eine Zeile mit Spanne, aufklappbar
    const fam = {}, rows = [];
    ob.forEach(o => { const f = srcFamily(o.s); const k = f ? o.s.plugin + '|' + o.s.type + '|' + f.base : null; if (k) (fam[k] = fam[k] || { f, l: [] }).l.push({ ...o, f: srcFamily(o.s) }); else rows.push({ one: o }); });
    Object.values(fam).forEach(g => { if (g.l.length >= 3) rows.push({ g }); else g.l.forEach(o => rows.push({ one: o })); });
    const top = r => r.one ? (r.one.d.pct == null ? -1 : r.one.d.pct) : Math.max(...r.g.l.map(o => o.d.pct == null ? -1 : o.d.pct));
    rows.sort((a, b) => top(b) - top(a));
    const LIM = 8, more = rows.length - LIM;
    const body = rows.map((r, i) => {
      const cls = i >= LIM ? ' class="more"' : '';
      if (r.one) return `<tr${cls}>${srcCell(r.one.s, r.one.d)}<td>${amount(r.one.d)}</td><td>${chance(r.one.d)}</td></tr>`;
      const l = r.g.l.slice().sort((a, b) => (a.f.master - b.f.master) || (a.f.n - b.f.n)), s0 = l[0].s, id = 'og' + (++OBG);
      const norm = l.filter(o => !o.f.master).map(o => o.f.n), mast = l.filter(o => o.f.master).map(o => o.f.n), rom = l[0].f.roman;
      const lvl = r.g.f.floor
        ? [norm.length ? T('Etage ', 'Floor ') + range(norm) : '', mast.length ? T('Meister ', 'Master ') + range(mast) : ''].filter(Boolean).join(' · ')
        : T('Stufe ', 'Tier ') + range(l.map(o => o.f.n), rom);
      const label = s0.plugin === 'dungeons' && s0.type === 'chest' ? T('Dungeon-Truhen', 'Dungeon chests') : r.g.f.base;
      const pcts = l.map(o => o.d.pct).filter(x => x != null); const rising = pcts.length > 1 && pcts[pcts.length - 1] > pcts[0];
      const amts = [...new Set(l.map(o => amount(o.d)))];
      const info = mast.length ? `<tr class="sub ${id}"><td colspan="3" class="note">ⓘ ${T('Meister-Etagen werden nach Etage 7 frei: M1–M7 haben eigene Themen, ab M8 geht es endlos weiter – jede Stufe schwerer, dafür bessere Beute.', 'Master floors unlock after floor 7: M1–M7 have their own themes, from M8 it goes on endlessly – every level harder, with better loot.')}</td></tr>` : '';
      return `<tr data-og="${id}" class="grp${i >= LIM ? ' more' : ''}"><td><div class="srcrow">${img(srcIcon(s0), 'sico')}<div><b>${esc(label)}</b> <span class="chip sm">${esc(lvl)}</span>
        <div class="stype">${esc(T(...(STYPE[s0.type] || [s0.type, s0.type])))} · ${esc(T(...(PLUG[s0.plugin] || [s0.plugin, s0.plugin])))} · ${l.length} ${T('Quellen', 'sources')}</div>
        <div class="note">${rising ? T('Je höher die Stufe, desto höher die Chance.', 'The higher the level, the better the chance.') + ' ' : ''}<span class="og-t">${T('Details ▾', 'Details ▾')}</span></div></div></div></td>
        <td>${amts.length === 1 ? amts[0] : ''}</td><td>${pctRange(l)}</td></tr>${info}${l.map(o => `<tr class="sub ${id}">${srcCell(o.s, o.d, true)}<td>${amount(o.d)}</td><td>${chance(o.d)}</td></tr>`).join('')}`;
    }).join('');
    return `<div class="wrap"><table class="tbl lim"><tr><th>${T('Quelle', 'Source')}</th><th>${T('Menge', 'Amount')}</th><th>${T('Chance', 'Chance')}</th></tr>${body}${more > 0 ? `<tr class="showmore"><td colspan="3"><span class="chip" data-more="1">${T('Alle ' + rows.length + ' Quellen anzeigen', 'Show all ' + rows.length + ' sources')}</span></td></tr>` : ''}</table></div>`;
  }
  function recipeBox(r) {
    const st = stationLong(r);
    return `<div class="recipe"><div class="ings">${r.ingredients.map(i => link(i.ref, i.amount)).join('')}</div><span class="arrow">➜</span>${link(r.result, 1)}
      <div class="req">${esc(st)}${r.skill ? ' · ' + T('braucht ', 'needs ') + `<b>${esc(r.skill)} ${r.level}</b>` : ''}${r.keeps_enchants ? ' · ' + T('Verzauberungen bleiben erhalten', 'enchantments are kept') : ''}${r.note ? ' · ' + esc(T(r.note, r.note_en || r.note)) : ''}</div></div>`;
  }
  function setBlock(setId, self) {
    const pieces = Object.values(items).filter(x => x.set === setId);
    const s = (W.sets || {})[setId] || {};
    let h = `<h2>${T('Set', 'Set')}${s.name ? ': ' + esc(N(s)) : ''}</h2><div class="grid">${pieces.map(card).join('')}</div>`;
    if (s.bonus) h += `<div class="box" style="margin-top:10px"><b>${esc(N(s, 'bonus_header'))}</b><ul>${(T(s.bonus, s.bonus_en) || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul></div>`;
    return h;
  }

  // Sets
  route(/^\/sets$/, () => {
    const by = {};
    Object.values(items).filter(x => x.set).forEach(x => (by[x.set] = by[x.set] || []).push(x));
    const l = Object.entries(by).sort((a, b) => (a[1][0].stage || 0) - (b[1][0].stage || 0));
    return `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a> › Items</div><h1>${T('Rüstungs-Sets', 'Armor sets')} <small class="mut">(${l.length})</small></h1>
      <div class="wrap"><table class="tbl"><tr><th>Set</th><th>${T('Teile', 'Pieces')}</th><th>${T('Stufe', 'Tier')}</th><th>${T('Klasse', 'Class')}</th></tr>${l.map(([id, ps]) => {
        const chest = ps.find(p => /_chest$/.test(p.id)) || ps[0]; const s = (W.sets || {})[id] || {};
        return `<tr><td><a href="#/i/${encodeURIComponent(chest.id)}"><b style="color:${(rar[chest.rarity] || {}).color}">${esc(s.name ? N(s) : N(chest).replace(/(brustpanzer|chestplate|harnisch|robe|weste|jacke)/ig, '').trim())}</b></a></td>
          <td>${ps.map(p => `<a href="#/i/${encodeURIComponent(p.id)}" data-ref="${esc(p.id)}">${img(p.icon)}</a>`).join(' ')}</td><td>${chest.stage ? roman(chest.stage) : '–'}</td><td>${esc(chest.role || s.role || '')}</td></tr>`;
      }).join('')}</table></div>`;
  });

  // Einzelne Quelle
  route(/^\/src\/(\d+)$/, i => {
    const s = sources[+i]; if (!s) return '';
    return `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a> › ${W[s.plugin] ? `<a href="#/s/${s.plugin}">${T(...(PLUG[s.plugin] || [s.plugin, s.plugin]))}</a>` : esc(T(...(PLUG[s.plugin] || [s.plugin, s.plugin])))}</div>
      <h1>${esc(N(s))}</h1><div class="badges" style="margin-bottom:14px"><span class="badge g">${esc(T(...(STYPE[s.type] || [s.type, s.type])).toUpperCase())}</span></div>
      ${s.where ? `<p class="mut">${esc(N(s, 'where'))}</p>` : ''}${dropTable(s.drops)}${relatedPage(s)}`;
  });
  function relatedPage(s) {
    if (s.type === 'boss') { const b = bosses.find(b => b.id === s.id); if (b) return `<p><a href="#/boss/${b.id}">${T('Zur Boss-Seite', 'Boss page')} ›</a></p>`; }
    return '';
  }
  function dropTable(drops) {
    if (!drops || !drops.length) return `<div class="empty">${T('Keine Drops.', 'No drops.')}</div>`;
    const cnt = {}; drops.forEach(d => { const n = N(d, 'note'); if (n) cnt[n] = (cnt[n] || 0) + 1; });
    const shared = Object.keys(cnt).filter(n => cnt[n] >= 2);
    return `${shared.map(n => `<p class="note" style="margin:4px 0 8px">ⓘ ${esc(n)}</p>`).join('')}<div class="wrap"><table class="tbl"><tr><th>Item</th><th>${T('Menge', 'Amount')}</th><th>${T('Chance', 'Chance')}</th></tr>${drops.map(d => { const n = N(d, 'note'); return `<tr><td>${inlineRef(d.ref)}${n && !shared.includes(n) ? `<div class="note">${esc(n)}</div>` : ''}</td><td>${amount(d)}</td><td>${chance(d)}</td></tr>`; }).join('')}</table></div>`;
  }
  function sourcesOf(plugin, filter) {
    const l = sources.filter(s => s.plugin === plugin && (!filter || filter(s)));
    if (!l.length) return '';
    return l.map(s => `<details class="src"><summary><b>${esc(N(s))}</b> <span class="stype">${esc(T(...(STYPE[s.type] || [s.type, s.type])))} · ${(s.drops || []).length} Drops</span>
      <span class="sicons">${(s.drops || []).slice(0, 8).map(d => { const x = ref(d.ref); return x.icon ? img(x.icon) : ''; }).join('')}</span></summary>
      <div class="sbody">${s.where ? `<div class="note" style="margin-bottom:8px">${esc(N(s, 'where'))}</div>` : ''}${dropTable(s.drops)}<p class="note"><a href="#/src/${s._i}">${T('Eigene Seite', 'Own page')} ›</a></p></div></details>`).join('');
  }

  // Mobs
  route(/^\/mobs$/, () => {
    const cats = (W.mobs && W.mobs.bestiary_cats) || [];
    return `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a></div><h1>${T('Bestiarium', 'Bestiary')}</h1>
      <p class="mut">${T('Alle Gegner in Vanilla Plus mit Gebiet und Drops. Mob-Level und Elite-Mobs geben zusätzlich Plus-Funde.', 'Every enemy in Vanilla Plus with area and drops. Mob levels and elite mobs add Plus finds.')}</p>
      ${cats.map(c => { const l = mobs.filter(m => m.cat === c.id); return l.length ? `<h2>${esc(N(c))} <small class="mut">${esc(c.info || '')}</small></h2><div class="grid">${l.map(m =>
        `<a class="card" href="#/mob/${m.id}">${img(m.img)}<span class="t"><b>${esc(N(m))}</b><span>${esc(zoneNames(m.zones))}</span></span></a>`).join('')}</div>` : ''; }).join('')}
      <h2>${T('Plus-Funde von Mobs', 'Plus finds from mobs')}</h2>${sourcesOf('items', s => s.type === 'mob')}`;
  });
  function zoneNames(ids) { return (ids || []).map(z => { const o = zones.find(x => x.id === z); return o ? N(o) : z; }).join(', '); }
  route(/^\/mob\/(\w+)$/, id => {
    const m = mobs.find(m => m.id === id); if (!m) return '';
    if (m.id.startsWith('boss_')) { location.hash = '#/boss/' + m.id.slice(5); return ''; }
    const extra = sources.filter(s => s.type === 'mob' && (s.id === id || (id.includes(s.id) && s.id.length > 3)));
    return `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a> › <a href="#/mobs">${T('Bestiarium', 'Bestiary')}</a></div>
      <div class="head"><div class="big">${img(m.img)}</div><div><h1>${esc(N(m))}</h1><div class="badges">${(m.zones || []).map(z => { const o = zones.find(x => x.id === z); return o ? `<span class="badge" style="color:${o.color}">${esc(N(o))} · ${roman(o.min_stage)}–${roman(o.max_stage)}</span>` : ''; }).join('')}</div></div></div>
      <p class="mut">${esc(N(m, 'where'))}</p>
      <h2>Drops</h2><div class="wrap"><table class="tbl"><tr><th>Item</th><th>${T('Chance', 'Chance')}</th></tr>${(m.drops || []).map(d => `<tr><td>${esc(N(d, 'what'))}</td><td><span class="pct">${esc(N(d, 'chance'))}</span></td></tr>`).join('')}</table></div>
      ${extra.length ? `<h2>${T('Plus-Funde', 'Plus finds')}</h2>` + extra.map(s => dropTable(s.drops) + (s.where ? `<p class="note">${esc(N(s, 'where'))}</p>` : '')).join('') : ''}
      <h2>${T('Elite-Mobs', 'Elite mobs')}</h2>${sourcesOf('items', s => s.id === 'elite')}`;
  });
  route(/^\/zones$/, () => `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a></div><h1>${T('Kampf-Gebiete', 'Combat zones')}</h1>
    <p class="mut">${T('Die Plus-Oberwelt ist in Gebiete mit Mob-Stufen eingeteilt. Je weiter weg, desto stärker.', 'The Plus overworld is split into zones with mob tiers. The further out, the stronger.')}</p>
    <div class="wrap"><table class="tbl"><tr><th>${T('Gebiet', 'Zone')}</th><th>${T('Mob-Stufe', 'Mob tier')}</th><th>Mobs</th></tr>${zones.map(z => `<tr><td><b style="color:${z.color}">${esc(N(z))}</b></td><td>${roman(z.min_stage)}–${roman(z.max_stage)}</td>
      <td>${mobs.filter(m => (m.zones || []).includes(z.id)).map(m => `<a href="#/mob/${m.id}" title="${esc(N(m))}">${img(m.img)}</a>`).join(' ')}</td></tr>`).join('')}</table></div>
    ${W.hunt ? `<p><a href="#/s/hunt">${T('Jagd-Beute je Gebiet', 'Hunt loot per zone')} ›</a></p>` : ''}`);

  // Bosse
  route(/^\/bosses$/, () => `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a></div><h1>${T('Bosse', 'Bosses')}</h1>
    <p class="mut">${T('Pfad-Bosse beschwörst du mit einem Beschwörungs-Item. Stufe wählen mit /bosse – höhere Stufen sind stärker und geben mehr Beute.', 'Path bosses are summoned with a summoning item. Choose the tier with /bosse – higher tiers are stronger and give more loot.')}</p>
    <div class="grid">${bosses.map(b => `<a class="card" href="#/boss/${b.id}">${img(b.img)}<span class="t"><b>${esc(N(b))}</b><span>${b.dungeon_only ? 'Dungeon' : esc(b.skill || '')}</span></span></a>`).join('')}</div>
    ${dBosses.length ? `<h2>${T('Dungeon-Bosse', 'Dungeon bosses')}</h2><div class="grid">${dBosses.map(b => `<a class="card" href="#/dungeon/${b.id}">${img(dImg(b))}<span class="t"><b style="color:${b.color}">${esc(N(b))}</b><span>${esc(b.code)} · ${esc(N(b, 'realm'))}</span></span></a>`).join('')}</div>` : W.dungeons ? `<p><a href="#/s/dungeons">${T('Dungeon-Bosse', 'Dungeon bosses')} ›</a></p>` : ''}`);
  route(/^\/boss\/(\w+)$/, id => {
    const b = bosses.find(b => b.id === id); if (!b) return '';
    const own = sources.filter(s => s.type === 'boss' && s.id === id);
    const rules = (W.mobs && W.mobs.boss_rules) || {};
    let h = `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a> › <a href="#/bosses">${T('Bosse', 'Bosses')}</a></div>
      <div class="head"><div class="big">${img(b.img)}</div><div><h1>${esc(N(b))}</h1><div class="badges">${b.skill ? `<span class="badge g">${esc(b.skill).toUpperCase()}</span>` : ''}${b.dungeon_only ? '<span class="badge" style="color:#c084fc">DUNGEON</span>' : ''}</div></div></div>
      <p class="mut">${esc(N(b, 'where'))}</p>`;
    if (b.summon && items[b.summon]) h += `<h2>${T('Beschwören', 'Summon')}</h2>${link(b.summon, 1)}${(recipeOf[b.summon] || []).map(recipeBox).join('')}`;
    if (b.attacks) h += `<h2>${T('Angriffe', 'Attacks')}</h2><div class="kv">${b.attacks.map(a => `<span>• <b>${esc(a)}</b></span>`).join('')}</div>`;
    if (b.tiers) h += `<h2>${T('Stufen & Belohnung', 'Tiers & rewards')}</h2><div class="wrap"><table class="tbl"><tr><th>${T('Beschwörung', 'Summon')}</th><th>${T('Boss-Stufe', 'Boss tier')}</th><th>${T('Geld', 'Money')}</th><th>Skill-XP</th><th>${T('Extra Boss-Teile', 'Extra boss parts')}</th></tr>
      ${b.tiers.map(t => `<tr><td>${roman(t.tier)}</td><td>${roman(t.stage)}</td><td>${num(t.money)} $</td><td>${num(t.skill_xp)}</td><td>${t.extra_parts ? '+' + t.extra_parts : '–'}</td></tr>`).join('')}</table></div>
      <p class="note">${T(`Belohnung gibt es für alle mit mindestens ${rules.min_share_pct || 5} % Schaden; unter ${rules.big_share_pct || 20} % gibt es die Hälfte.`, `Everyone with at least ${rules.min_share_pct || 5} % damage gets rewards; below ${rules.big_share_pct || 20} % it is halved.`)}</p>`;
    if (own.length) h += `<h2>Drops</h2>` + own.map(s => dropTable(s.drops)).join('');
    return h;
  });

  // Guides (Artikel aus dem In-Game-Wiki)
  route(/^\/g\/(\w+)$/, cid => {
    const c = (guide.categories || []).find(c => c.id === cid); if (!c) return '';
    const l = (guide.articles || []).filter(a => a.cat === cid);
    return `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a> › Guides</div><h1>${esc(N(c, 'title'))}</h1><p class="mut">${esc(N(c, 'desc') || '')}</p>
      <div class="grid">${l.map(a => `<a class="card" href="#/a/${a.id}">${img(a.img)}<span class="t"><b>${esc(N(a, 'title'))}</b><span>${a.new ? '<span style="color:#55ff55">NEU</span>' : ''}</span></span></a>`).join('')}</div>`;
  });
  route(/^\/a\/(\w+)$/, id => {
    const a = arts[id]; if (!a) return '';
    const c = (guide.categories || []).find(c => c.id === a.cat) || {};
    const text = en() && a.text_en && a.text_en.length ? a.text_en : a.text;
    const rel = (a.related || []).map(r => arts[r]).filter(Boolean);
    return `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a> › <a href="#/g/${c.id}">${esc(N(c, 'title'))}</a></div>
      <div class="art"><div class="head"><div class="big">${img(a.img)}</div><div><h1>${esc(N(a, 'title'))}</h1></div></div>
      <div class="box">${(text || []).map(l => `<div class="ln">${segs(l) || '&nbsp;'}</div>`).join('')}</div>
      ${(a.buttons || []).length ? `<div class="btns">${a.buttons.map(b => `<span class="cmd" data-copy="/${esc(b.command)}" title="${T('Befehl kopieren', 'Copy command')}">/${esc(b.command)} <span class="dim">· ${esc(N(b, 'label'))}</span></span>`).join('')}</div>` : ''}
      ${rel.length ? `<h2>${T('Siehe auch', 'See also')}</h2><div class="grid">${rel.map(r => `<a class="card" href="#/a/${r.id}">${img(r.img)}<span class="t"><b>${esc(N(r, 'title'))}</b></span></a>`).join('')}</div>` : ''}</div>`;
  });

  route(/^\/pet\/(\w+)$/, id => (window.PGW_PET ? window.PGW_PET(id) : ''));
  route(/^\/dungeon\/(\w+)$/, id => (window.PGW_DUNGEON ? window.PGW_DUNGEON(id) : ''));

  // Systeme (Plugin-Daten). Eigene Darstellungen in SYS, sonst generische Tabellen.
  const SYS = {};
  route(/^\/s\/(\w+)$/, k => {
    const data = W[k];
    let h = `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a> › ${T('Welt', 'World')}</div><h1>${T(...(PLUG[k] || [k, k]))}</h1>`;
    const arts2 = (guide.articles || []).filter(a => (a.tags || []).some(t => t === k) || a.id === k || a.id.startsWith(k));
    if (arts2.length) h += `<div class="toolbar">${arts2.slice(0, 6).map(a => `<a class="chip" href="#/a/${a.id}">📖 ${esc(N(a, 'title'))}</a>`).join('')}</div>`;
    h += SYS[k] ? SYS[k](data) : generic(data);
    const src = sourcesOf(k);
    if (src) h += `<h2>${T('Drops & Belohnungen', 'Drops & rewards')}</h2>` + src;
    return h;
  });
  function generic(o, depth) {
    depth = depth || 0;
    if (o == null) return '';
    if (Array.isArray(o)) {
      if (!o.length) return '';
      if (typeof o[0] !== 'object') return `<div class="kv">${o.map(v => `<span>${esc(fmt(v))}</span>`).join('')}</div>`;
      const keys = [];
      o.forEach(r => Object.keys(r).forEach(k => { if (!keys.includes(k) && !/_en$/.test(k) && k !== 'img' && typeof r[k] !== 'object') keys.push(k); }));
      const nested = [];
      o.forEach(r => Object.keys(r).forEach(k => { if (r[k] && typeof r[k] === 'object' && !nested.includes(k)) nested.push(k); }));
      return `<div class="wrap"><table class="tbl"><tr>${o.some(r => r.img) ? '<th></th>' : ''}${keys.map(k => `<th>${esc(label(k))}</th>`).join('')}${nested.map(k => `<th>${esc(label(k))}</th>`).join('')}</tr>
        ${o.map(r => `<tr>${o.some(r => r.img) ? `<td>${r.img ? img(r.img) : ''}</td>` : ''}${keys.map(k => `<td>${cell(r, k)}</td>`).join('')}${nested.map(k => `<td>${small(r[k])}</td>`).join('')}</tr>`).join('')}</table></div>`;
    }
    if (typeof o === 'object') {
      let h = '';
      const flat = Object.keys(o).filter(k => typeof o[k] !== 'object' && !/_en$/.test(k) && k !== 'img');
      if (flat.length) h += `<div class="box kv" style="margin-bottom:10px">${flat.map(k => `<span>${esc(label(k))}: <b>${esc(fmt(T(o[k], o[k + '_en'])))}</b></span>`).join('')}</div>`;
      Object.keys(o).filter(k => o[k] && typeof o[k] === 'object').forEach(k => { h += `<h${depth ? 3 : 2}>${esc(label(k))}</h${depth ? 3 : 2}>` + generic(o[k], depth + 1); });
      return h;
    }
    return esc(fmt(o));
  }
  function cell(r, k) {
    const v = T(r[k], r[k + '_en']);
    if (typeof v === 'string' && /^(mat|gear|ench|vanilla|pet|ultra|book):/.test(v)) return inlineRef(v);
    return esc(fmt(v));
  }
  function small(v) {
    if (Array.isArray(v)) return v.map(x => typeof x === 'object' ? (x.ref ? inlineRef(x.ref) + (x.pct != null ? ' ' + chance(x) : '') : esc(Object.values(x).filter(y => typeof y !== 'object').map(fmt).join(' · '))) : (/^(mat|gear|ench|vanilla|pet):/.test(x) ? inlineRef(x) : esc(fmt(x)))).join('<br>');
    if (v && typeof v === 'object') return esc(Object.entries(v).filter(([k]) => !/_en$/.test(k)).map(([k, x]) => label(k) + ': ' + (typeof x === 'object' ? JSON.stringify(x) : fmt(x))).join(' · '));
    return esc(fmt(v));
  }
  function fmt(v) { return typeof v === 'number' ? num(v) : typeof v === 'boolean' ? (v ? '✔' : '✘') : v == null ? '' : String(v); }
  const LABELS = {
    id: 'ID', name: ['Name', 'Name'], stage: ['Stufe', 'Tier'], level: ['Level', 'Level'], min_stage: ['ab Stufe', 'from tier'], max_stage: ['bis Stufe', 'to tier'], where: ['Wo', 'Where'],
    drop: 'Drop', drops: 'Drops', chance: ['Chance', 'Chance'], pct: ['Chance %', 'Chance %'], xp: 'XP', hp: ['Leben', 'HP'], power: ['Abbau-Kraft', 'Mining power'], tool: ['Werkzeug', 'Tool'],
    min: 'Min', max: 'Max', layer: ['Schicht', 'Layer'], price: ['Preis', 'Price'], skill: 'Skill', unlock: ['Freischaltung', 'Unlock'], weight: ['Gewicht', 'Weight'], rarity: ['Seltenheit', 'Rarity'],
    floor: ['Etage', 'Floor'], boss: 'Boss', theme: ['Thema', 'Theme'], kind: ['Art', 'Kind'], block: 'Block', log: ['Stamm', 'Log'], entity: ['Wesen', 'Entity'], value: ['Wert', 'Value']
  };
  function label(k) { const l = LABELS[k]; return l ? (Array.isArray(l) ? T(l[0], l[1]) : l) : k.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase()); }

  // ------------------------------------------------------------------ Suche
  const norm = s => String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').trim();
  let INDEX = null;
  function buildIndex() {
    const l = [];
    const add = (o) => { o.n = norm(o.title + ' ' + (o.title2 || '')); o.w = (o.n + ' ' + norm((o.tags || []).join(' '))).split(/\s+/).filter(Boolean); o.w2 = norm(o.find || '').split(/\s+/).filter(w => w.length > 2); l.push(o); };
    Object.values(items).forEach(x => add({ k: T(...TYPE[itemType(x)] || ['Item', 'Item']), title: N(x), title2: en() ? x.name : x.name_en, href: '#/i/' + encodeURIComponent(x.id), icon: x.icon, color: (rar[x.rarity] || {}).color, ref: x.id, tags: [x.id.split(':')[1], x.skill, x.set].filter(Boolean), find: x.find, boost: 3 }));
    petList().filter(p => (W.pets.pets || []).includes(p)).forEach(p => add({ k: T('Haustier', 'Pet'), title: N(p), title2: en() ? p.name : p.name_en, href: '#/pet/' + p.id, icon: p.img, tags: [p.id, 'pet', 'haustier'], find: p.find, boost: 2 }));
    ultraList().forEach(u => add({ k: 'Ultra', title: N(u), title2: en() ? u.name : u.name_en, href: '#/i/ultra:' + u.id, icon: (vanilla['vanilla:ENCHANTED_BOOK'] || {}).icon, color: '#ff55ff', tags: [u.id, 'ultra'], find: u.find, boost: 2 }));
    Object.values(vanilla).filter(v => !v.x).forEach(v => add({ k: 'Vanilla', title: N(v), title2: en() ? v.name : v.name_en, href: '#/i/' + encodeURIComponent(v.id), icon: v.icon, ref: v.id, tags: [v.mat], boost: 0 }));
    mobs.forEach(m => add({ k: 'Mob', title: N(m), title2: en() ? m.name : m.name_en, href: '#/mob/' + m.id, icon: m.img, tags: [m.id], boost: 2 }));
    dBosses.forEach(b => add({ k: T('Dungeon-Boss', 'Dungeon boss'), title: N(b), title2: (en() ? b.name : b.name_en) + ' ' + b.code + ' ' + N(b, 'realm'), href: '#/dungeon/' + b.id, icon: dImg(b), color: b.color, tags: ['boss', 'dungeon', b.id, b.model, N(b, 'title')], boost: 4 }));
    if (dBosses.length) add({ k: 'Dungeons', title: T('Dungeon-Grundlagen', 'Dungeon basics'), title2: T('Dungeon basics', 'Dungeon-Grundlagen'), href: '#/dungeon/basics', icon: (vanilla['vanilla:TRIPWIRE_HOOK'] || {}).icon, tags: ['dungeon', 'party', 'gruppe', 'karte', 'map', 'wertung', 'score', 'bedrock', 'tod', 'death'], boost: 3 });
    bosses.forEach(b => add({ k: 'Boss', title: N(b), title2: en() ? b.name : b.name_en, href: '#/boss/' + b.id, icon: b.img, tags: ['boss', b.id], boost: 3 }));
    (guide.articles || []).forEach(a => add({ k: 'Guide', title: N(a, 'title'), title2: en() ? a.title : a.title_en, href: '#/a/' + a.id, icon: a.img, tags: a.tags || [], boost: 1 }));
    sources.forEach(s => { if (s.name) add({ k: T(...(STYPE[s.type] || [s.type, s.type])), title: N(s), title2: '', href: '#/src/' + s._i, tags: [s.id, s.plugin], boost: 0 }); });
    Object.keys(PLUG).filter(k => W[k]).forEach(k => add({ k: T('Gebiet', 'Area'), title: T(...PLUG[k]), title2: PLUG[k][en() ? 0 : 1], href: '#/s/' + k, tags: [k], boost: 4 }));
    zones.forEach(z => add({ k: T('Kampf-Gebiet', 'Combat zone'), title: N(z), title2: en() ? z.name : z.name_en, href: '#/zones', tags: [z.id], boost: 1 }));
    INDEX = l;
  }
  const SYN = {};
  Object.entries(guide.synonyms || {}).forEach(([k, v]) => { SYN[norm(k)] = (v || []).map(norm); });
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[a.length][b.length];
  }
  function search(q) {
    if (!INDEX) buildIndex();
    const nq = norm(q); if (!nq) return [];
    const terms = nq.split(/\s+/);
    const res = [];
    for (const o of INDEX) {
      let score = 0, ok = true;
      for (const t of terms) {
        const alts = [t].concat(SYN[t] || []);
        let best = 0;
        for (const a of alts) {
          if (o.n === a) best = Math.max(best, 100);
          else if (o.n.startsWith(a)) best = Math.max(best, 60);
          for (const w of o.w) {
            if (w === a) best = Math.max(best, 50);
            else if (w.startsWith(a)) best = Math.max(best, 35 + Math.min(10, a.length));
            else if (a.length >= 3 && w.includes(a)) best = Math.max(best, 22);
            else if (a.length >= 4 && lev(a, w.slice(0, a.length + 1)) <= (a.length > 6 ? 2 : 1)) best = Math.max(best, 14);
          }
          if (!best && a.length >= 3) for (const w of o.w2 || []) { if (w === a) best = Math.max(best, 12); else if (w.startsWith(a)) best = Math.max(best, 9); }   // Fundort/Quelle (schwächer als der Name)
        }
        if (!best) { ok = false; break; }
        score += best;
      }
      if (ok) res.push([score + (o.boost || 0) - o.n.length * 0.05, o]);
    }
    res.sort((a, b) => b[0] - a[0]);
    const seen = new Set();
    return res.map(r => r[1]).filter(o => { const k = o.href; if (seen.has(k)) return false; seen.add(k); return true; });
  }
  function hl(text, q) {
    const t = esc(text); const terms = norm(q).split(/\s+/).filter(x => x.length > 1);
    if (!terms.length) return t;
    let out = t;
    terms.forEach(term => { const re = new RegExp('(' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i'); out = out.replace(re, '<mark>$1</mark>'); });
    return out;
  }
  const qEl = $('#q'), sgEl = $('#suggest');
  let sgSel = 0, sgList = [];
  function showSuggest() {
    const q = qEl.value.trim();
    if (!q) { sgEl.hidden = true; return; }
    sgList = search(q).slice(0, 9); sgSel = 0;
    if (!sgList.length) { sgEl.innerHTML = `<div class="sg"><span class="t mut">${T('Nichts gefunden', 'Nothing found')}</span></div>`; sgEl.hidden = false; return; }
    sgEl.innerHTML = sgList.map((o, i) => `<a class="sg ${i === sgSel ? 'on' : ''}" href="${o.href}" data-i="${i}">${o.icon ? img(o.icon) : '<span class="noimg">•</span>'}<span class="t"><b style="${o.color ? 'color:' + o.color : ''}">${hl(o.title, q)}</b></span><span class="k">${esc(o.k)}</span></a>`).join('')
      + `<div class="sg-more" data-all="1">${T('Alle Treffer für', 'All results for')} „${esc(q)}“ ›</div>`;
    sgEl.hidden = false;
  }
  qEl.addEventListener('input', showSuggest);
  qEl.addEventListener('focus', showSuggest);
  qEl.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sgSel = (sgSel + (e.key === 'ArrowDown' ? 1 : -1) + sgList.length) % Math.max(1, sgList.length); sgEl.querySelectorAll('.sg').forEach((a, i) => a.classList.toggle('on', i === sgSel)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (sgList[sgSel] && !e.shiftKey) location.hash = sgList[sgSel].href; else location.hash = '#/search/' + encodeURIComponent(qEl.value.trim()); sgEl.hidden = true; qEl.blur(); }
    else if (e.key === 'Escape') { sgEl.hidden = true; qEl.blur(); }
  });
  sgEl.addEventListener('mousedown', e => {
    const a = e.target.closest('[data-all]'); if (a) { e.preventDefault(); location.hash = '#/search/' + encodeURIComponent(qEl.value.trim()); sgEl.hidden = true; qEl.blur(); }
  });
  sgEl.addEventListener('click', () => { sgEl.hidden = true; qEl.blur(); });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) sgEl.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== qEl && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); qEl.focus(); qEl.select(); } });
  route(/^\/search\/(.*)$/, q => {
    const r = search(q);
    return `<h1>${T('Suche', 'Search')}: „${esc(q)}“ <small class="mut">(${r.length})</small></h1>${r.length ? `<div class="grid">${r.slice(0, 200).map(o => `<a class="card" href="${o.href}" ${o.ref ? `data-ref="${esc(o.ref)}"` : ''}>${o.icon ? img(o.icon) : '<span class="noimg">•</span>'}<span class="t"><b style="${o.color ? 'color:' + o.color : ''}">${hl(o.title, q)}</b><span>${esc(o.k)}</span></span></a>`).join('')}</div>`
      : `<div class="empty">${T('Nichts gefunden. Versuch ein anderes Wort – z. B. den englischen Namen.', 'Nothing found. Try another word – e.g. the German name.')}</div>`}`;
  });

  // ------------------------------------------------------------------ Tooltip beim Drueberfahren
  const tip = $('#tip');
  document.addEventListener('mouseover', e => {
    const a = e.target.closest('[data-ref]');
    if (!a || !items[a.dataset.ref] || matchMedia('(hover: none)').matches) { tip.hidden = true; return; }
    tip.innerHTML = tooltip(items[a.dataset.ref]); tip.hidden = false;
  });
  document.addEventListener('mousemove', e => {
    if (tip.hidden) return;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = e.clientX + 18, y = e.clientY + 14;
    if (x + w > innerWidth - 8) x = e.clientX - w - 18;
    if (y + h > innerHeight - 8) y = Math.max(8, innerHeight - h - 8);
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  });
  document.addEventListener('mouseout', e => { if (e.target.closest('[data-ref]') && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('[data-ref]'))) tip.hidden = true; });

  // ------------------------------------------------------------------ Start
  $('#lang').textContent = L.toUpperCase();
  $('#lang').onclick = () => { L = en() ? 'de' : 'en'; localStorage.setItem('pgwiki-lang', L); document.documentElement.lang = L; $('#lang').textContent = L.toUpperCase(); qEl.placeholder = (innerWidth < 760 ? T('Suchen …', 'Search …') : T('Suche nach Items, Mobs, Bossen, Gebieten …', 'Search items, mobs, bosses, areas …')); INDEX = null; nav(); render(); };
  $('#menuBtn').onclick = () => $('#side').classList.toggle('open');
  document.documentElement.lang = L;
  qEl.placeholder = (innerWidth < 760 ? T('Suchen …', 'Search …') : T('Suche nach Items, Mobs, Bossen, Gebieten …', 'Search items, mobs, bosses, areas …'));
  window.addEventListener('hashchange', () => { tip.hidden = true; render(); });
  window.PGW = { SYS, W, T, N, esc, img, inlineRef, link, dropTable, chance, amount, roman, num, generic, sources, items, label, recipeBox, card, render, whereSection, obtain, dImg, vanilla };
  document.addEventListener('DOMContentLoaded', () => { nav(); render(); });
})();
