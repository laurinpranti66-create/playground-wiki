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
  SYS.dungeons = d => {
    let h = `<p class="mut">${T('Gruppen-Dungeons mit 7 Etagen und endlosen Meister-Etagen.', 'Party dungeons with 7 floors and endless master floors.')} ${cmdChip('/dungeon')}</p>`;
    h += box(kv([[T('Gruppe', 'Party'), T('bis ', 'up to ') + d.max_party], [T('Zeitlimit', 'Time limit'), d.time_limit_minutes + ' min'], [T('Abklingzeit', 'Cooldown'), d.cooldown_minutes + ' min'], [T('Gruppen-Bonus (Geld)', 'Party bonus (money)'), '+' + num(d.party_money_bonus * 100) + ' % ' + T('pro Mitspieler', 'per member')]]));
    h += `<h2>${T('Etagen', 'Floors')}</h2>` + tbl([T('Etage', 'Floor'), T('Thema', 'Theme'), T('Stufe', 'Tier'), 'Mob-Level', 'Boss', T('Voraussetzung', 'Requirement'), T('Zielzeit', 'Target time')],
      (d.floors || []).map(f => [`<b>${tx(f)}</b>`, tx(f, 'theme_name'), esc(f.stage_roman || roman(f.stage)), f.mob_level, f.boss ? `<b style="color:${f.boss.color || 'inherit'}">${tx(f.boss)}</b>` : '', tx(f, 'requires'),
        num(f.target_minutes_party4) + ' min (4) / ' + num(f.target_minutes_solo) + ' min (1)']));
    h += `<h2>${T('Bosse & Taktik', 'Bosses & tactics')}</h2><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(320px,1fr))">${(d.floors || []).filter(f => f.boss).map(f => `<div class="box"><div class="stype">${tx(f)}</div><b style="color:${f.boss.color || 'inherit'}">${tx(f.boss)}</b><p class="note" style="margin-bottom:0">${tx(f.boss, 'hint')}</p></div>`).join('')}</div>`;
    if (d.dungeon_flow) h += `<p class="note">🧭 ${tx(d.dungeon_flow, 'desc')}</p>`;
    if (d.boss_cinema) h += `<p class="note">🎬 ${tx(d.boss_cinema, 'desc')}</p>`;
    if (d.boss_events) h += `<p class="note">⚡ ${tx(d.boss_events, 'desc')}</p>`;
    if (d.dungeon_sagas) h += `<p class="note">🎬 ${tx(d.dungeon_sagas, 'desc')}</p>`;
    const sp = (d.room_types || []).filter(r => r.special);
    if (sp.length) h += `<h2>${T('Sonder-Räume', 'Special rooms')}</h2><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${sp.map(r => `<div class="box"><b>${tx(r)}</b><p class="note" style="margin-bottom:0">${tx(r, 'desc')}</p></div>`).join('')}</div>`;
    if (d.treasure_goblin) h += `<p class="note">💰 <b>${T('Schatzgoblin', 'Treasure goblin')}</b> (${num(d.treasure_goblin.chance_pct)} %, ${num(d.treasure_goblin.seconds)} s): ${tx(d.treasure_goblin, 'desc')}</p>`;
    (d.floors || []).forEach(f => {
      if (!(f.mobs || []).length) return;
      h += `<h3>${tx(f)} · Mobs</h3><div class="kv">${f.mobs.map(m => `<span>${ent(m.entity)} ${tx(m)} <b>${num(m.pct)} %</b></span>`).join('')}${f.gatekeeper ? `<span>${T('Torwächter', 'Gatekeeper')}: <b>${tx(f, 'gatekeeper')}</b></span>` : ''}${f.miniboss ? `<span>Miniboss: <b>${tx(f, 'miniboss')}</b></span>` : ''}<span>${T('Mutation', 'Mutation')}: <b>${num(f.mutation_chance_pct)} %</b></span></div>`;
    });
    const m = d.master;
    if (m) {
      h += `<h2>${T('Meister-Etagen', 'Master floors')}</h2><p class="mut">${tx(m, 'info')}</p><p><b>${T('Voraussetzung', 'Requirement')}:</b> ${tx(m, 'requires')}</p>`;
      if ((m.levels || []).length) h += tbl([T('Meister-Stufe', 'Master tier'), T('Stufe', 'Tier'), 'Mob-Level', inlineRef('mat:master_essence'), T('Mutation', 'Mutation')], m.levels.map(l => [`<b>${tx(l)}</b>`, esc(l.stage_roman || roman(l.stage)), l.mob_level, l.master_essence, pct(l.mutation_chance_pct)])) + note(m, 'levels_note');
      if ((m.possible_bosses || []).length) h += `<p class="mut">${T('Möglicher Boss', 'Possible boss')}: ${m.possible_bosses.map(b => `<b style="color:${b.color || 'inherit'}">${tx(b)}</b> ${pct(b.chance_pct)}`).join(' · ')}</p>`;
    }
    const g = d.grading;
    if (g) {
      h += `<h2>${T('Bewertung', 'Grading')}</h2>` + tbl([T('Teil', 'Part'), T('Punkte', 'Points'), T('So gibt es Punkte', 'How to score')], (g.parts || []).map(p => [`<b>${tx(p)}</b>`, p.max, tx(p, 'how')]));
      h += tbl([T('Sterne', 'Stars'), T('ab Punkten', 'From points'), T('Alte Note', 'Old grade')], (g.stars || []).map(s => [`<span style="color:#ffd257">${'★'.repeat(s.stars)}</span> ${tx(s, 'word')}`, s.min_score, esc(s.old_grade || '')]));
      h += `<p class="note">${tx(g, 'reward_multiplier')}</p><p class="note">${tx(g, 'note')}</p>`;
    }
    if ((d.classes || []).length) h += `<h2>${T('Klassen', 'Classes')}</h2>` + tbl([T('Klasse', 'Class'), T('Passiv', 'Passive'), T('Fähigkeit', 'Ability'), T('Abklingzeit', 'Cooldown')],
      d.classes.map(c => [vimg(c.icon) + ' <b>' + tx(c) + '</b>', tx(c, 'passive'), `<b>${tx(c, 'ability')}</b><div class="note">${tx(c, 'ability_info')}</div>`, c.cooldown_s ? c.cooldown_s + ' s' : ''])) + `<p class="note">${T('Fähigkeit auslösen', 'Use ability')}: ${tx(d, 'class_ability_key')}</p>`;
    if ((d.mutations || []).length) h += `<h2>${T('Mutationen', 'Mutations')}</h2><div class="kv">${d.mutations.map(x => `<span style="color:${x.color || 'inherit'}">● <b>${tx(x)}</b>${x.desc ? ' – ' + tx(x, 'desc') : ''}</span>`).join('')}</div>`;
    return h;
  };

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
