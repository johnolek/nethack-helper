/* NetHack helper — item pages: price calculator and per-class tables.
   Each widget mounts on <div data-ui="…">. */
(function () {
  'use strict';
  var NH = window.NH, h = NH.h, esc = NH.esc;

  var CLASS_LABEL = { scroll: 'Scrolls', potion: 'Potions', ring: 'Rings', wand: 'Wands', spellbook: 'Spellbooks',
    amulet: 'Amulets', armor: 'Armor', tool: 'Tools', weapon: 'Weapons', food: 'Food', gem: 'Gems and stones',
    coin: 'Gold', rock: 'Boulders and statues', ball: 'Iron ball', chain: 'Iron chain' };
  var PRICE_CLASSES = ['scroll', 'potion', 'ring', 'wand', 'spellbook', 'amulet', 'armor', 'tool'];

  // Magic marker ink, from cost() in src/write.c.  Spellbooks cost 10 x level.
  var INK = { 'light': 8, 'gold detection': 8, 'food detection': 8, 'magic mapping': 8, 'amnesia': 8, 'fire': 8, 'earth': 8,
    'destroy armor': 10, 'create monster': 10, 'punishment': 10, 'confuse monster': 12, 'identify': 14,
    'enchant armor': 16, 'remove curse': 16, 'enchant weapon': 16, 'charging': 16,
    'scare monster': 20, 'stinking cloud': 20, 'taming': 20, 'teleportation': 20, 'genocide': 30 };
  NH.ink = function (o) {
    if (o.cls === 'scroll') return INK[o.name] || null;
    if (o.cls === 'spellbook' && o.level) return o.level * 10;
    return null;
  };

  function priceItems(cls) {
    return NH.itemsOf(cls).filter(function (o) { return !o.unique && o.sn !== 'FAKE_AMULET_OF_YENDOR'; });
  }
  function groupsByBase(cls) {
    var by = {};
    priceItems(cls).forEach(function (o) { (by[o.cost] = by[o.cost] || []).push(o); });
    return Object.keys(by).map(Number).sort(function (a, b) { return a - b; }).map(function (b) {
      return { base: b, items: by[b].sort(function (x, y) { return (y.prob || 0) - (x.prob || 0) || (x.name < y.name ? -1 : 1); }) };
    });
  }
  // Water, blank paper and the like always look the same, so an unknown
  // *shuffled* appearance can never be one of them.
  function fixedLook(o) {
    return ['scroll', 'potion', 'spellbook', 'amulet'].indexOf(o.cls) >= 0 && !o.shuf && !!o.desc;
  }
  function chips(items, opts) {
    opts = opts || {};
    var live = items.filter(function (o) { return !fixedLook(o); });
    var total = live.reduce(function (s, o) { return s + (o.prob || 0); }, 0);
    return h('span', { class: 'chips' }, items.map(function (o) {
      var fixed = fixedLook(o);
      var c = h('a', { class: 'chip', href: NH.itemHref(o),
        title: NH.noteText(o), style: 'text-decoration:none;color:inherit' }, o.sn === 'POT_WATER' ? 'holy or unholy water' : o.name);
      if (fixed)
        c.appendChild(h('small', { class: 'mute' }, 'always "' + o.desc + '"'));
      else if (opts.pct !== false && total > 0 && live.length > 1)
        c.appendChild(h('small', { class: 'mute' }, NH.pct(100 * (o.prob || 0) / total)));
      return c;
    }));
  }

  // ------------------------------------------------------------ calculator --
  function settingsControls(onchange) {
    var g = NH.calcPrefs();
    function save() { NH.saveCalcPrefs({ cha: +cha.value, sucker: sucker.checked }); onchange(); }
    var cha = h('select', { 'aria-label': 'Charisma', onchange: save },
      NH.chaBands.map(function (b) { return h('option', { value: b.v, selected: band(g.cha) === b.v }, b.t + ' (' + b.f + ')'); }));
    var sucker = h('input', { type: 'checkbox', checked: g.sucker, onchange: save });
    return {
      nodes: [h('label', null, ['Charisma', cha]),
        h('label', { title: 'Wearing a dunce cap, a Tourist below XL15, or a Hawaiian shirt or T-shirt with nothing over it' },
          [sucker, 'Shopkeepers treat me as a tourist'])],
      read: function () { return { cha: +cha.value, sucker: sucker.checked }; },
      sync: function () { var x = NH.calcPrefs(); cha.value = band(x.cha); sucker.checked = !!x.sucker; }
    };
  }
  function band(cha) {
    var v;
    if (cha <= 5) v = 5; else if (cha <= 7) v = 7; else if (cha <= 10) v = 10; else if (cha <= 15) v = 11; else if (cha <= 17) v = 16; else if (cha === 18) v = 18; else v = 19;
    return v;
  }

  function mountCalc(el) {
    var fixed = el.getAttribute('data-cls');
    var cls = h('select', { 'aria-label': 'Item class', onchange: run }, PRICE_CLASSES.map(function (c) {
      return h('option', { value: c, selected: c === (fixed || 'scroll') }, CLASS_LABEL[c]);
    }));
    var mode = h('select', { 'aria-label': 'Buying or selling', onchange: run },
      [h('option', { value: 'buy' }, 'The shopkeeper wants (buying)'), h('option', { value: 'sell' }, 'The shopkeeper offers (selling)')]);
    var price = h('input', { type: 'number', min: 0, placeholder: 'price', 'aria-label': 'Price', oninput: run });
    var qty = h('input', { type: 'number', min: 1, value: 1, style: 'width:4.5rem', 'aria-label': 'How many in the stack', oninput: run });
    var set = settingsControls(run);
    var out = h('div', { class: 'out' });
    var table = h('div');
    el.appendChild(h('div', { class: 'panel calc' }, [
      h('h3', null, 'What did the shopkeeper say?'),
      h('div', { class: 'row' }, [fixed ? null : h('label', null, ['Class', cls]), mode, h('label', null, ['Price', price]),
        h('label', null, ['for a stack of', qty])]),
      h('div', { class: 'row' }, set.nodes),
      out,
      NH.sources('Price identification · src/shk.c get_cost() · src/shk.c set_cost() · src/shk.c oid_price_adjustment()')
    ]));
    el.appendChild(table);
    document.addEventListener('nh:calc', function sync() {
      if (!el.isConnected) { document.removeEventListener('nh:calc', sync); return; }
      set.sync(); run();
    });

    function run() {
      var c = cls.value, s = set.read(), q = Math.max(1, +qty.value || 1), p = price.value === '' ? null : +price.value;
      var groups = groupsByBase(c);
      if (c === 'potion') groups.unshift({ base: 0, items: [{ name: 'water (uncursed)', cls: 'potion', cost: 0, prob: 0 }], water: true });
      out.textContent = '';
      if (p == null) {
        out.appendChild(h('p', { class: 'mute' }, 'Type the price to see which items it can be.'));
      } else {
        var hits = [];
        groups.forEach(function (g) {
          var variants = [];
          if (mode.value === 'buy') {
            variants.push([NH.buyPrice(g.base, { cha: s.cha, sucker: s.sucker }) * q, 'at the normal price']);
            variants.push([NH.buyPrice(g.base, { cha: s.cha, sucker: s.sucker, surcharge: true }) * q, 'with the 1-in-4 markup on unidentified items']);
          } else {
            variants.push([NH.sellPrice(g.base * q, { sucker: s.sucker }), 'at a normal shopkeeper']);
            variants.push([NH.sellPrice(g.base * q, { sucker: s.sucker, lowball: true }), 'at a shopkeeper who underpays for unidentified items']);
          }
          variants.forEach(function (v) { if (v[0] === p && !hits.some(function (x) { return x.g === g; })) hits.push({ g: g, how: v[1] }); });
        });
        if (c === 'armor') {
          groups.forEach(function (g) {
            for (var k = 1; k <= 3; k++) {
              var b = g.base + 10 * k, v = mode.value === 'buy'
                ? [NH.buyPrice(b, { cha: s.cha, sucker: s.sucker }) * q, NH.buyPrice(b, { cha: s.cha, sucker: s.sucker, surcharge: true }) * q]
                : [NH.sellPrice(b * q, { sucker: s.sucker }), NH.sellPrice(b * q, { sucker: s.sucker, lowball: true })];
              if (v.indexOf(p) >= 0 && !hits.some(function (x) { return x.g === g; })) hits.push({ g: g, how: 'if it is enchanted +' + k });
            }
          });
        }
        if (!hits.length) {
          out.appendChild(h('p', null, 'No ' + CLASS_LABEL[c].toLowerCase() + ' match ' + p + ' with these settings.'));
        } else {
          hits.forEach(function (x) {
            out.appendChild(h('div', { class: 'match' }, [
              h('div', null, [h('b', null, 'Base ' + x.g.base), ' ', h('span', { class: 'mute' }, x.how)]),
              x.g.water ? h('span', { class: 'chips' }, h('span', { class: 'chip' }, 'water (uncursed)')) : chips(x.g.items)
            ]));
          });
          if (hits.length > 1) out.appendChild(h('p', { class: 'mute' }, mode.value === 'sell'
            ? 'Two groups fit. A shopkeeper either always offers the lower price or never does.'
            : 'Two groups fit. The one-third markup is fixed per item. Another item of the same kind can differ.'));
        }
      }
      // reference table for these settings
      table.textContent = '';
      table.appendChild(NH.table({
        sort: { k: 'base', dir: 1 },
        rows: groups,
        cols: [
          { k: 'base', label: 'Base', num: true },
          { k: 'buy', label: 'Buy', num: true, get: function (g) { return NH.buyPrice(g.base, { cha: s.cha, sucker: s.sucker }); } },
          { k: 'buy2', label: 'Buy, marked up', num: true, get: function (g) { return NH.buyPrice(g.base, { cha: s.cha, sucker: s.sucker, surcharge: true }); } },
          { k: 'sell', label: 'Sell', num: true, get: function (g) { return NH.sellPrice(g.base, { sucker: s.sucker }); } },
          { k: 'sell2', label: 'Sell, underpaid', num: true, get: function (g) { return NH.sellPrice(g.base, { sucker: s.sucker, lowball: true }); } },
          { k: 'items', label: CLASS_LABEL[c], sort: false, html: function (g) { return g.water ? h('span', { class: 'chips' }, h('span', { class: 'chip' }, 'water (uncursed)')) : chips(g.items, { pct: g.items.length <= 12 }); } }
        ]
      }));
    }
    run();
  }

  // -------------------------------------------------------- per-class table --
  /* What the item does and where that comes from, shown under its row. */
  /* What the game prints when you try an unknown item of each class. */
  var TELL = {
    potion: { label: 'Drink', src: NH.potionDrink.src, of: function (o) { return NH.potionDrink[o.name]; } },
    scroll: { label: 'Read', src: NH.scrollRead.src, of: function (o) { return NH.scrollRead[o.name]; } },
    wand: { label: 'Engrave', src: NH.wandEngrave.src, of: function (o) {
      var e = NH.wandEngrave[o.name];
      return e && { msg: e.msg, what: e.what.replace('Unique message.', '').trim() };
    } },
    ring: { label: 'Drop in a sink', src: NH.ringSink.src, of: function (o) { var m = NH.ringSink[o.name]; return m && { msg: m }; } }
  };
  function tellLine(o) {
    var tell = TELL[o.cls], t = tell && tell.of(o);
    if (!t) return null;
    var parts = [h('span', { class: 'tell-k' }, tell.label + ':')];
    if (t.msg) parts.push(' ', h('span', { class: 'msg' }, t.msg));
    if (t.what) parts.push(' ' + t.what);
    if (t.none) parts.push(' ' + t.noneWhen + ': ', h('span', { class: 'msg' }, t.none));
    return h('p', { class: 'tell' }, parts);
  }
  function tellText(o) {
    var tell = TELL[o.cls], t = tell && tell.of(o);
    return t ? (t.msg || '') + ' ' + (t.none || '') : '';
  }
  function noteBelow(o) {
    var n = NH.note(o), tell = tellLine(o);
    if (!n && !tell) return null;
    return h('div', null, [tell, n && NH.factList(n.note), NH.objectSources(o, n)]);
  }
  /* The item's name with its tile.  Shuffled looks show their class's plain tile. */
  function nameCol(label) {
    return { k: 'name', label: label || 'Name', cls: 'name', get: function (o) { return o.name; },
      html: function (o) { return h('span', { class: 'itemname' }, [NH.tile(NH.itemTile(o), 24), o.name]); } };
  }
  function chanceCol(items) {
    var total = items.reduce(function (s, o) { return s + (o.prob || 0); }, 0);
    return { k: 'prob', label: 'How common', num: true, get: function (o) { return o.prob || 0; },
      html: function (o) { return o.prob ? NH.pct(100 * o.prob / total) : '<span class="mute">never random</span>'; } };
  }
  var DIR = { nodir: 'no direction', immediate: 'beam', ray: 'ray' };
  var COLS = {
    scroll: function (it) { return [nameCol('Scroll'), { k: 'cost', label: 'Base', num: true }, chanceCol(it),
      { k: 'ink', label: 'Marker ink', num: true, get: function (o) { return NH.ink(o); } }]; },
    potion: function (it) { return [nameCol('Potion'), { k: 'cost', label: 'Base', num: true }, chanceCol(it)]; },
    ring: function () { return [nameCol('Ring'), { k: 'cost', label: 'Base', num: true },
      { k: 'charged', label: 'Has +/−', get: function (o) { return o.charged ? 'yes' : ''; } }]; },
    wand: function (it) { return [nameCol('Wand'), { k: 'cost', label: 'Base', num: true }, chanceCol(it),
      { k: 'dir', label: 'Zap type', get: function (o) { return DIR[o.dir] || ''; } }]; },
    spellbook: function (it) { return [nameCol('Spell'), { k: 'level', label: 'Level', num: true, get: function (o) { return o.level || 0; }, html: function (o) { return o.level || '–'; } },
      { k: 'cost', label: 'Base', num: true }, { k: 'school', label: 'School', get: function (o) { return o.school === 'none' ? '' : (o.school || ''); } },
      chanceCol(it), { k: 'ink', label: 'Marker ink', num: true, get: function (o) { return NH.ink(o); } }]; },
    amulet: function (it) { return [nameCol('Amulet'), { k: 'cost', label: 'Base', num: true }, chanceCol(it)]; },
    armor: function (it) { return [nameCol('Armor'), { k: 'desc', label: 'Unidentified look', cls: 'app', get: function (o) { return o.kn === 0 ? o.desc : ''; } },
      { k: 'slot', label: 'Slot' }, { k: 'ac', label: 'AC', num: true }, { k: 'mc', label: 'MC', num: true }, { k: 'wt', label: 'Weight', num: true },
      { k: 'cost', label: 'Base', num: true }]; },
    tool: function (it) { return [nameCol('Tool'), { k: 'desc', label: 'Unidentified look', cls: 'app', get: function (o) { return o.kn === 0 ? o.desc : ''; } },
      { k: 'wt', label: 'Weight', num: true }, { k: 'cost', label: 'Base', num: true }, chanceCol(it)]; },
    weapon: function (it) { return [nameCol('Weapon'), { k: 'desc', label: 'Unidentified look', cls: 'app', get: function (o) { return o.kn === 0 ? o.desc : ''; } },
      { k: 'skill', label: 'Skill' }, { k: 'sdam', label: 'Damage (small / large)', num: true, html: function (o) { return 'd' + o.sdam + ' / d' + o.ldam; } },
      { k: 'hit', label: 'To-hit', num: true, html: function (o) { return o.hit ? (o.hit > 0 ? '+' : '') + o.hit : ''; } },
      { k: 'big', label: 'Hands', get: function (o) { return o.big ? 'two' : ''; } },
      { k: 'wt', label: 'Weight', num: true }, { k: 'cost', label: 'Base', num: true }, { k: 'mat', label: 'Made of' }]; },
    food: function (it) { return [nameCol('Food'), { k: 'nutr', label: 'Nutrition', num: true }, { k: 'delay', label: 'Turns to eat', num: true },
      { k: 'np', label: 'Per weight', num: true, get: function (o) { return o.wt ? Math.round(10 * o.nutr / o.wt) / 10 : 0; } },
      { k: 'wt', label: 'Weight', num: true }, { k: 'cost', label: 'Base', num: true }, chanceCol(it)]; },
    gem: function (it) { return [nameCol('Stone'), { k: 'desc', label: 'Looks like', cls: 'app', get: function (o) { return o.desc || ''; } },
      { k: 'cost', label: 'Base', num: true }, { k: 'mohs', label: 'Hardness', num: true },
      { k: 'wt', label: 'Weight', num: true }, chanceCol(it)]; }
  };

  function mountItems(el) {
    var cls = el.getAttribute('data-cls'), items = NH.itemsOf(cls);
    var q = h('input', { type: 'search', placeholder: 'Filter ' + CLASS_LABEL[cls].toLowerCase(), 'aria-label': 'Filter' });
    var t = NH.table({
      sort: { k: el.getAttribute('data-sort') || 'cost', dir: el.getAttribute('data-dir') === 'desc' ? -1 : 1 }, rows: items, cols: COLS[cls](items),
      rowAttrs: function (o) { return { id: NH.slug(o.name) }; },
      below: cls === 'weapon' ? null : noteBelow
    });
    q.addEventListener('input', function () {
      var s = q.value.trim().toLowerCase();
      t.setRows(items.filter(function (o) {
        return !s || (o.name + ' ' + (o.desc || '') + ' ' + (o.slot || '') + ' ' + (o.school || '') + ' ' + NH.noteText(o) + ' ' + tellText(o)).toLowerCase().indexOf(s) >= 0;
      }));
    });
    el.appendChild(h('div', { class: 'filterbar' }, q));
    el.appendChild(t);
    if (TELL[cls]) el.appendChild(NH.sources(TELL[cls].src));
  }

  // ----------------------------------------------------------- wand engrave --
  function mountEngrave(el) {
    var wands = NH.itemsOf('wand'), E = NH.wandEngrave, by = {};
    wands.forEach(function (o) {
      var e = E[o.name] || {}, key = e.auto ? 'auto' : (e.group || o.name);
      (by[key] = by[key] || { key: key, e: e, items: [] }).items.push(o);
    });
    var order = ['auto', 'vanish', 'needs', 'stop', 'nothing'];
    var rows = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) {
      var i = order.indexOf(a.key), j = order.indexOf(b.key);
      return (i < 0 ? 2.5 : i) - (j < 0 ? 2.5 : j);
    });
    var tb = h('tbody');
    rows.forEach(function (r) {
      var see;
      if (r.key === 'auto') see = h('span', null, ['The game tells you: ', h('span', { class: 'msg' }, 'This is a wand of digging!'), ' or an obvious effect']);
      else if (r.key === 'nothing') see = h('span', null, 'Nothing special. You are just asked what to write.');
      else if (r.key === 'needs') see = h('span', null, 'The engraving already there turns into different words');
      else see = h('span', { class: 'msg' }, r.e.msg);
      var what = r.key === 'auto' ? 'Identified on the spot.' : r.key === 'vanish' ? 'One of three. Only happens if there was an engraving on the square.' :
        r.key === 'nothing' ? 'One of ' + r.items.length + '. Narrow it down by price.' : r.e.what;
      tb.appendChild(h('tr', null, [h('td', null, see), h('td', null, chips(r.items, { pct: r.key !== 'auto' })), h('td', null, what)]));
    });
    el.appendChild(h('div', { class: 'table-wrap' }, h('table', null, [
      h('thead', null, h('tr', null, [h('th', null, 'What you see'), h('th', null, 'Wand'), h('th', null, 'So')])), tb])));
    el.appendChild(NH.sources(NH.wandEngrave.src));
  }

  // -------------------------------------------------------------- ring sink --
  function mountSink(el) {
    var rings = NH.itemsOf('ring');
    var t = NH.table({
      sort: { k: 'msg', dir: 1 }, rows: rings,
      cols: [{ k: 'msg', label: 'Message', get: function (o) { return NH.ringSink[o.name] || ''; },
        html: function (o) { return '<span class="msg">' + esc(NH.ringSink[o.name] || '') + '</span>'; } },
        { k: 'name', label: 'Ring', cls: 'name' }]
    });
    var q = h('input', { type: 'search', placeholder: 'Type a word from the message', 'aria-label': 'Filter sink messages' });
    q.addEventListener('input', function () {
      var s = q.value.trim().toLowerCase();
      t.setRows(rings.filter(function (o) { return !s || ((NH.ringSink[o.name] || '') + ' ' + o.name).toLowerCase().indexOf(s) >= 0; }));
    });
    el.appendChild(h('div', { class: 'filterbar' }, q));
    el.appendChild(t);
    el.appendChild(NH.sources(NH.ringSink.src));
  }

  // ---------------------------------------------------- armor / tool groups --
  var GROUP_LABEL = { helmet: 'Helmets', gloves: 'Gloves', cloak: 'Cloaks', boots: 'Boots' };
  var CLASS_GROUPS = { armor: ['helmet', 'cloak', 'gloves', 'boots'] };
  function mountShuffled(el) {
    var cls = el.getAttribute('data-cls');
    (CLASS_GROUPS[cls] || []).forEach(function (grp) {
      var items = NH.objects.filter(function (o) { return o.shuf === grp && o.name; });
      el.appendChild(h('h3', null, GROUP_LABEL[grp]));
      el.appendChild(h('p', { class: 'mute' }, 'Possible looks: ' + items.map(function (o) { return o.desc; }).sort().join(', ') + '.'));
      el.appendChild(NH.table({ sort: { k: 'cost', dir: 1 }, rows: items,
        cols: [nameCol('Item'), { k: 'cost', label: 'Base', num: true }, { k: 'ac', label: 'AC', num: true }, { k: 'wt', label: 'Weight', num: true },
          chanceCol(items)],
        rowAttrs: function (o) { return { id: 'g-' + NH.slug(o.name) }; } }));
    });
  }
  function mountLookalikes(el) {
    var cls = el.getAttribute('data-cls'), by = {};
    NH.itemsOf(cls).forEach(function (o) { if (o.desc && o.kn === 0 && !o.shuf && !o.unique) (by[o.desc] = by[o.desc] || []).push(o); });
    var rows = [];
    Object.keys(by).sort().forEach(function (d) {
      if (by[d].length < 2) return;
      by[d].sort(function (a, b) { return a.cost - b.cost; }).forEach(function (o, i) { rows.push({ d: d, o: o, first: i === 0, n: by[d].length }); });
    });
    var tb = h('tbody');
    rows.forEach(function (r) {
      var n = NH.note(r.o);
      tb.appendChild(h('tr', null, [
        r.first ? h('td', { class: 'app', rowspan: r.n }, r.d) : null,
        h('td', { class: 'name' }, r.o.name), h('td', { class: 'num' }, r.o.cost), h('td', { class: 'num' }, r.o.wt),
        h('td', null, [n ? NH.factList(n.note) : null, NH.objectSources(r.o, n)])]));
    });
    el.appendChild(h('div', { class: 'table-wrap' }, h('table', null, [
      h('thead', null, h('tr', null, [h('th', null, 'Looks like'), h('th', null, 'Could be'), h('th', { class: 'num' }, 'Base'),
        h('th', { class: 'num' }, 'Weight'), h('th', null, 'How to tell')])), tb])));
  }

  // ------------------------------------------------------------------- gems --
  function mountGems(el) {
    var gems = NH.objects.filter(function (o) { return o.cls === 'gem' && o.desc && o.desc !== 'gray'; }), by = {};
    gems.forEach(function (o) { (by[o.desc] = by[o.desc] || []).push(o); });
    var tb = h('tbody');
    Object.keys(by).sort().forEach(function (col) {
      var real = by[col].filter(function (o) { return o.mat !== 'glass'; }).sort(function (a, b) { return b.cost - a.cost; });
      var tot = by[col].reduce(function (s, o) { return s + o.prob; }, 0);
      var glass = by[col].filter(function (o) { return o.mat === 'glass'; })[0];
      tb.appendChild(h('tr', null, [
        h('td', { class: 'name' }, col),
        h('td', null, h('span', { class: 'chips' }, real.map(function (o) {
          return h('span', { class: 'chip' + (o.mohs >= 8 ? ' good' : '') }, [o.name, h('small', { class: 'mute' }, o.cost + ' zm' + (o.mohs >= 8 ? ', hard' : ''))]);
        }))),
        h('td', { class: 'num' }, glass ? NH.pct(100 * glass.prob / tot) : '0%')
      ]));
    });
    el.appendChild(h('div', { class: 'table-wrap' }, h('table', null, [
      h('thead', null, h('tr', null, [h('th', null, 'Colour'), h('th', null, 'Real gems of that colour'), h('th', { class: 'num' }, 'Chance it is glass')])), tb])));
  }

  // -------------------------------------------------------------- all items --
  function mountAll(el) {
    var classes = ['weapon', 'armor', 'ring', 'amulet', 'tool', 'food', 'potion', 'scroll', 'spellbook', 'wand', 'gem', 'coin', 'rock', 'ball', 'chain'];
    var items = NH.objects.filter(function (o) { return o.name && !o.extra_label && classes.indexOf(o.cls) >= 0 && o.sn !== 'SCR_MAIL'; });
    function stats(o) {
      if (o.cls === 'weapon' || o.weptool) return 'd' + o.sdam + ' / d' + o.ldam + (o.hit ? ', to-hit ' + (o.hit > 0 ? '+' : '') + o.hit : '') + (o.big ? ', two-handed' : '') + (o.skill ? ' — ' + o.skill : '');
      if (o.cls === 'armor') return o.slot + ', AC ' + o.ac + (o.mc ? ', MC ' + o.mc : '');
      if (o.cls === 'food') return o.nutr + ' nutrition' + (o.delay > 1 ? ', ' + o.delay + ' turns to eat' : '');
      if (o.cls === 'spellbook' && o.level) return 'level ' + o.level + ' ' + o.school;
      if (o.cls === 'gem' && o.mohs) return 'hardness ' + o.mohs;
      if (o.cls === 'wand') return DIR[o.dir] || '';
      return '';
    }
    var sel = h('select', { 'aria-label': 'Class' }, [h('option', { value: '' }, 'Every class')].concat(classes.map(function (c) { return h('option', { value: c }, CLASS_LABEL[c]); })));
    var q = h('input', { type: 'search', placeholder: 'Filter by name, look or skill', 'aria-label': 'Filter' });
    var t = NH.table({
      sort: { k: 'name', dir: 1 }, rows: items,
      rowAttrs: function (o) { return { id: NH.slug(o.name) }; },
      cols: [
        { k: 'name', label: 'Item', cls: 'name', html: function (o) {
          return h('span', { class: 'itemname' }, [NH.tile(NH.itemTile(o), 32), NH.CLASS[o.cls] ? h('a', { href: NH.itemHref(o) }, o.name) : o.name]); } },
        { k: 'cls', label: 'Class' },
        { k: 'desc', label: 'Unidentified look', cls: 'app', get: function (o) { return o.kn === 0 && !o.shuf ? (o.desc || '') : (o.shuf ? 'random' : ''); } },
        { k: 'wt', label: 'Weight', num: true }, { k: 'cost', label: 'Base', num: true },
        { k: 'stats', label: 'Stats (small / large damage for weapons)', sort: false, get: stats },
        { k: 'mat', label: 'Made of' }
      ]
    });
    function apply() {
      var s = q.value.trim().toLowerCase(), c = sel.value;
      t.setRows(items.filter(function (o) {
        return (!c || o.cls === c) && (!s || (o.name + ' ' + (o.desc || '') + ' ' + (o.skill || '') + ' ' + (o.mat || '') + ' ' + (o.slot || '')).toLowerCase().indexOf(s) >= 0);
      }));
    }
    q.addEventListener('input', apply); sel.addEventListener('change', apply);
    el.appendChild(h('div', { class: 'filterbar' }, [sel, q]));
    el.appendChild(t);
  }

  // -------------------------------------------------- spellbook reading odds --
  function mountRead(el) {
    var intl = h('input', { type: 'number', min: 3, max: 25, value: 10, 'aria-label': 'Intelligence', oninput: run });
    var xl = h('input', { type: 'number', min: 1, max: 30, value: 1, 'aria-label': 'Experience level', oninput: run });
    var lens = h('input', { type: 'checkbox', onchange: run });
    var out = h('div', { class: 'out' });
    el.appendChild(h('div', { class: 'panel calc' }, [h('h3', null, 'Will an uncursed book backfire?'),
      h('div', { class: 'row' }, [h('label', null, ['Intelligence', intl]), h('label', null, ['Experience level', xl]), h('label', null, [lens, 'Wearing lenses'])]), out,
      NH.sources('Spellbook · src/spell.c study_book()')]));
    function run() {
      var base = (+intl.value || 0) + 4 + Math.floor((+xl.value || 1) / 2) + (lens.checked ? 2 : 0);
      var tb = h('tbody');
      for (var lv = 1; lv <= 7; lv++) {
        var ability = base - 2 * lv, fail = Math.max(0, Math.min(100, (20 - ability) * 5));
        tb.appendChild(h('tr', null, [h('td', { class: 'num' }, lv), h('td', { class: 'num' }, lv * 100),
          h('td', { class: 'num' }, fail + '%'),
          h('td', { html: fail === 0 ? '<span class="tag good">safe</span>' : fail <= 20 ? '<span class="tag care">risky</span>' : '<span class="tag bad">leave it</span>' })]));
      }
      out.textContent = '';
      out.appendChild(h('table', { style: 'max-width:26rem' }, [h('thead', null, h('tr', null, [h('th', { class: 'num' }, 'Level'), h('th', { class: 'num' }, 'Base price'), h('th', { class: 'num' }, 'Chance to backfire'), h('th', null, '')])), tb]));
    }
    run();
  }

  var UI = { calc: mountCalc, items: mountItems, engrave: mountEngrave, sink: mountSink, shuffled: mountShuffled,
    lookalikes: mountLookalikes, gems: mountGems, all: mountAll, read: mountRead };
  Object.keys(UI).forEach(function (k) { NH.widgets[k] = UI[k]; });
  NH.priceSettings = settingsControls;
})();

