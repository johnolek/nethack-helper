/* NetHack helper — the Discoveries tab of Identify: paste the game's
   discoveries list and see what each unidentified line can still be. */
(function () {
  'use strict';
  var NH = window.NH, h = NH.h;

  // Cleared when the page reloads
  var pasted = '';

  var HEADINGS = ['Weapons', 'Armor', 'Rings', 'Amulets', 'Tools', 'Comestibles', 'Potions', 'Scrolls', 'Spellbooks',
    'Wands', 'Coins', 'Gems/Stones', 'Boulders/Statues', 'Iron balls', 'Chains', 'Venoms',
    'Unique items or Relics', 'Artifacts', 'Discovered items'];

  // An unidentified piece of glass is priced as one of two gems, from get_cost() in src/shk.c
  var GLASS_PRICED_AS = { white: ['diamond', 'opal'], blue: ['sapphire', 'aquamarine'], red: ['ruby', 'jasper'],
    'yellowish brown': ['amber', 'topaz'], orange: ['jacinth', 'agate'], yellow: ['citrine', 'chrysoberyl'],
    black: ['black opal', 'jet'], green: ['emerald', 'jade'], violet: ['amethyst', 'fluorite'] };

  /* What using the type does to you while you don't know what it is, uncursed.
     An unlisted type is good when it is magical or a real gem.
     Every other unlisted type is neutral. */
  var BAD = {
    scroll: ['destroy armor', 'create monster', 'amnesia', 'fire', 'punishment'],
    potion: ['confusion', 'blindness', 'paralysis', 'hallucination', 'sleeping', 'sickness', 'acid', 'booze'],
    ring: ['hunger', 'aggravate monster', 'teleportation', 'polymorph'],
    wand: ['create monster'],
    amulet: ['amulet of strangulation', 'amulet of restful sleep'],
    armor: ['gauntlets of fumbling', 'fumble boots', 'levitation boots', 'helm of opposite alignment', 'dunce cap'],
    gem: ['loadstone']
  };
  var NEUTRAL = {
    scroll: ['light', 'gold detection', 'food detection', 'teleportation'],
    potion: ['levitation', 'polymorph', 'invisibility', 'monster detection', 'object detection'],
    ring: ['adornment', 'levitation', 'invisibility', 'protection from shape changers'],
    wand: ['light', 'opening', 'locking', 'probing', 'undead turning', 'secret door detection', 'make invisible', 'stasis'],
    amulet: ['amulet of change', 'amulet of unchanging'],
    gem: ['touchstone']
  };
  var LEANS = [{ k: 'good', t: 'Good' }, { k: 'neutral', t: 'Neutral' }, { k: 'bad', t: 'Bad' }];
  function lean(o) {
    if ((BAD[o.cls] || []).indexOf(o.name) >= 0) return 'bad';
    if ((NEUTRAL[o.cls] || []).indexOf(o.name) >= 0) return 'neutral';
    return o.magic || (o.cls === 'gem' && o.mat === 'gemstone') ? 'good' : 'neutral';
  }

  // ------------------------------------------------------- names of a type --
  // Mirrors obj_typename() in src/objnam.c
  function namePrefix(o) {
    if (o.cls === 'armor' && (o.slot === 'gloves' || o.slot === 'boots')) return 'pair of ';
    if (/dragon scales$/.test(o.name)) return 'set of ';
    return '';
  }
  function look(o) { return o.desc ? ' (' + o.desc + ')' : ''; }
  function unidentifiedName(o) {
    var c = o.cls;
    if (c === 'spellbook') return (o.name === 'novel' ? 'book' : 'spellbook') + look(o);
    if (c === 'potion' || c === 'scroll' || c === 'wand' || c === 'ring' || c === 'amulet') return c + look(o);
    var gem = c === 'gem' ? (o.mat === 'mineral' ? ' stone' : ' gem') : '';
    return namePrefix(o) + (o.desc || o.name) + gem;
  }
  // The look in brackets is left off because a shuffled look differs from game to game
  function identifiedNames(o) {
    var c = o.cls;
    if (c === 'spellbook') return [(o.unique || o.name === 'novel' ? '' : 'spellbook of ') + o.name];
    if (c === 'potion' || c === 'scroll' || c === 'wand' || c === 'ring') return [c + ' of ' + o.name];
    if (c === 'gem') return [o.name, o.name + ' stone'];
    return [namePrefix(o) + o.name];
  }

  var index = null;
  function nameIndex() {
    if (index) return index;
    index = { identified: {}, unidentified: {} };
    (NH.objects || []).forEach(function (o) {
      if (o.cls === 'coin' || o.sn === 'SCR_MAIL') return;
      if (o.name) identifiedNames(o).forEach(function (n) { index.identified[n] = o; });
      if (!o.desc) return;
      var u = unidentifiedName(o);
      (index.unidentified[u] = index.unidentified[u] || []).push(o);
    });
    return index;
  }

  // ---------------------------------------------------------- reading lines --
  function quoteRange(text, word) {
    var m = new RegExp(word + ' (\\d+)(?:-(\\d+))?').exec(text);
    return m ? { min: +m[1], max: +(m[2] || m[1]) } : null;
  }
  /* One line of the list: "* " marks a type you know without having seen one,
     " called x" is your own name for it, " [x]" is the plain name a Samurai
     is shown beside the Japanese one. */
  function readLine(raw) {
    var text = raw.replace(/^\s*\*?\s*/, '').replace(/\s+$/, '');
    if (!text || /^Discoveries,/.test(text) || HEADINGS.indexOf(text) >= 0) return null;
    var line = { text: text, buy: null, sell: null, known: null, looks: null };
    var quote = /\s*\{([^}]*)\}$/.exec(text);
    if (quote) {
      line.text = text = text.slice(0, quote.index);
      line.buy = quoteRange(quote[1], 'buy');
      line.sell = quoteRange(quote[1], 'sell');
    }
    var name = text.replace(/\S+ \[([^\]]+)\]/, '$1').replace(/ called .*?(?=( \([^()]*\))?$)/, '');
    var idx = nameIndex();
    var withoutLook = name.replace(/ \([^()]*\)$/, '');
    if (idx.unidentified[name]) line.looks = idx.unidentified[name];
    else if (idx.identified[withoutLook]) line.known = idx.identified[withoutLook];
    return line;
  }
  /* Every type the look can belong to.  A shuffled look can be anything in
     its shuffle group.  A fixed look belongs to the types that list it. */
  function typesBehind(looks) {
    var shuffled = looks.filter(function (o) { return o.shuf; })[0];
    if (!shuffled) return looks.filter(function (o) { return o.name; });
    return NH.itemsOf(shuffled.cls).filter(function (o) { return o.shuf === shuffled.shuf; });
  }

  // ----------------------------------------------------------------- prices --
  function isGlass(o) { return o.cls === 'gem' && o.mat === 'glass'; }
  function basePrices(o) {
    if (o.sn === 'POT_WATER') return [o.cost, 0];
    // getprice() adds 10 for each point of enchantment
    if (o.cls === 'armor' || o.cls === 'weapon') return [o.cost, o.cost + 10, o.cost + 20, o.cost + 30];
    return [o.cost];
  }
  function buyPrices(o, s) {
    var out = [];
    if (isGlass(o)) {
      var pricedAs = GLASS_PRICED_AS[o.desc] || [];
      NH.itemsOf('gem').forEach(function (gem) {
        if (pricedAs.indexOf(gem.name) >= 0) out.push(NH.buyPrice(gem.cost, { cha: s.cha, sucker: s.sucker }));
      });
      return out;
    }
    basePrices(o).forEach(function (base) {
      out.push(NH.buyPrice(base, { cha: s.cha, sucker: s.sucker }));
      out.push(NH.buyPrice(base, { cha: s.cha, sucker: s.sucker, surcharge: true }));
    });
    return out;
  }
  // set_cost() offers a few zorkmids for any gem it thinks you can't tell from glass
  function sellSaysNothing(o) { return o.cls === 'gem' && o.mat !== 'mineral'; }
  /* The list holds the offer for a whole stack divided by its size, rounded
     down, so each price is given both rounded as for one item and rounded down. */
  function sellPrices(o, s) {
    var out = [];
    basePrices(o).forEach(function (base) {
      if (base < 1) return;
      var divisor = s.sucker ? 3 : 2;
      out.push(NH.sellPrice(base, { sucker: s.sucker }), Math.floor(base / divisor));
      if (o.cls === 'gem') return;
      out.push(NH.sellPrice(base, { sucker: s.sucker, lowball: true }), Math.floor(base * 3 / (divisor * 4)));
    });
    return out;
  }
  // Hunger, enchantment and burnt candles move the buy price of the other classes
  function charismaAlonePrices(o) {
    return ['scroll', 'potion', 'ring', 'wand', 'spellbook', 'amulet'].indexOf(o.cls) >= 0 && o.sn !== 'POT_WATER';
  }
  function inAll(prices, values) {
    return values.every(function (v) { return prices.indexOf(v) >= 0; });
  }
  function fits(o, line, s, use) {
    if (use.buy && line.buy && !inAll(buyPrices(o, s), [line.buy.min, line.buy.max])) return false;
    if (!line.sell || sellSaysNothing(o)) return true;
    var sell = (use.sellMax ? [line.sell.max] : []).concat(use.sellMin ? [line.sell.min] : []);
    return inAll(sellPrices(o, s), sell);
  }
  /* Narrow by every price, then drop the prices least likely to be the plain
     formula until something fits: a shopkeeper short of gold or paying in
     credit offers less than set_cost() works out. */
  var ATTEMPTS = [
    { use: { buy: true, sellMax: true, sellMin: true }, note: null },
    { use: { buy: true, sellMax: true }, note: 'lowSell' },
    { use: { buy: true }, note: 'noSell' },
    { use: {}, note: 'nothing' }
  ];
  function narrowByPrice(row, s) {
    for (var i = 0; i < ATTEMPTS.length; i++) {
      var left = row.types.filter(function (o) { return fits(o, row.line, s, ATTEMPTS[i].use); });
      if (left.length) { row.types = left; row.note = ATTEMPTS[i].note; return; }
    }
  }
  /* Each line is a different type, so a line with one answer left takes that
     answer away from every other line. */
  function narrowByEachOther(rows) {
    var changed = true;
    while (changed) {
      changed = false;
      rows.forEach(function (sure) {
        if (sure.types.length !== 1) return;
        rows.forEach(function (row) {
          if (row === sure || row.types.length < 2 || row.types.indexOf(sure.types[0]) < 0) return;
          row.types = row.types.filter(function (o) { return o !== sure.types[0]; });
          changed = true;
        });
      });
    }
  }
  function work(text, s) {
    var lines = text.split('\n').map(readLine).filter(Boolean);
    var known = lines.filter(function (l) { return l.known; });
    var knownTypes = known.map(function (l) { return l.known; });
    var rows = lines.filter(function (l) { return l.looks; }).map(function (l) {
      var types = typesBehind(l.looks).filter(function (o) { return knownTypes.indexOf(o) < 0; });
      return { line: l, types: types, note: null };
    });
    rows.forEach(function (row) { if (row.types.length > 1) narrowByPrice(row, s); });
    narrowByEachOther(rows);
    return {
      rows: rows.filter(function (row) { return (row.line.buy || row.line.sell) && typesBehind(row.line.looks).length > 1; }),
      known: known,
      misfits: known.filter(function (l) { return charismaAlonePrices(l.known) && !fits(l.known, l, s, { buy: true }); }),
      unread: lines.filter(function (l) { return !l.known && !l.looks; })
    };
  }

  // ----------------------------------------------------------------- output --
  function rangeText(word, r) { return r ? word + ' ' + r.min + (r.max > r.min ? '-' + r.max : '') : null; }
  function quoteText(line) {
    return [rangeText('buy', line.buy), rangeText('sell', line.sell)].filter(Boolean).join(' ');
  }
  var NOTES = {
    lowSell: 'The lowest sell price fits none of these, so it was left out.',
    noSell: 'The sell price fits none of these, so it was left out.',
    nothing: 'These prices fit none of these, so they were left out.'
  };
  function chance(types) { return types.reduce(function (sum, o) { return sum + (o.prob || 0); }, 0); }
  function leanGroup(l, row) {
    var types = row.types.filter(function (o) { return lean(o) === l.k; });
    var all = chance(row.types);
    if (!types.length) return null;
    return h('div', { class: 'lean ' + l.k }, [
      h('span', { class: 'lean-head' }, l.t + (all && types.length < row.types.length ? ' ' + NH.pct(100 * chance(types) / all) : '')),
      h('span', { class: 'chips' }, types.map(function (o) {
        return h('a', { class: 'chip', href: NH.itemHref(o), title: NH.noteText(o) }, [
          o.name, all && row.types.length > 1 ? h('small', null, NH.pct(100 * (o.prob || 0) / all)) : null]);
      }))
    ]);
  }
  function resultRow(row) {
    return h('tr', null, [
      h('td', { class: 'game' }, row.line.text),
      h('td', { class: 'game' }, quoteText(row.line)),
      h('td', null, LEANS.map(function (l) { return leanGroup(l, row); }).concat(
        row.note ? h('div', { class: 'mute' }, NOTES[row.note]) : null))
    ]);
  }

  NH.widgets.discoveries = function (el) {
    var box = h('textarea', { class: 'paste', rows: 10, spellcheck: 'false', 'aria-label': 'Discoveries list',
      placeholder: 'Paste the list from \\ here', oninput: function () { pasted = box.value; run(); } });
    box.value = pasted;
    var set = NH.priceSettings(run);
    var out = h('div', { class: 'out' });
    el.appendChild(h('div', { class: 'panel calc' }, [
      h('h3', null, 'What have you discovered?'),
      box,
      h('div', { class: 'row' }, set.nodes),
      out,
      NH.sources('src/o_init.c dodiscovered() · src/objnam.c obj_typename() · src/shk.c record_price_quote() · src/shk.c get_cost() · src/shk.c set_cost()')
    ]));
    document.addEventListener('nh:calc', function sync() {
      if (!el.isConnected) { document.removeEventListener('nh:calc', sync); return; }
      set.sync(); run();
    });

    function run() {
      out.textContent = '';
      if (!box.value.trim()) return;
      var r = work(box.value, set.read());
      if (!r.rows.length && !r.known.length) {
        out.appendChild(h('p', null, 'No line here looks like a discovery.'));
        return;
      }
      if (r.misfits.length)
        out.appendChild(h('p', null, 'These identified items have prices that do not fit this Charisma: ' +
          r.misfits.map(function (l) { return l.text + ' {' + quoteText(l) + '}'; }).join(', ') + '.'));
      if (r.rows.length) {
        out.appendChild(h('div', { class: 'table-wrap' }, h('table', { class: 'rows' }, [
          h('thead', null, h('tr', null, [h('th', null, 'Looks like'), h('th', null, 'Prices seen'), h('th', null, 'Can be')])),
          h('tbody', null, r.rows.map(resultRow))
        ])));
      } else {
        out.appendChild(h('p', null, 'No unidentified line here has a price.'));
      }
      if (r.unread.length)
        out.appendChild(h('p', { class: 'mute' }, 'Lines not read: ' + r.unread.map(function (l) { return l.text; }).join(', ') + '.'));
    }
    run();
  };
})();
