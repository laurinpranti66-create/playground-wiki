/* Eigene Seiten fuer die Spiel-Systeme (Tiefe, Hain, Garten, Angeln, Jagd, Dungeons, Haustiere, Verzauberungen). Nutzt die Helfer aus app.js (window.PGW). */
(function () {
  'use strict';
  const P = window.PGW; if (!P) return;
  const { SYS, W, T, N, esc, img, inlineRef, roman, num, chance } = P;
  const V = r => (W.vanilla || {})[r] || {};
  const vimg = (mat, cls) => img(V('vanilla:' + mat).icon, cls);
  const tx = (o, f) => esc(N(o, f));
  const tbl = (heads, rows) => `<div class="wrap"><table class="tbl"><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c == null ? '' : c}</td>`).join('')}</tr>`).join('')}</table></div>`;
  const box = html => `<div class="box" style="margin:10px 0">${html}</div>`;
  const kv = pairs => `<div class="kv">${pairs.filter(p => p[1] != null && p[1] !== '').map(p => `<span>${p[0]}: <b>${p[1]}</b></span>`).join('')}</div>`;
  const note = (o, f) => (o && o[f] ? `<p class="note">${tx(o, f)}</p>` : '');
  const pct = p => (p == null ? '–' : `<span class="pct">${num(p, p < 1 ? 3 : 2)} %</span>`);
  const range = (a, b) => (a == null ? '' : a === b || b == null ? num(a) : num(a) + '–' + num(b));
  const stageR = (a, b) => (a == null ? '' : b == null || a === b ? roman(a) : roman(a) + '–' + roman(b));
  const ent = e => (e ? vimg(e + '_SPAWN_EGG') : '');
  const cmdChip = c => (c ? `<span class="cmd" data-copy="${esc(c)}">${esc(c)}</span>` : '');
  const unlockTxt = u => (u ? (typeof u === 'string' ? esc(u) : tx(u, 'text')) : '');
  const refOrText = r => (typeof r === 'string' && /^(mat|gear|ench|vanilla|pet|ultra|book|other):/.test(r) ? inlineRef(r) : esc(r || ''));
  const intro = d => (d && d.info ? `<p class="mut">${tx(d, 'info')} ${cmdChip(d.command)}</p>` : '');

  // ------------------------------------------------------------------ Tiefe
  SYS.mining = d => {
    let h = intro(d);
    h += `<h2>${T('Schichten', 'Layers')}</h2>` + tbl([T('Schicht', 'Layer'), T('Stufe', 'Tier'), 'Y', 'Mob-Level', T('Abbau-Kraft', 'Mining power'), T('Freischaltung', 'Unlock'), T('Wächter', 'Guardian')],
      (d.layers || []).map((l, i) => {
        const g = (d.guardians || []).find(g => g.id === l.guardian);
        return [`<b>S${i + 1} · ${tx(l)}</b><div class="note">${tx(l, 'info')}</div>`, esc(l.stage_roman || roman(l.stage)), range(l.y_min, l.y_max), range(l.mob_level_min, l.mob_level_max),
          l.mining_power_needed, unlockTxt(l.unlock), g ? ent(g.entity) + ' ' + tx(g) : ''];
      }));
    (d.layers || []).forEach((l, i) => {
      const ores = (d.ores || []).filter(o => o.layer === l.id);
      h += `<h3>S${i + 1} · ${tx(l)}</h3>`;
      if (ores.length) h += tbl([T('Tiefen-Erz', 'Deep ore'), 'Drop', T('Abbau-Kraft', 'Power'), T('Leben', 'HP'), 'XP', T('Werkzeug', 'Tool')],
        ores.map(o => [`<b style="color:${o.color || 'inherit'}">${tx(o)}</b>`, inlineRef(o.drop) + ' ' + range(o.min, o.max) + '×', o.mining_power, num(o.hp), o.xp, tx(o, 'tool')]));
      if ((l.ore_distribution || []).length) h += `<div class="kv" style="margin:8px 0">${l.ore_distribution.map(o => `<span>${o.ref ? inlineRef(o.ref) : esc(o.name || o.block)} <b>${num(o.pct)} %</b></span>`).join('')}</div>${note(l, 'distribution_note')}`;
    });
    if (d.ore_rules) h += `<h2>${T('Regeln', 'Rules')}</h2>` + box(`<p style="margin-top:0">${tx(d.ore_rules, 'hp_note')}</p>` + kv([
      [T('Erz wächst nach', 'Ore respawn'), d.ore_rules.ore_respawn_s + ' s'], [T('Gestein wächst nach', 'Stone respawn'), d.ore_rules.stone_respawn_s + ' s'],
      [T('Diamant/Schutt wächst nach', 'Diamond/debris respawn'), d.ore_rules.diamond_debris_respawn_s + ' s'], [T('Kernstaub-Chance', 'Core dust chance'), num(d.ore_rules.kernstaub_chance_pct) + ' %'],
      [T('Schatz-Chance', 'Treasure chance'), num(d.ore_rules.treasure_chance_pct) + ' %'], [T('Kernerz in S4', 'Core ore in S4'), num(d.ore_rules.core_ore_s4_pct) + ' %'],
      [T('Wächter nach', 'Guardian after'), d.ore_rules.guardian_after_ores + ' ' + T('Erzen', 'ores')]]));
    if ((d.pickaxes || []).length) h += `<h2>${T('Spitzhacken & Bohrer', 'Pickaxes & drills')}</h2>` + tbl([T('Werkzeug', 'Tool'), T('Abbau-Kraft', 'Mining power'), T('Tempo', 'Speed')], d.pickaxes.map(p => [inlineRef(p.ref), p.power, num(p.speed)]));
    if ((d.guardians || []).length) h += `<h2>${T('Schicht-Wächter', 'Layer guardians')}</h2>` + tbl([T('Wächter', 'Guardian'), T('Schicht', 'Layer'), 'Level', T('Leben', 'HP'), T('Schaden', 'Damage'), T('Erscheint', 'Spawns')],
      d.guardians.map(g => [ent(g.entity) + ' <b>' + tx(g) + '</b>', esc(g.layer.toUpperCase()), g.level, num(g.hp, 0), num(g.damage, 0), tx(g, 'spawn')]));
    h += orders(d.orders) + talents(d.talents);
    return h;
  };
  function orders(o) {
    if (!o) return '';
    let h = `<h2>${T('Aufträge', 'Orders')}</h2>` + box(kv([[T('Plätze', 'Slots'), o.slots], [T('Neuer Auftrag nach', 'New order after'), o.slot_cooldown_min + ' min'], [T('Volle Belohnung pro Tag', 'Full rewards per day'), o.daily_full],
      [T('Serie', 'Streak'), T('jeder ', 'every ') + o.streak_every + '. ×' + num(o.streak_bonus_pct / 100)]]) + `<p class="note">${tx(o, 'reward')}</p><p class="note">${tx(o, 'reward_factor_note')}</p>`);
    if ((o.variants || []).length) h += tbl([T('Variante', 'Variant'), T('Chance', 'Chance'), T('Menge', 'Amount'), T('Lohn', 'Reward')], o.variants.map(v => [tx(v), pct(v.pct), '×' + num(v.need_factor), '×' + num(v.reward_factor)]));
    if ((o.templates || []).length) h += `<details style="margin-top:10px"><summary class="mut" style="cursor:pointer">${T('Alle Auftrags-Arten', 'All order kinds')} (${o.templates.length})</summary>${tbl([T('Auftrag', 'Order'), T('Menge', 'Amount')], o.templates.map(t => [tx(t, 'text'), num(t.need)]))}</details>`;
    return h;
  }
  function talents(t) {
    if (!t) return '';
    return `<h2>${tx(t)} <small class="mut">(${T('Talente', 'Talents')})</small></h2><p class="mut">${tx(t, 'rule')}</p>` +
      tbl([T('Talent', 'Talent'), T('Wirkung', 'Effect'), T('Ring', 'Ring'), T('Max. Stufe', 'Max level'), T('Kosten', 'Cost') + ' (' + tx(t, 'currency') + ')'],
        (t.nodes || []).map(n => [vimg(n.icon) + ' <b>' + tx(n) + '</b>' + (n.ability ? ' <span class="badge" style="color:#ffd257">' + T('FÄHIGKEIT', 'ABILITY') + '</span>' : ''), tx(n, 'info'), n.ring, n.max,
          (n.cost_next_levels || []).length ? '<span class="note">' + n.cost_next_levels.map(num).join(' · ') + '</span>' : '–'])) + note(t, 'cost_note');
  }

  // ------------------------------------------------------------------ Hain
  SYS.grove = d => {
    let h = intro(d);
    h += `<h2>${T('Haine', 'Groves')}</h2>` + tbl([T('Hain', 'Grove'), T('Baum', 'Tree'), T('Stufe', 'Tier'), T('Freischaltung', 'Unlock'), T('Werkzeug', 'Tool'), 'Fund', 'XP / ' + T('Stamm', 'log')],
      (d.areas || []).map(a => [`<b>${tx(a, 'area')}</b> · ${tx(a)}<div class="note">${tx(a, 'direction')}${a.landmark ? ' · ' + tx(a, 'landmark') : ''}</div>`, (a.log ? inlineRef(a.log) : tx(a, 'tree')),
        esc(a.stage_roman || roman(a.stage)), unlockTxt(a.unlock), tx(a, 'tool') + (a.felling_power ? ` <span class="dim">(${T('Kraft', 'power')} ${a.felling_power})</span>` : ''), a.drop ? inlineRef(a.drop) + ' ' + pct(a.drop_pct) : '', a.xp_per_log]));
    if (d.tree_rules) h += box(`<p style="margin-top:0">${tx(d.tree_rules, 'wood_note')}</p><p>${tx(d.tree_rules, 'xp_note')}</p>` + kv([[T('Waldessenz-Chance', 'Forest essence chance'), num(d.tree_rules.essence_chance_pct) + ' %'],
      [T('Waldgeist-Chance', 'Forest spirit chance'), num(d.tree_rules.spirit_chance_pct) + ' %'], [T('Himmelsholz aus Sternenholz', 'Sky wood from starwood'), num(d.tree_rules.sky_wood_from_star_pct) + ' %'], [T('Baum wächst nach', 'Tree regrows'), d.tree_rules.regrow_min + ' min']]));
    if ((d.axes || []).length) h += `<h2>${T('Äxte', 'Axes')}</h2>` + tbl([T('Axt', 'Axe'), T('Fäll-Kraft', 'Felling power'), T('Tempo', 'Speed')], d.axes.map(a => [inlineRef(a.ref), a.power, num(a.speed)]));
    if (d.spirits) h += `<h2>${T('Waldgeister', 'Forest spirits')}</h2><p class="mut">${tx(d.spirits, 'text')}</p>` + tbl([T('Geist', 'Spirit'), T('Hain', 'Grove'), 'Level', T('Leben', 'HP')],
      (d.spirits.list || []).map(s => [ent(s.entity) + ' <b>' + tx(s) + '</b>', esc(((d.areas || []).find(a => a.id === s.grove) || {}).area || s.grove), s.level, num(s.hp, 0)]));
    h += orders(d.orders) + talents(d.talents);
    return h;
  };

  // ------------------------------------------------------------------ Garten
  SYS.garden = d => {
    let h = `<p class="mut">${T('Dein eigener Garten mit Beeten, Besuchern und Schädlingen.', 'Your own garden with beds, visitors and pests.')} ${cmdChip('/garten')}</p>`;
    h += `<h2>${T('Pflanzen', 'Crops')}</h2>` + tbl([T('Pflanze', 'Crop'), T('ab Garten-Level', 'From garden level'), T('Ertrag', 'Yield'), 'Garten-XP', T('Farm-XP', 'Farming XP'), T('Wert', 'Value'), T('Werkzeug', 'Tool'), T('Seltene Funde', 'Rare finds')],
      (d.crops || []).map(c => [inlineRef(c.product), c.unlock_level, range(c.min, c.max), num(c.garden_xp), num(c.farming_xp), c.value, c.tool_ref ? inlineRef(c.tool_ref) : esc(c.tool || ''),
        (c.rare_finds || []).map(r => inlineRef(r.ref) + ' ' + pct(r.pct)).join('<br>')]));
    if (d.growing) h += note(d.growing, 'note');
    h += `<h2>${T('Garten-Level', 'Garden levels')}</h2>` + tbl(['Level', 'XP', T('Beete', 'Beds'), T('Besucher', 'Visitors'), T('Neu', 'Unlocks')],
      (d.levels || []).map(l => [`<b>${l.level}</b>`, num(l.xp_total, 0), l.max_beds, l.visitor_slots, tx(l, 'unlocks') + (l.title ? ` <span class="badge g">${tx(l, 'title')}</span>` : '')]));
    const v = d.visitors;
    if (v) {
      h += `<h2>${T('Besucher', 'Visitors')}</h2><p class="mut">${tx(v, 'note')}</p>` + tbl([T('Seltenheit', 'Rarity'), T('Anteil', 'Share'), T('Wünsche', 'Wishes'), T('Mögliche Geschenke', 'Possible gifts')],
        (v.rarities || []).map(r => [`<b>${tx(r)}</b>`, pct(r.weight_pct), esc(r.wish_kinds || ''), (r.drops || []).map(x => (x.ref ? inlineRef(x.ref) : '') + ' ' + pct(x.pct)).join('<br>')]));
      if (v.rewards) h += box(kv([[T('Münzen', 'Coins'), tx(v.rewards, 'coins')], ['Garten-XP', tx(v.rewards, 'garden_xp')], [T('Farm-XP', 'Farming XP'), tx(v.rewards, 'farming_xp')]]));
      if ((v.names || []).length) h += `<p class="note">${v.names.map(n => tx(n)).join(' · ')}</p>`;
    }
    const p = d.pests;
    if (p) h += `<h2>${T('Schädlinge', 'Pests')}</h2><p class="mut">${T(`Alle ${p.every_harvests} Ernten kann ein Schädling kommen (max. ${p.max_at_once} gleichzeitig).`, `A pest can appear every ${p.every_harvests} harvests (max ${p.max_at_once} at once).`)}</p>` +
      tbl([T('Schädling', 'Pest'), 'Level', T('Panzer', 'Shells'), T('Selten', 'Rare'), T('Was er tut', 'What it does')],
        (p.kinds || []).map(k => [vimg(k.icon) + ` <b style="color:${k.color || 'inherit'}">${tx(k)}</b>`, k.level, range(k.shell_min, k.shell_max) + '× ' + inlineRef('mat:pest_shell'), k.rare ? inlineRef(k.rare) + ' ' + pct(k.rare_pct) : '', tx(k, 'desc')]));
    if ((d.medal_shop || []).length) h += `<h2>${T('Medaillen-Shop', 'Medal shop')}</h2>` + tbl(['Item', T('Preis', 'Price'), T('Was es tut', 'What it does')],
      d.medal_shop.map(m => [vimg(m.icon) + ' <b>' + tx(m) + '</b>', m.cost + '× ' + tx(m, 'medal'), tx(m, 'desc')]));
    if (d.contest) h += `<h2>${T('Ernte-Wettbewerb', 'Harvest contest')}</h2>` + box(`<p style="margin-top:0">${tx(d.contest, 'note')}</p>` + kv([[T('Alle', 'Every'), d.contest.every_minutes + ' min'], [T('Dauer', 'Length'), d.contest.length_minutes + ' min'], ['Bronze', num(d.contest.bronze)], [T('Silber', 'Silver'), num(d.contest.silver)], ['Gold', num(d.contest.gold)]]));
    if ((d.milestones || []).length) h += `<h2>${T('Meilensteine', 'Milestones')}</h2>` + tbl([T('Geerntet', 'Harvested'), T('Belohnung', 'Reward')], d.milestones.map(m => [num(m.harvested), kv([[T('Farm-Glück', 'Farming Fortune'), m.farming_fortune && '+' + m.farming_fortune], [T('Münzen', 'Coins'), m.coins], ['Garten-XP', m.garden_xp]])]));
    return h;
  };

  // ------------------------------------------------------------------ Angeln
  SYS.fishing = d => {
    let h = `<p class="mut">${tx(d, 'place_rules')} ${cmdChip('/angeln')}</p>`;
    h += `<h2>${T('Angelplätze', 'Fishing spots')}</h2>` + tbl([T('Platz', 'Spot'), T('Stufe', 'Tier'), T('Voraussetzung', 'Requirement'), T('Wo', 'Where'), 'XP / ' + T('Fang', 'catch')],
      (d.places || []).map(p => [`<b>${tx(p)}</b>${p.lava_fishing ? ' <span class="badge" style="color:#ff7744">LAVA</span>' : ''}`, stageR(p.min_stage, p.max_stage), tx(p, 'unlock'), `<span class="note">${tx(p, 'how')}</span>`, p.catch_xp]));
    const c = d.chances;
    if (c) h += `<h2>${T('Chancen pro Fang', 'Chances per catch')}</h2>` + tbl(['', T('Wasser', 'Water'), 'Lava'], [
      [T('Seekreatur', 'Sea creature'), pct(c.sea_creature_pct), pct(c.lava_sea_creature_pct)], [T('Trophäen-Fisch', 'Trophy fish'), pct(c.trophy_pct), pct(c.lava_trophy_pct)],
      [T('Schatz', 'Treasure'), pct(c.treasure_pct), pct(c.lava_treasure_pct)], [T('davon seltene Kreatur', 'rare creature share'), pct(c.rare_creature_share_pct), '']]) + note(c, 'note');
    if ((d.rods || []).length) h += `<h2>${T('Angeln', 'Rods')}</h2>` + tbl([T('Angel', 'Rod'), T('Stufe', 'Tier'), T('Schneller anbeißen', 'Faster bites')], d.rods.map(r => [r.ref ? inlineRef(r.ref) : tx(r), r.tier, '+' + r.bite_speed_pct + ' %']));
    if ((d.trophy_tiers || []).length) h += `<h2>${T('Trophäen-Fische', 'Trophy fish')}</h2><div class="kv" style="margin-bottom:8px">${d.trophy_tiers.map(t => `<span><b style="color:${t.color}">${tx(t)}</b> ${pct(t.base_pct)}</span>`).join('')}</div>${note(d, 'trophy_tier_note')}`;
    (d.spots || []).forEach(s => {
      const f = (d.trophy_fish || []).filter(x => x.spot === s.id);
      if (!f.length) return;
      h += `<h3 style="color:${s.color || 'inherit'}">${tx(s)} <small class="dim">${f.length}</small></h3>` + tbl([T('Fisch', 'Fish'), T('Chance pro Fang', 'Chance per catch'), T('Verkauf (B/S/G)', 'Sell (B/S/G)')],
        f.map(x => [vimg(x.icon) + ' <b>' + tx(x) + '</b>', pct(x.chance_pct), (x.sell || []).map(v => num(v, 0) + ' $').join(' / ')]));
    });
    if ((d.creatures || []).length) h += `<h2>${T('Seekreaturen', 'Sea creatures')}</h2>` + tbl([T('Kreatur', 'Creature'), T('Platz', 'Spot'), T('Stufe', 'Tier'), 'Level', T('Leben', 'HP'), T('Chance pro Fang', 'Chance per catch'), 'Drop'],
      d.creatures.map(x => [ent(x.entity) + ` <b>${tx(x)}</b>${x.rare ? ' <span class="badge" style="color:#ffd257">' + T('SELTEN', 'RARE') + '</span>' : ''}`, esc(spotName(d, x.spot)), stageR(x.min_stage, x.max_stage), range(x.min_level, x.max_level), range(x.min_hp, x.max_hp), pct(x.chance_pct),
        x.drop ? inlineRef(x.drop) + ' ' + range(x.drop_min, x.drop_max) + '× ' + pct(x.drop_pct) : ''])) + note(d, 'creature_note');
    if ((d.baits || []).length) h += `<h2>${T('Köder', 'Baits')}</h2>` + tbl([T('Köder', 'Bait'), T('Wirkung', 'Effect'), T('Kosten', 'Cost'), T('Würfe', 'Casts')],
      d.baits.map(b => [vimg(b.icon) + ' <b>' + tx(b) + '</b>', tx(b, 'effect') + (b.bonus_pct ? ' (+' + b.bonus_pct + ' %)' : ''), (b.cost || []).map(c => c.amount + '× ' + inlineRef(c.ref)).join(', '), b.charges]));
    if (d.swarm) h += `<h2>${T('Fischschwarm', 'Fish swarm')}</h2>` + box(`<p style="margin-top:0">${tx(d.swarm, 'note')}</p>` + kv([[T('Alle', 'Every'), num(d.swarm.interval_min) + ' min'], [T('Dauer', 'Length'), num(d.swarm.duration_min) + ' min'], ['Bonus', '+' + num(d.swarm.bonus_pct) + ' %']]));
    if ((d.album_rewards || []).length) h += `<h2>${T('Fisch-Album', 'Fish album')}</h2><p class="mut">${tx(d, 'album_bonus')}</p>` + tbl([T('Platz', 'Spot'), T('Ziel', 'Goal'), T('Belohnung', 'Reward')],
      d.album_rewards.map(a => [esc(spotName(d, a.spot)), tx(a, 'need'), kv([[T('Angel-XP', 'Fishing XP'), a.fishing_xp && num(a.fishing_xp)], [T('Perlen der Tiefe', 'Deep pearls'), a.deep_pearls || null], [T('Leviathan-Schuppen', 'Leviathan scales'), a.leviathan_scale || null], [T('Angel-Glück', 'Fishing Fortune'), a.fishing_fortune && '+' + num(a.fishing_fortune)]])]));
    return h;
  };
  function spotName(d, id) { const s = (d.spots || []).find(s => s.id === id); return s ? N(s) : id; }

  // ------------------------------------------------------------------ Jagd
  SYS.hunt = d => {
    let h = `<p class="mut">${tx(d, 'how')} ${cmdChip('/jagd')}</p>`;
    h += `<h2>${T('Jagd-Stufen', 'Hunt tiers')}</h2>` + tbl([T('Stufe', 'Tier'), T('Kills', 'Kills'), T('Marken', 'Marks'), T('Kampf-XP', 'Combat XP'), T('Beute je Fund', 'Loot per find'), T('Drachensehne', 'Dragon sinew'), T('Freischaltung', 'Unlock')],
      (d.tiers || []).map(t => [`<b>${tx(t)}</b>`, num(t.kills), num(t.marks), num(t.combat_xp), range(t.drop_min, t.drop_max), t.sinew ? range(t.sinew, t.sinew + (t.sinew_random || 0)) : '–', tx(t, 'unlock')]));
    h += `<h2>${T('Beute je Gebiet', 'Prey per zone')}</h2>`;
    (d.prey || []).forEach(p => {
      h += `<h3>${tx(p, 'zone_name')} <small class="dim">${stageR(p.zone_min_stage, p.zone_max_stage)}</small></h3>` +
        `<div class="kv" style="margin-bottom:8px"><span>${ent(p.entity)} Boss: <b>${tx(p)}</b></span><span>Drops: ${(p.drops || []).map(x => inlineRef(typeof x === 'string' ? x : x.ref)).join(' ')}</span></div>` +
        tbl([T('Jagd', 'Hunt'), T('Boss-Stufe', 'Boss tier'), 'Level', T('Leben', 'HP'), T('Schaden', 'Damage'), T('Extras', 'Extras')], (p.tiers || []).map(t => [roman(t.tier), roman(t.stage), t.level, num(t.hp, 0), num(t.damage, 0),
          [t.soul_shards ? inlineRef('mat:soul_shard') : '', t.storm_crystals ? inlineRef('mat:storm_crystal') : '', t.sinew_max ? inlineRef('mat:dragon_sinew') + ' ' + range(t.sinew_min, t.sinew_max) : ''].filter(Boolean).join(' ')]));
    });
    if ((d.shop || []).length) h += `<h2>${T('Jäger-Händler', 'Hunter trader')}</h2>` + tbl(['Item', T('Preis', 'Price')], d.shop.map(s => [(s.ref ? inlineRef(s.ref) : '') + ' <span class="mut">' + tx(s) + '</span>', num(s.price_marks) + ' ' + T('Marken', 'marks')]));
    return h;
  };

  // ------------------------------------------------------------------ Dungeons
  // Uebersicht (#/s/dungeons), Grundlagen (#/dungeon/basics) und eine Seite je Boss (#/dungeon/f1 … m7). Daten: PGDungeons WikiData.
  const dImg = b => (P.dImg ? P.dImg(b) : '');
  const dName = b => `<b style="color:${b.color || 'inherit'}">${tx(b)}</b>`;
  const dCard = b => `<a class="dcard" href="#/dungeon/${b.id}" style="--bc:${b.color || '#888'}"><span class="dimg">${img(dImg(b))}</span><span class="t">
      <span class="dcode">${b.master ? T('Meister ', 'Master ') + roman(b.master_level) : T('Etage ', 'Floor ') + roman(b.floor)} · ${T('Stufe ', 'Tier ')}${esc(b.stage_roman || roman(b.stage))}</span>
      <b>${tx(b)}</b><span>${tx(b, 'realm')}${b.film ? ' · „' + tx(b, 'film') + '“' : ''}</span></span></a>`;
  const minSec = s => (s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' min' : s + ' s');
  const ul = l => `<ul class="dl">${(l || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const arr = (o, f) => (T(o[f], o[f + '_en']) || []);
  function scalingTable(s) {
    if (!s || !(s.rows || []).length) return '';
    return tbl([T('Spieler', 'Players'), T('Gegner-Anzahl', 'Enemy count'), T('Gegner-Leben', 'Enemy health'), T('Gegner-Schaden', 'Enemy damage'), T('Boss-Leben', 'Boss health'), T('Boss-Nahkampf', 'Boss melee'), T('Zielzeit', 'Target time'), T('Geld je Spieler', 'Money each')],
      s.rows.map(r => [`<b>${r.players}</b>`, '×' + num(r.mob_count), '×' + num(r.mob_health), '×' + num(r.mob_damage != null ? r.mob_damage : r.mob_health), '×' + num(r.boss_health), '×' + num(r.boss_melee), '×' + num(r.target_time), '×' + num(r.money_each)])) + note(s, 'note');
  }

  SYS.dungeons = d => {
    const bosses = d.bosses || [], fl = bosses.filter(b => !b.master), ms = bosses.filter(b => b.master);
    let h = `<div class="dhero"><div class="dhero-t"><p>${T('Gruppen-Dungeons für 1–' + d.max_party + ' Spieler: 7 Etagen mit je eigenem Boss, danach 7 Meister-Etagen und endlose Meister-Stufen. Jede Etage hat ihren eigenen Film, eigene Räume, einen Boss mit eigener Mechanik und eine eigene Trophäe.',
      'Party dungeons for 1–' + d.max_party + ' players: 7 floors, each with its own boss, then 7 master floors and endless master tiers. Every floor has its own film, its own rooms, a boss with its own mechanic and its own trophy.')}</p>
      <div class="btns">${cmdChip('/dungeon')} <a class="chip on" href="#/dungeon/basics">📘 ${T('Grundlagen: so funktioniert ein Dungeon', 'Basics: how a dungeon works')}</a></div></div>
      <div class="dhero-imgs">${bosses.slice(0, 7).map(b => `<a href="#/dungeon/${b.id}" title="${esc(N(b))}">${img(dImg(b))}</a>`).join('')}</div></div>`;
    h += box(kv([[T('Gruppe', 'Party'), T('1–', '1–') + d.max_party + ' ' + T('Spieler', 'players')], [T('Zeitlimit', 'Time limit'), d.time_limit_minutes + ' min'],
      [T('Abklingzeit', 'Cooldown'), d.cooldown_minutes > 0 ? d.cooldown_minutes + ' min ' + T('(nach einem Sieg, nur diese Etage)', '(after a win, that floor only)') : `<a href="#/dungeon/basics">${T('siehe Grundlagen', 'see basics')}</a>`],
      [T('Gruppen-Bonus (Geld)', 'Party bonus (money)'), '+' + num(d.party_money_bonus * 100) + ' % ' + T('pro Mitspieler', 'per member')]]));
    if (fl.length) h += `<h2>${T('Die 7 Etagen', 'The 7 floors')}</h2><div class="dgrid">${fl.map(dCard).join('')}</div>`;
    if (ms.length) h += `<h2>${T('Die Meister-Etagen', 'The master floors')}</h2><p class="mut">${tx(d.master || {}, 'info')}</p><p class="note"><b>${T('Voraussetzung', 'Requirement')}:</b> ${tx(d.master || {}, 'requires')}</p><div class="dgrid">${ms.map(dCard).join('')}</div>`;
    h += `<h2>${T('Übersicht', 'Overview')}</h2>` + tbl([T('Etage', 'Floor'), T('Thema', 'Theme'), T('Stufe', 'Tier'), 'Mob-Level', 'Boss', T('Voraussetzung', 'Requirement'), T('Zielzeit', 'Target time')],
      (d.floors || []).map(f => { const b = fl.find(x => x.floor === f.floor); return [`<b>${tx(f)}</b>`, tx(f, 'theme_name'), esc(f.stage_roman || roman(f.stage)), f.mob_level,
        b ? `<a href="#/dungeon/${b.id}">${dName(b)}</a>` : f.boss ? `<b style="color:${f.boss.color || 'inherit'}">${tx(f.boss)}</b>` : '', tx(f, 'requires'),
        num(f.target_minutes_party4) + ' min (4) / ' + num(f.target_minutes_solo) + ' min (1)']; }));
    const m = d.master;
    if (m && (m.levels || []).length) h += `<h3>${T('Meister-Stufen', 'Master tiers')}</h3>` + tbl([T('Meister-Stufe', 'Master tier'), T('Thema', 'Theme'), T('Stufe', 'Tier'), 'Mob-Level', T('Treffer je Gegner', 'Hits per enemy'), T('Gegner-Schaden', 'Enemy damage'), inlineRef('mat:master_essence'), T('Mutation', 'Mutation')],
      m.levels.map(l => [`<b>${tx(l)}</b>`, tx(l, 'theme_name'), esc(l.stage_roman || roman(l.stage)), l.mob_level, l.mob_hits_x ? '×' + num(l.mob_hits_x) : '', l.mob_damage_x ? '×' + num(l.mob_damage_x) : '', l.master_essence, pct(l.mutation_chance_pct)]))
      + `<p class="note">${T('Treffer und Schaden gemessen an passender Ausrüstung, verglichen mit einem Gegner auf Etage 7 (dort ~5 Treffer bis zum Kill, ~8 % Leben je Treffer).', 'Hits and damage measured with matching gear, compared to an enemy on floor 7 (there ~5 hits to kill, ~8 % health per hit).')}</p>` + note(m, 'levels_note');
    if (d.scaling) h += `<h2>${T('Gruppe & Schwierigkeit', 'Party & difficulty')}</h2><p class="mut">${T('Jeder weitere Spieler macht den Dungeon stärker – Werte gegenüber einem Solo-Lauf:', 'Every extra player makes the dungeon stronger – values compared to a solo run:')}</p>` + scalingTable(d.scaling);
    const g = d.grading;
    if (g) {
      h += `<h2>${T('Bewertung', 'Grading')}</h2>` + tbl([T('Teil', 'Part'), T('Punkte', 'Points'), T('So gibt es Punkte', 'How to score')], (g.parts || []).map(p => [`<b>${tx(p)}</b>`, p.max, tx(p, 'how')]));
      h += tbl([T('Sterne', 'Stars'), T('ab Punkten', 'From points'), T('Alte Note', 'Old grade')], (g.stars || []).map(s => [`<span style="color:#ffd257">${'★'.repeat(s.stars)}</span> ${tx(s, 'word')}`, s.min_score, esc(s.old_grade || '')]));
      h += `<p class="note">${tx(g, 'reward_multiplier')}</p><p class="note">${tx(g, 'note')}</p>`;
    }
    if ((d.classes || []).length) h += `<h2>${T('Klassen', 'Classes')}</h2>` + tbl([T('Klasse', 'Class'), T('Passiv', 'Passive'), T('Fähigkeit', 'Ability'), T('Abklingzeit', 'Cooldown')],
      d.classes.map(c => [vimg(c.icon) + ' <b>' + tx(c) + '</b>', tx(c, 'passive'), `<b>${tx(c, 'ability')}</b><div class="note">${tx(c, 'ability_info')}</div>`, c.cooldown_s ? c.cooldown_s + ' s' : ''])) + `<p class="note">${T('Fähigkeit auslösen', 'Use ability')}: ${tx(d, 'class_ability_key')}</p>`;
    const sp = (d.room_types || []).filter(r => r.special);
    if (sp.length) h += `<h2>${T('Sonder-Räume', 'Special rooms')}</h2><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${sp.map(r => `<div class="box"><b>${tx(r)}</b><p class="note" style="margin-bottom:0">${tx(r, 'desc')}</p></div>`).join('')}</div>`;
    if (d.treasure_goblin) h += `<p class="note">💰 <b>${T('Schatzgoblin', 'Treasure goblin')}</b> (${num(d.treasure_goblin.chance_pct)} %, ${num(d.treasure_goblin.seconds)} s): ${tx(d.treasure_goblin, 'desc')}</p>`;
    if ((d.mutations || []).length) h += `<h2>${T('Mutationen', 'Mutations')}</h2><div class="kv">${d.mutations.map(x => `<span style="color:${x.color || 'inherit'}">● <b>${tx(x)}</b>${x.desc ? ' – ' + tx(x, 'desc') : ''}</span>`).join('')}</div>`;
    const withMobs = (d.floors || []).filter(f => (f.mobs || []).length);
    if (withMobs.length) h += `<h2>${T('Gegner je Etage', 'Enemies per floor')}</h2>` + withMobs.map(f => `<details class="src"><summary><b>${tx(f)}</b> <span class="mut">${tx(f, 'theme_name')}</span></summary><div class="sbody"><div class="kv">${f.mobs.map(x => `<span>${ent(x.entity)} ${tx(x)} <b>${num(x.pct)} %</b></span>`).join('')}${f.gatekeeper ? `<span>${T('Torwächter', 'Gatekeeper')}: <b>${tx(f, 'gatekeeper')}</b></span>` : ''}${f.miniboss ? `<span>Miniboss: <b>${tx(f, 'miniboss')}</b></span>` : ''}<span>${T('Mutation', 'Mutation')}: <b>${num(f.mutation_chance_pct)} %</b></span></div></div></details>`).join('');
    const extra = [['🎬', d.dungeon_sagas], ['🧭', d.dungeon_flow], ['🎥', d.boss_cinema], ['⚡', d.boss_events]].filter(x => x[1]);
    if (extra.length) h += `<h2>${T('Kino, Arenen & Ereignisse', 'Cinema, arenas & events')}</h2>` + extra.map(([i, o]) => `<p class="note">${i} ${tx(o, 'desc')}</p>`).join('');
    return h;
  };

  // ---- Grundlagen
  function dungeonBasics() {
    const d = W.dungeons || {};
    let h = `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a> › <a href="#/s/dungeons">Dungeons</a></div><h1>${T('Dungeon-Grundlagen', 'Dungeon basics')}</h1>
      <p class="mut">${T('Alles, was du vor deinem ersten Lauf wissen musst – kurz und der Reihe nach.', 'Everything you need to know before your first run – short and in order.')}</p>
      <div class="toolbar">${(d.basics || []).map(s => `<a class="chip" href="#/dungeon/basics" data-jump="db-${s.id}">${tx(s, 'title')}</a>`).join('')}</div>`;
    (d.basics || []).forEach(s => {
      h += `<div class="dsec" id="db-${s.id}"><div class="dsec-i">${s.img ? img(s.img) : vimg(s.icon)}</div><div><h2>${tx(s, 'title')}</h2><p>${tx(s, 'text')}</p>`;
      if (s.id === 'rooms') {
        const sp = (d.room_types || []).filter(r => r.special);
        if (sp.length) h += `<div class="kv">${sp.map(r => `<span>● <b>${tx(r)}</b></span>`).join('')}</div><p class="note">${T('Sonder-Räume erklärt auf der', 'Special rooms are explained on the')} <a href="#/s/dungeons">${T('Dungeon-Seite', 'dungeon page')}</a>.</p>`;
      }
      if (s.id === 'score' && d.grading) h += tbl([T('Teil', 'Part'), T('Punkte', 'Points'), T('So gibt es Punkte', 'How to score')], (d.grading.parts || []).map(p => [`<b>${tx(p)}</b>`, p.max, tx(p, 'how')]));
      if (s.id === 'flow' && d.scaling) h += `<h3>${T('Mehr Spieler = stärkere Gegner', 'More players = stronger enemies')}</h3>` + scalingTable(d.scaling);
      h += `</div></div>`;
    });
    const bosses = d.bosses || [];
    if (bosses.length) h += `<h2>${T('Alle Bosse', 'All bosses')}</h2><div class="dgrid">${bosses.map(dCard).join('')}</div>`;
    return h;
  }

  // ---- Boss-Seite
  window.PGW_DUNGEON = id => {
    if (id === 'basics') return dungeonBasics();
    const d = W.dungeons || {}, all = d.bosses || [], i = all.findIndex(b => b.id === id), b = all[i];
    if (!b) return '';
    const prev = all[i - 1], next = all[i + 1], loot = b.loot || {};
    let h = `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a> › <a href="#/s/dungeons">Dungeons</a> › ${esc(b.master ? T('Meister-Etage ', 'Master Floor ') + b.master_level : T('Etage ', 'Floor ') + b.floor)}</div>
      <div class="dboss" style="--bc:${b.color || '#888'}"><div class="big">${img(dImg(b))}</div><div>
        <div class="dcode">${b.master ? T('Meister-Etage ', 'Master Floor ') + roman(b.master_level) : T('Etage ', 'Floor ') + roman(b.floor)} · ${tx(b, 'realm')}</div>
        <h1 style="color:${b.color}">${tx(b)}</h1><div class="dsub">${tx(b, 'title')}</div>
        <div class="badges"><span class="badge g">${T('STUFE', 'TIER')} ${esc(b.stage_roman || roman(b.stage))}</span><span class="badge g">${T('MOB-LEVEL', 'MOB LEVEL')} ${b.mob_level}</span><span class="badge g">${b.phases_total} ${T('PHASEN', 'PHASES')}</span><span class="badge g">${tx(b, 'theme_name').toUpperCase()}</span></div>
      </div></div>`;
    // Geschichte
    h += `<h2>${T('Die Geschichte', 'The story')}</h2><div class="box dstory">${b.film ? `<div class="stype">🎬 ${T('Start-Film', 'Start film')}</div><b class="dfilm">„${tx(b, 'film')}“</b>` : `<div class="stype">🎬 ${T('Start-Film', 'Start film')} · ${tx(b, 'realm')}</div>`}<p>${tx(b, 'story')}</p></div>`;
    // Kampf
    const ex = arr(b, 'explain');
    h += `<h2>${T('Der Kampf', 'The fight')}</h2><div class="two"><div>${ex.length ? `<div class="dexplain">${ex.map(l => `<div>${esc(l)}</div>`).join('')}</div><p class="note">${T('So erklärt das Spiel den Kampf nach dem Auftritt – auf Schwarz, bevor „KAMPF!“ kommt.', 'This is how the game explains the fight after the entrance – on black, before "FIGHT!".')}</p>` : ''}
      ${b.rule ? `<p><b>${tx(b, 'rule')}</b> ${tx(b, 'rule_sub')}</p>` : ''}</div><div class="box"><p style="margin-top:0">${tx(b, 'hint')}</p>
      <p class="note" style="margin-bottom:0">${T('Grundregel aller Bosse: gepanzert nehmen sie kaum Schaden. Wer die Mechanik schafft, bricht den Boss – dann gibt es für ein paar Sekunden dreifachen Schaden.', 'Rule for every boss: while armoured they barely take damage. Solving the mechanic breaks the boss – then you deal triple damage for a few seconds.')}</p></div></div>`;
    // Phasen
    h += `<h3>${T('Phasen', 'Phases')}</h3><div class="dphases">${(b.phases || []).map(p => `<div class="dph"><div class="dph-n">${esc(p.roman)}</div><div><b>${p.title ? tx(p, 'title') : 'Phase ' + esc(p.roman)}</b>${p.chat_title ? ` <span class="dim">(${T('im Chat', 'in chat')}: ${tx(p, 'chat_title')})</span>` : ''}<div class="note">${p.n === 1 ? T('Start', 'Start') + (p.sub ? ' – ' + tx(p, 'sub') : '') : tx(p, 'sub')}</div></div></div>`).join('')}</div>
      <p class="note">${b.master ? T('Phasenwechsel bei 66 %, 33 % und 15 % Leben (Phase IV = Meister-Finale).', 'Phase changes at 66 %, 33 % and 15 % health (phase IV = master finale).') : T('Phasenwechsel bei 66 % und 33 % Leben.', 'Phase changes at 66 % and 33 % health.')} ${T('Bei jedem Wechsel verwandelt sich der Boss in einem kurzen Film – währenddessen ist niemand verwundbar.', 'At every change the boss transforms in a short film – nobody can be hurt meanwhile.')}</p>`;
    // Tipps
    h += `<h2>${T('Tipps', 'Tips')}</h2><div class="two"><div class="box"><div class="stype">👤 ${T('Allein', 'Solo')}</div>${ul(arr(b, 'tips_solo'))}</div><div class="box"><div class="stype">👥 ${T('In der Gruppe', 'In a party')}</div>${ul(arr(b, 'tips_group'))}</div></div>`;
    // Empfehlung
    const sets = {}; Object.values(P.items || {}).filter(x => x.set && (x.stage === b.stage || x.stage === b.stage - 1)).forEach(x => (sets[x.set] = sets[x.set] || []).push(x));
    const setRows = Object.values(sets).map(ps => ps.find(p => /_chest$/.test(p.id)) || ps[0]).sort((a, c) => (c.stage || 0) - (a.stage || 0)).slice(0, 8);
    h += `<h2>${T('Empfohlen', 'Recommended')}</h2>` + box(kv([[T('Voraussetzung', 'Requirement'), tx(b, 'requires')], [T('Ausrüstung', 'Gear'), T('Stufe ', 'Tier ') + esc(b.stage_roman || roman(b.stage))], ['Mob-Level', b.mob_level],
      [T('Bosskampf allein', 'Boss fight solo'), '~' + minSec(b.target_fight_seconds_solo)], [T('Zielzeit Lauf', 'Run target time'), num(b.target_minutes_party4) + ' min (4) / ' + num(b.target_minutes_solo) + ' min (1)'],
      [T('Torwächter', 'Gatekeeper'), tx(b, 'gatekeeper')]]) + (setRows.length ? `<div class="note" style="margin-top:8px">${T('Passende Rüstungs-Sets (Stufe ', 'Matching armour sets (tier ')}${esc(roman(b.stage - 1))}–${esc(roman(b.stage))}):</div><div class="kv" style="margin-top:4px">${setRows.map(x => inlineRef(x.id)).join(' ')}</div>` : '')
      + `<p class="note" style="margin-bottom:0">${T('Mit Sternen (Essenz, /upgrades) und Teilen aus der Etage davor geht es deutlich leichter.', 'Stars (essence, /upgrades) and pieces from the floor before make it a lot easier.')}</p>`);
    if (d.scaling) h += `<h3>${T('Mehr Spieler', 'More players')}</h3>` + scalingTable(d.scaling);
    // Beute
    h += `<h2>${T('Beute', 'Loot')}</h2><div class="box"><div class="kv">`;
    if (loot.trophy) h += `<span>${T('Trophäe (nur hier)', 'Trophy (only here)')}: ${inlineRef(loot.trophy)}</span>`;
    if (loot.shard) h += `<span>${T('Meister-Splitter', 'Master shard')}: ${inlineRef(loot.shard)}</span>`;
    if ((loot.jackpot || []).length) h += `<span>Jackpot: ${loot.jackpot.map(inlineRef).join(' ')}</span>`;
    h += `</div>`;
    const cl = arr(loot, 'clear');
    if (cl.length) h += `<div class="stype" style="margin-top:10px">${T('Beim Sieg für jeden (dazu, ohne Truhe)', 'On a win for everyone (extra, no chest)')}</div>${ul(cl)}`;
    const src = (P.sources || []).find(s => s.id === loot.chest_source) || (P.sources || []).find(s => s.id === (b.master ? 'dungeon_master_1_chest' : ''));
    if (src) h += `<p class="note" style="margin-bottom:0"><a href="#/src/${src._i}">${T('Alle Drops der Beute-Truhe mit Chancen', 'All loot chest drops with chances')} ›</a>${b.master ? ' ' + T('(Werte steigen mit jeder Meister-Stufe)', '(values grow with every master tier)') : ''}</p>`;
    h += `</div>`;
    // Tod
    const dd = b.death || {};
    if (dd.film) h += `<h2>${T('Das Ende', 'The end')}</h2><div class="box dstory"><div class="stype">🎬 ${T('Tod-Film', 'Death film')}</div><b class="dfilm">„${tx(dd, 'film')}“</b><p>${tx(dd, 'desc')}</p>
      ${b.last_words ? `<p class="dquote">„${tx(b, 'last_words')}“</p>` : ''}<div class="dcardline">${esc(N(b).split(',')[0].toUpperCase())} ${T('BEZWUNGEN', 'DEFEATED')} – ${tx(dd, 'card')}</div></div>`;
    h += `<div class="dnav">${prev ? `<a class="chip" href="#/dungeon/${prev.id}">‹ ${esc(prev.code)} ${tx(prev)}</a>` : '<span></span>'}${next ? `<a class="chip" href="#/dungeon/${next.id}">${esc(next.code)} ${tx(next)} ›</a>` : ''}</div>`;
    return h;
  };
  document.addEventListener('click', e => { const j = e.target.closest && e.target.closest('[data-jump]'); if (!j) return; e.preventDefault(); const t = document.getElementById(j.dataset.jump); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });

  // ------------------------------------------------------------------ Haustiere
  SYS.pets = d => {
    let h = `<p class="mut">${tx(d.drop || {}, 'note')} ${cmdChip('/pets')}</p>`;
    h += `<h2>${T('Haustiere', 'Pets')}</h2><div class="grid">${(d.pets || []).map(p => `<a class="card" href="#/pet/${p.id}">${img(p.img)}<span class="t"><b>${tx(p)}</b><span>${tx(p, 'skill_name')} · ${tx(p, 'perk')}</span></span></a>`).join('')}</div>`;
    h += `<h2>${T('Seltenheiten', 'Rarities')}</h2>` + tbl([T('Seltenheit', 'Rarity'), T('Werte-Faktor', 'Stat factor'), T('Fähigkeiten', 'Traits'), T('Fund-Anteil', 'Drop share'), T('XP bis Level 100', 'XP to level 100')],
      (d.rarities || []).map(r => [`<b style="color:${mcColor(r.color)}">${tx(r)}</b>`, '×' + num(r.stat_factor), r.traits, pct(r.drop_pct), num(r.xp_to_100, 0)]));
    if (d.drop) h += box(kv([[T('Chance pro Skill-XP', 'Chance per skill XP'), num(d.drop.chance_per_xp * 100, 6) + ' %'], [T('Im Schnitt alle', 'On average every'), num(d.drop.avg_xp_per_pet, 0) + ' XP'], ['Allay', '+' + d.drop.allay_bonus_pct + ' %']]));
    if (d.leveling) h += note(d.leveling, 'note');
    if ((d.traits || []).length) h += `<h2>${T('Fähigkeiten (Traits)', 'Traits')}</h2><p class="mut">${tx(d.trait_roll || {}, 'note')}</p>` + tbl([T('Fähigkeit', 'Trait'), T('Wirkung', 'Effect'), T('Max je Seltenheit', 'Max per rarity')],
      d.traits.map(t => [`<b>${tx(t)}</b>`, tx(t, 'what'), (t.max_by_rarity || []).map(v => num(v)).join(' / ')]));
    if (d.merge) h += `<h2>${T('Aufwerten', 'Upgrading')}</h2><p class="mut">${tx(d.merge, 'note')}</p>` + (d.reroll_cost ? `<p class="note">${T('Fähigkeiten neu würfeln', 'Reroll traits')}: ${num(d.reroll_cost, 0)} $</p>` : '');
    if ((d.vanilla_pets || []).length) h += `<h2>${T('Vanilla-Haustiere (Kosmetik)', 'Vanilla pets (cosmetic)')}</h2><p class="mut">${tx(d, 'vanilla_note')}</p><div class="grid">${d.vanilla_pets.map(p => `<div class="card">${img(p.img)}<span class="t"><b>${tx(p)}</b><span>${num(p.price_tokens)} Tokens · ${tx(p, 'flavor')}</span></span></div>`).join('')}</div>`;
    return h;
  };
  const MC = { white: '#ffffff', green: '#55ff55', aqua: '#55ffff', blue: '#5599ff', light_purple: '#ff55ff', dark_purple: '#aa00aa', gold: '#ffaa00', yellow: '#ffff55', red: '#ff5555', gray: '#aaaaaa' };
  const mcColor = c => (c && c[0] === '#' ? c : MC[c] || '#aaaaaa');
  window.PGW_PET = id => {
    const d = W.pets || {}; const p = (d.pets || []).find(p => p.id === id); if (!p) return '';
    const rs = d.rarities || [];
    let h = `<div class="crumbs"><a href="#/">${T('Start', 'Home')}</a> › <a href="#/s/pets">${T('Haustiere', 'Pets')}</a></div>
      <div class="head"><div class="big">${img(p.img)}</div><div><h1>${tx(p)}</h1><div class="badges"><span class="badge g">${tx(p, 'skill_name').toUpperCase()}</span></div></div></div>
      <div class="box"><b>${tx(p, 'perk')}</b> – ${tx(p, 'perk_desc')}</div>
      <h2>${T('Werte auf Level 100', 'Stats at level 100')}</h2>` + tbl([T('Wert', 'Stat')].concat(rs.map(r => `<span style="color:${mcColor(r.color)}">${tx(r)}</span>`)),
      (p.stats || []).map(s => [`<span style="color:${s.color || 'inherit'}">${esc(s.symbol || '')} ${tx(s)}</span>`].concat((s.lv100_by_rarity || []).map(v => num(v))))) + `<p class="note">${esc(p.stats_formula || '')}</p>
      ` + (P.whereSection ? P.whereSection(p.ref || 'pet:' + p.id, null, p.obtain ? `<p>${tx(p, 'obtain')}</p>` : '') : `<h2>${T('So bekommst du es', 'How to obtain')}</h2><p>${tx(p, 'obtain')}</p>`);
    const by = ((d.drop || {}).by_skill || []).find(b => b.skill === p.skill);
    if (by && by.species_pct) h += `<p class="note">${T('Anteil dieser Art bei Funden über', 'Share of this species from')} ${tx(by)}: <b>${num(by.species_pct[p.id] != null ? by.species_pct[p.id] : '')} %</b></p>`;
    return h;
  };

  // ------------------------------------------------------------------ Gebiete (Frostgipfel, Pilzmoor, Sternenriff)
  SYS.realms = d => {
    d = d || {};
    let h = intro(d);
    const art = ((W.guide || {}).articles || []).find(a => a.id === 'gebiete_neu');
    if (art) h += `<p><a class="chip" href="#/a/${art.id}">📖 ${tx(art, 'title')}</a></p>`;
    (d.realms || []).forEach(r => {
      h += `<h2>${img(r.img)} ${tx(r)} <small class="mut">${T('Stufe', 'Tier')} ${esc(r.stages || '')}</small></h2><p class="mut">${tx(r, 'desc')} ${cmdChip(r.command)}</p>`;
      h += kv([[T('NPC (Aufträge)', 'NPC (orders)'), tx(r, 'npc')]]);
      if ((r.nodes || []).length) h += `<h3>${T('Abbau-Stellen', 'Resource spots')}</h3>` + tbl([T('Stelle', 'Spot'), 'Skill', T('Werkzeug', 'Tool'), 'Drop', T('Fund', 'Find'), T('Chance', 'Chance'), T('Wächst nach', 'Regrows')],
        r.nodes.map(n => [`<b>${tx(n)}</b>${n.zone ? `<div class="note">${T('Zone', 'Zone')} ${n.zone}</div>` : ''}`, `${tx(n, 'skill')} ${n.level}`, tx(n, 'tool') + (n.power ? ` · ${T('Kraft', 'power')} ${n.power}` : ''),
          vimg(n.block), refOrText(n.find), pct(n.find_pct), (n.regrow_s >= 60 ? Math.round(n.regrow_s / 60) + ' min' : n.regrow_s + ' s')]));
      if ((r.mobs || []).length) h += `<h3>${T('Kreaturen', 'Creatures')}</h3>` + tbl([T('Kreatur', 'Creature'), T('Fund', 'Find'), T('Chance pro Kill', 'Chance per kill')],
        r.mobs.map(m => [ent(m.entity) + ' <b>' + tx(m) + '</b>', refOrText(m.find), pct(m.find_pct)]));
    });
    return h;
  };

  // ------------------------------------------------------------------ Verzauberungen
  SYS.enchants = d => {
    let h = `<p class="mut">${tx(d.ultra_rules || {}, 'note')}</p>`;
    h += `<h2>${T('Ultra-Verzauberungen', 'Ultra enchantments')} <small class="mut">(${(d.ultras || []).length})</small></h2>`;
    (d.ultras || []).forEach(u => {
      h += `<h3 id="u-${u.id}">${vimg('ENCHANTED_BOOK', 'glint')} <a href="#/i/ultra:${esc(u.id)}" style="color:#ff55ff">${tx(u)}</a> <small class="dim">${tx(u, 'for')} · max ${roman(u.max)}</small></h3>` +
        tbl([T('Stufe', 'Level'), T('Wirkung', 'Effect'), T('Kosten', 'Cost')], (u.levels || []).map(l => [roman(l.level), tx(l, 'effect'), (l.apply_levels_paid ? l.apply_levels_paid + ' ' + T('Level', 'levels') + ' (' + T('braucht ', 'needs ') + l.apply_levels_needed + ')' : '') + (l.apply_money ? ' + ' + num(l.apply_money, 0) + ' $' : '')]));
    });
    if ((d.enchants || []).length) {
      h += `<h2>${T('Normale Verzauberungen', 'Normal enchantments')} <small class="mut">(${d.enchants.length})</small></h2><p class="mut">${tx(d.cost_rules || {}, 'note')}</p>`;
      h += tbl([T('Verzauberung', 'Enchantment'), 'Max', T('Für', 'For'), T('Wirkung je Stufe', 'Effect per level'), T('Kosten bis Max', 'Cost to max')], d.enchants.map(e => {
        const last = (e.levels || [])[e.levels.length - 1] || {};
        return [`<b${e.playground ? ' style="color:#55ffff"' : ''}>${tx(e)}</b>`, roman(e.max), esc((e.applies_to || []).join(', ')), (e.levels || []).map(l => `<div class="note">${roman(l.level)}: ${tx(l, 'effect')}</div>`).join(''),
          (last.total_levels ? last.total_levels + ' Level' : '') + (last.total_money ? ' + ' + num(last.total_money, 0) + ' $' : '')];
      }));
    }
    if (d.xp_levels) h += `<h2>${T('XP-Level', 'XP levels')}</h2><p class="mut">${tx(d.xp_levels, 'note')}</p>`;
    return h;
  };
})();