/* The Identify and Items pages: a row of class buttons over one class's
   section from pages/identify.js or pages/items.js. */
(function () {
  'use strict';
  var NH = window.NH, h = NH.h;
  var ID_TABS = [{ k: 'price', g: '$', c: 'yellow', t: 'Any item' }, { k: 'discoveries', g: '\\', c: 'yellow', t: 'Discoveries' }].concat(['scroll', 'potion', 'ring', 'wand', 'spellbook', 'amulet', 'armor', 'tool', 'gem']
    .map(function (k) { return NH.CLASS[k]; }));
  var ITEM_TABS = [{ k: 'all', g: '*', c: 'gray', t: 'All' }].concat(NH.CLASSES);

  function page(view, opts, cls) {
    var tab = opts.tabs.filter(function (t) { return t.k === cls; })[0];
    if (!tab) { cls = NH.store.get(opts.key, opts.tabs[0].k); tab = opts.tabs.filter(function (t) { return t.k === cls; })[0] || opts.tabs[0]; }
    NH.store.set(opts.key, tab.k);
    var content = NH.content[opts.base + '/' + tab.k];
    NH.setTitle(opts.title + (tab.k === opts.tabs[0].k ? '' : ': ' + tab.t));
    view.appendChild(h('h1', null, [h('span', { class: 'g c-' + opts.c, 'aria-hidden': 'true' }, opts.g), opts.title]));
    view.appendChild(h('nav', { class: 'tabs', 'aria-label': opts.title + ' sections' }, opts.tabs.map(function (t) {
      return h('a', { href: '#/' + opts.base + '/' + t.k, 'aria-current': t.k === tab.k ? 'page' : null }, [
        h('span', { class: 'g c-' + t.c, 'aria-hidden': 'true' }, t.g), t.t]);
    })));
    view.appendChild(NH.prose(content ? content.html : ''));
  }
  NH.route('identify/:cls?', function (view, p) {
    page(view, { key: 'nethack-helper.identify.tab', base: 'identify', title: 'Identify', g: '?', c: 'white', tabs: ID_TABS }, p.cls);
  });
  NH.route('items/:cls?', function (view, p) {
    page(view, { key: 'nethack-helper.items.tab', base: 'items', title: 'Items', g: ')', c: 'cyan', tabs: ITEM_TABS }, p.cls);
  });
})();
