/* NetHack helper — the core of the one-page site: helpers, saved state,
   price maths, the table helper, tooltips, the multi-select, search, the
   menu and the router.  Plain script (no modules) so it works from file://.

   Every page lives at an address after "#/", so the back and forward buttons
   work without reloading: #/monsters, #/monster/jackal, #/items/potion,
   #/identify/wand, #/guide/survival/eating (the last part, when a page has
   one, is a section to scroll to). */
(function () {
  'use strict';
  var NH = window.NH = window.NH || {};

  // -------------------------------------------------------------- helpers --
  NH.h = function (tag, attrs, kids) {
    var e = document.createElement(tag), k;
    if (attrs) for (k in attrs) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === 'class') e.className = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else if (k === 'value') e.value = attrs[k];
      else if (k === 'checked' || k === 'selected' || k === 'disabled') e[k] = !!attrs[k];
      else e.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    }
    (Array.isArray(kids) ? kids : kids == null ? [] : [kids]).forEach(function (c) {
      if (c == null || c === false) return;
      e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
    });
    return e;
  };
  var h = NH.h;
  NH.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };
  NH.slug = function (s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  };
  NH.cap = function (s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
  NH.pct = function (x) { return x >= 10 ? Math.round(x) + '%' : (Math.round(x * 10) / 10) + '%'; };

  // ----------------------------------------------------------- saved state --
  var mem = {};
  NH.store = {
    get: function (k, d) {
      try { var v = localStorage.getItem(k); return v == null ? (k in mem ? mem[k] : d) : JSON.parse(v); }
      catch (e) { return k in mem ? mem[k] : d; }
    },
    set: function (k, v) {
      mem[k] = v;
      try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
    }
  };

  /* What the price calculator assumes about you.  Not tied to a run. */
  var CALC_KEY = 'nethack-helper.calc.v1';
  NH.calcPrefs = function () {
    return NH.store.get(CALC_KEY, null) || { cha: 11, sucker: false };
  };
  NH.saveCalcPrefs = function (p) {
    NH.store.set(CALC_KEY, p);
    document.dispatchEvent(new CustomEvent('nh:calc'));
  };

  // -------------------------------------------------------------- monsters --
  /* A monster page's address: its name, or its id for the second of two
     monsters sharing a name (the human form of each werecreature). */
  var monSlugs = null;
  NH.monSlug = function (m) {
    if (!monSlugs) {
      monSlugs = {}; var seen = {};
      (NH.monsters || []).forEach(function (x) {
        var s = NH.slug(x.name);
        if (seen[s]) s = NH.slug(x.id);
        seen[s] = 1; monSlugs[x.id] = s;
      });
    }
    return monSlugs[m.id] || NH.slug(m.name);
  };
  NH.monBySlug = function (s) {
    return (NH.monsters || []).filter(function (x) { return NH.monSlug(x) === s; })[0] || null;
  };

  // ------------------------------------------------------------------ tiles --
  /* A tile from img/tiles64.png (tile2bmp order, 40 to a row) as a sized box. */
  NH.tile = function (idx, size, label) {
    var col = idx % 40, row = Math.floor(idx / 40);
    return h('span', { class: 'tile', role: label ? 'img' : null, 'aria-label': label || null, 'aria-hidden': label ? null : 'true',
      style: 'width:' + size + 'px;height:' + size + 'px;background-size:' + (40 * size) + 'px auto;' +
        'background-position:-' + (col * size) + 'px -' + (row * size) + 'px' });
  };
  /* The tile that shows what an item looks like.  Shuffled looks change every
     game, so those get the plain tile for their class instead. */
  var GENERIC = { weapon: 2, armor: 3, ring: 4, amulet: 5, tool: 6, food: 7, potion: 8, scroll: 9, spellbook: 10,
    wand: 11, coin: 12, gem: 13 };
  var OBJ_OFFSET = 789; // every monster tile comes before the objects in the sheet
  NH.itemTile = function (o) {
    if (o.shuf || (o.cls === 'amulet' && !o.unique && o.name.indexOf('Amulet of Yendor') < 0)) return OBJ_OFFSET + GENERIC[o.cls];
    return o.tile;
  };

  // ---------------------------------------------------------- price maths --
  // Mirrors get_cost() / set_cost() in src/shk.c (NetHack 5.0).
  function scale(tmp, mult, div) {
    tmp *= mult;
    if (div > 1) tmp = Math.floor((Math.floor(tmp * 10 / div) + 5) / 10);
    return tmp;
  }
  NH.buyPrice = function (base, o) {
    var tmp = base || 5, m = 1, d = 1, cha = o.cha;
    if (o.surcharge) { m *= 4; d *= 3; }
    if (o.sucker) { m *= 4; d *= 3; }
    if (cha > 18) d *= 2;
    else if (cha === 18) { m *= 2; d *= 3; }
    else if (cha >= 16) { m *= 3; d *= 4; }
    else if (cha <= 5) m *= 2;
    else if (cha <= 7) { m *= 3; d *= 2; }
    else if (cha <= 10) { m *= 4; d *= 3; }
    tmp = scale(tmp, m, d);
    return tmp <= 0 ? 1 : tmp;
  };
  NH.sellPrice = function (base, o) {
    var tmp = base, m = 1, d = o.sucker ? 3 : 2;
    if (o.lowball && tmp > 1) { m *= 3; d *= 4; }
    if (tmp < 1) return 0;
    tmp = scale(tmp, m, d);
    return tmp < 1 ? 1 : tmp;
  };
  NH.chaBands = [
    { v: 5, t: '5 or less', f: 'double' }, { v: 7, t: '6–7', f: '+50%' }, { v: 10, t: '8–10', f: '+33%' },
    { v: 11, t: '11–15', f: 'base price' }, { v: 16, t: '16–17', f: '−25%' }, { v: 18, t: '18', f: '−33%' },
    { v: 19, t: '19 or more', f: 'half' }
  ];

  // --------------------------------------------------------------- objects --
  NH.CLASSES = [
    { k: 'weapon', g: ')', c: 'cyan', t: 'Weapons' }, { k: 'armor', g: '[', c: 'gray', t: 'Armor' },
    { k: 'ring', g: '=', c: 'brown', t: 'Rings' }, { k: 'amulet', g: '"', c: 'orange', t: 'Amulets' },
    { k: 'tool', g: '(', c: 'brown', t: 'Tools' }, { k: 'food', g: '%', c: 'red', t: 'Food' },
    { k: 'potion', g: '!', c: 'blue', t: 'Potions' }, { k: 'scroll', g: '?', c: 'white', t: 'Scrolls' },
    { k: 'spellbook', g: '+', c: 'magenta', t: 'Spellbooks' }, { k: 'wand', g: '/', c: 'cyan', t: 'Wands' },
    { k: 'gem', g: '*', c: 'green', t: 'Gems and stones' }
  ];
  NH.CLASS = {}; NH.CLASSES.forEach(function (c) { NH.CLASS[c.k] = c; });
  NH.itemsOf = function (cls) {
    return (NH.objects || []).filter(function (o) {
      return o.cls === cls && o.name && !o.extra_label && o.sn !== 'SCR_MAIL';
    });
  };
  NH.fullName = function (o) {
    var c = o.cls, pre = { scroll: 'scroll of ', potion: 'potion of ', ring: 'ring of ', wand: 'wand of ' }[c];
    if (c === 'spellbook' && (o.shuf || o.sn === 'SPE_BLANK_PAPER')) pre = 'spellbook of ';
    return (pre || '') + o.name;
  };
  NH.itemHref = function (o) {
    var c = NH.CLASS[o.cls] ? o.cls : 'all';
    return '#/items/' + c + '/' + NH.slug(o.name);
  };
  NH.note = function (o) {
    var n = NH.notes && NH.notes[o.cls] && NH.notes[o.cls][o.name];
    return n || null;
  };
  NH.noteText = function (o) {
    var n = NH.note(o);
    return n ? n.note.join(' ') : '';
  };
  NH.factList = function (facts) {
    return h('ul', { class: 'facts' }, facts.map(function (fact) { return h('li', null, fact); }));
  };

  // ---------------------------------------------------------------- sources --
  var CODE_REF = /^(src|include|dat|doc|win|util|sys)\//;
  NH.codeHref = function (path, line) {
    var s = NH.sourceIndex;
    return s.repo + '/blob/' + s.commit + '/' + path + (line ? '#L' + line : '');
  };
  NH.wikiHref = function (ref) {
    var parts = ref.split('#'), page = encodeURIComponent(parts[0].replace(/ /g, '_'));
    return NH.sourceIndex.wiki + page + (parts[1] ? '#' + encodeURIComponent(parts[1].replace(/ /g, '_')) : '');
  };
  function sourceLink(ref) {
    if (CODE_REF.test(ref)) {
      var path = ref.split(' ')[0], anchor = ref.slice(path.length + 1);
      var label = /\(\)$/.test(anchor) ? path + ' ' + anchor : path;
      return h('a', { href: NH.codeHref(path, NH.sourceIndex.code[ref]), target: '_blank', rel: 'noopener' }, h('code', null, label));
    }
    return h('a', { href: NH.wikiHref(ref), target: '_blank', rel: 'noopener' }, ref.replace('#', ' § '));
  }
  NH.sourceNodes = function (line) {
    var out = ['Sources: '];
    line.split(' · ').forEach(function (ref, i) {
      if (i) out.push(' · ');
      out.push(sourceLink(ref.trim()));
    });
    return out;
  };
  NH.sources = function (line) {
    return line ? h('p', { class: 'src' }, NH.sourceNodes(line)) : null;
  };
  function entrySources(entry, path, line) {
    var out = ['Sources: '];
    if (entry.wiki) out.push(h('a', { href: NH.wikiHref(entry.wiki), target: '_blank', rel: 'noopener' }, entry.wiki), ' · ');
    out.push(h('a', { href: NH.codeHref(path, entry.line), target: '_blank', rel: 'noopener' }, h('code', null, path)));
    if (line) line.split(' · ').forEach(function (ref) { out.push(' · ', sourceLink(ref.trim())); });
    return h('p', { class: 'src' }, out);
  }
  NH.objectSources = function (o, note) {
    return entrySources(NH.sourceIndex.objects[o.cls + '/' + o.name] || {}, 'include/objects.h', note && note.src);
  };
  NH.monsterSources = function (m, note) {
    return entrySources(NH.sourceIndex.monsters[m.id] || {}, 'include/monsters.h', note && note.src);
  };
  NH.prose = function (html) {
    var div = h('div', { class: 'prose', html: html });
    NH.fillSources(div);
    return div;
  };
  NH.fillSources = function (root) {
    Array.prototype.forEach.call(root.querySelectorAll('p.src'), function (p) {
      var line = p.textContent;
      p.textContent = '';
      NH.sourceNodes(line).forEach(function (n) { p.appendChild(typeof n === 'string' ? document.createTextNode(n) : n); });
    });
  };

  // ---------------------------------------------------------- table helper --
  /* opts: { cols:[{k,label,get(row),html(row),num,cls,sort:false}], rows, sort:{k,dir},
             rowAttrs(row), detail(row) -> Node, below(row) -> Node or null, empty }
     below(row) fills a full-width row under the row's own cells. */
  NH.table = function (opts) {
    var state = { k: opts.sort && opts.sort.k, dir: (opts.sort && opts.sort.dir) || 1, rows: opts.rows, open: null };
    var thead = h('thead'), tbody = h('tbody');
    var table = h('table', { class: 'rows' }, [thead, tbody]);
    var wrap = h('div', { class: 'table-wrap' }, table);
    function val(c, r) { return c.get ? c.get(r) : r[c.k]; }
    function head() {
      thead.textContent = '';
      thead.appendChild(h('tr', null, opts.cols.map(function (c) {
        var sortable = c.sort !== false;
        return h('th', {
          class: (c.num ? 'num ' : '') + (sortable ? 'sortable' : ''), scope: 'col',
          'aria-sort': state.k === c.k ? (state.dir > 0 ? 'ascending' : 'descending') : null,
          tabindex: sortable ? 0 : null,
          onclick: sortable ? function () { sortBy(c); } : null,
          onkeydown: sortable ? function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sortBy(c); } } : null
        }, c.label);
      })));
    }
    function sortBy(c) {
      if (state.k === c.k) state.dir = -state.dir; else { state.k = c.k; state.dir = c.num ? -1 : 1; }
      head(); body();
    }
    function body() {
      var rows = state.rows.slice(), col = opts.cols.filter(function (c) { return c.k === state.k; })[0];
      if (col) rows.sort(function (a, b) {
        var x = val(col, a), y = val(col, b);
        if (x == null) x = col.num ? -Infinity : '';
        if (y == null) y = col.num ? -Infinity : '';
        return (x < y ? -1 : x > y ? 1 : 0) * state.dir;
      });
      tbody.textContent = '';
      if (!rows.length) {
        tbody.appendChild(h('tr', null, h('td', { colspan: opts.cols.length, class: 'empty' }, opts.empty || 'Nothing matches.')));
        return;
      }
      rows.forEach(function (r) {
        var attrs = (opts.rowAttrs && opts.rowAttrs(r)) || {};
        if (opts.detail) {
          attrs.class = (attrs.class || '') + ' clickable';
          attrs.tabindex = 0;
          attrs.onclick = function (e) { if (e.target.closest('a,button,input,select')) return; toggle(r); };
          attrs.onkeydown = function (e) { if (e.key === 'Enter') toggle(r); };
        }
        var tr = h('tr', attrs, opts.cols.map(function (c) {
          var td = h('td', { class: (c.num ? 'num ' : '') + (c.cls || '') });
          var v = c.html ? c.html(r) : val(c, r);
          if (v != null && typeof v === 'object') td.appendChild(v);
          else if (c.html) td.innerHTML = v == null ? '' : v;
          else td.textContent = v == null ? '' : v;
          return td;
        }));
        tbody.appendChild(tr);
        var below = opts.below && opts.below(r);
        if (below) {
          tr.classList.add('has-below');
          tbody.appendChild(h('tr', { class: 'below' }, h('td', { colspan: opts.cols.length }, below)));
        }
        if (opts.detail && state.open === r) tbody.appendChild(h('tr', { class: 'detail' }, h('td', { colspan: opts.cols.length }, opts.detail(r))));
      });
    }
    function toggle(r) { state.open = state.open === r ? null : r; body(); }
    head(); body();
    wrap.setRows = function (rows) { state.rows = rows; body(); };
    wrap.open = function (r) { state.open = r; body(); };
    wrap.tbody = tbody;
    return wrap;
  };

  // Tables written in a page's HTML: wrap them so they scroll sideways, and
  // give the ones marked data-filter a filter box.
  function staticTables(root) {
    Array.prototype.forEach.call(root.querySelectorAll('table[data-filter]'), function (t) {
      var inp = h('input', { type: 'search', placeholder: t.getAttribute('data-filter') || 'Filter', 'aria-label': 'Filter table' });
      inp.addEventListener('input', function () {
        var q = inp.value.trim().toLowerCase();
        Array.prototype.forEach.call(t.tBodies[0].rows, function (r) { r.hidden = q && r.textContent.toLowerCase().indexOf(q) < 0; });
      });
      t.parentNode.insertBefore(h('div', { class: 'filterbar' }, inp), t);
    });
    Array.prototype.forEach.call(root.querySelectorAll('table'), function (t) {
      if (t.parentNode.classList.contains('table-wrap')) return;
      var w = h('div', { class: 'table-wrap' });
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });
  }

  // --------------------------------------------------------------- tooltips --
  /* Any element with data-tip shows that text in a tooltip on hover and on
     keyboard focus.  One tooltip element serves the whole page. */
  var tip = null, tipFor = null, tipTimer = null;
  function showTip(el) {
    if (!tip) { tip = h('div', { id: 'tip', role: 'tooltip' }); document.body.appendChild(tip); }
    clearTimeout(tipTimer);
    tipFor = el;
    tip.textContent = el.getAttribute('data-tip');
    tip.classList.add('on');
    if (el.matches(':focus-visible') || el.tabIndex >= 0) el.setAttribute('aria-describedby', 'tip');
    var r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight, gap = 6;
    var left = Math.max(8, Math.min(window.innerWidth - tw - 8, r.left + r.width / 2 - tw / 2));
    var top = r.bottom + gap;
    if (top + th > window.innerHeight - 8) top = r.top - th - gap;
    tip.style.left = left + 'px';
    tip.style.top = Math.max(8, top) + 'px';
  }
  function hideTip() {
    if (!tip) return;
    tip.classList.remove('on');
    if (tipFor) tipFor.removeAttribute('aria-describedby');
    tipFor = null;
  }
  document.addEventListener('pointerover', function (e) {
    var t = e.target.closest && e.target.closest('[data-tip]');
    if (t === tipFor) return;
    if (!t) { hideTip(); return; }
    clearTimeout(tipTimer);
    tipTimer = setTimeout(function () { showTip(t); }, tipFor ? 0 : 250);
  });
  document.addEventListener('pointerleave', hideTip);
  document.addEventListener('focusin', function (e) {
    var t = e.target.closest && e.target.closest('[data-tip]');
    if (t) showTip(t); else hideTip();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideTip(); });
  window.addEventListener('scroll', hideTip, { passive: true });

  // ------------------------------------------------------------ multi-select --
  /* A text box that offers matching options as you type and keeps the ones
     you pick as removable chips.  opts: { options: [{ value, label, html,
     match(q) }], selected: [values], placeholder, label, onchange(values) } */
  NH.multiSelect = function (opts) {
    var sel = (opts.selected || []).slice(), active = -1, shown = [], uid = 'ms' + Math.random().toString(36).slice(2, 8);
    var chips = h('ul', { class: 'ms-chips', 'aria-label': opts.label + ', chosen' });
    var input = h('input', { type: 'text', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': uid,
      'aria-autocomplete': 'list', 'aria-label': opts.label, placeholder: opts.placeholder, autocomplete: 'off' });
    var list = h('ul', { class: 'ms-list', role: 'listbox', id: uid, 'aria-label': opts.label, hidden: true });
    var box = h('div', { class: 'ms', onclick: function (e) { if (e.target === box || e.target === chips) input.focus(); } }, [chips, input, list]);
    function byValue(v) { return opts.options.filter(function (o) { return o.value === v; })[0]; }
    function drawChips() {
      chips.textContent = '';
      sel.forEach(function (v) {
        var o = byValue(v);
        chips.appendChild(h('li', null, [h('span', { html: o.chip || NH.esc(o.label) }),
          h('button', { type: 'button', class: 'x', 'aria-label': 'Remove ' + o.label, onclick: function () { toggle(v); input.focus(); } }, '×')]));
      });
      input.placeholder = sel.length ? '' : opts.placeholder;
    }
    function filter() {
      var q = input.value;
      shown = opts.options.filter(function (o) { return !q || (o.match ? o.match(q) : o.label.toLowerCase().indexOf(q.toLowerCase()) >= 0); });
      if (q && opts.rank) shown.sort(function (a, b) { return opts.rank(b, q) - opts.rank(a, q); });
      active = shown.length ? 0 : -1;
      drawList();
    }
    function drawList() {
      list.textContent = '';
      shown.forEach(function (o, i) {
        list.appendChild(h('li', { role: 'option', id: uid + '-' + i, 'aria-selected': sel.indexOf(o.value) >= 0 ? 'true' : 'false',
          class: i === active ? 'active' : null,
          onmousedown: function (e) { e.preventDefault(); toggle(o.value); },
          html: o.html || NH.esc(o.label) }));
      });
      if (!shown.length) list.appendChild(h('li', { class: 'none' }, 'Nothing matches'));
      input.setAttribute('aria-activedescendant', active >= 0 ? uid + '-' + active : '');
      var a = list.children[active];
      if (a && a.scrollIntoView) a.scrollIntoView({ block: 'nearest' });
    }
    function open() { list.hidden = false; input.setAttribute('aria-expanded', 'true'); filter(); }
    function close() { list.hidden = true; input.setAttribute('aria-expanded', 'false'); }
    function toggle(v) {
      var i = sel.indexOf(v);
      if (i >= 0) sel.splice(i, 1); else sel.push(v);
      input.value = '';
      drawChips();
      if (!list.hidden) filter();
      opts.onchange(sel.slice());
    }
    input.addEventListener('focus', open);
    input.addEventListener('blur', close);
    input.addEventListener('input', function () { if (list.hidden) open(); else filter(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) open(); else { active = Math.min(shown.length - 1, active + 1); drawList(); } }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(0, active - 1); drawList(); }
      else if (e.key === 'Enter') { if (!list.hidden && shown[active]) { e.preventDefault(); toggle(shown[active].value); } }
      else if (e.key === 'Escape') { if (!list.hidden) { e.stopPropagation(); close(); } }
      else if (e.key === 'Backspace' && !input.value && sel.length) toggle(sel[sel.length - 1]);
    });
    drawChips();
    box.set = function (vals) { sel = vals.slice(); drawChips(); };
    return box;
  };

  // --------------------------------------------------------------- widgets --
  /* Interactive parts of a page are written as <div data-ui="name"> in its
     HTML; the code that draws each one registers itself here. */
  NH.widgets = {};
  NH.mountWidgets = function (root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-ui]'), function (el) {
      var f = NH.widgets[el.getAttribute('data-ui')];
      if (f && !el.hasAttribute('data-mounted')) { el.setAttribute('data-mounted', ''); f(el); }
    });
  };

  /* <div data-ui="tabs"> holding <section data-tab="Name"> panels: one panel shows at a time. */
  NH.widgets.tabs = function (el) {
    var panels = Array.prototype.slice.call(el.children);
    var buttons = panels.map(function (panel) {
      return h('button', { type: 'button', onclick: function () { show(panel); } }, panel.getAttribute('data-tab'));
    });
    function show(shown) {
      panels.forEach(function (panel, i) {
        panel.hidden = panel !== shown;
        buttons[i].setAttribute('aria-pressed', String(panel === shown));
      });
    }
    el.className = 'tabbed';
    el.insertBefore(h('div', { class: 'tabs', role: 'group', 'aria-label': el.getAttribute('data-label') }, buttons), el.firstChild);
    show(panels[0]);
  };

  // ---------------------------------------------------------------- content --
  /* Pages written by hand live in pages/*.js as NH.addContent(key, {...}). */
  NH.content = NH.content || {};
  NH.addContent = function (key, page) { NH.content[key] = page; };

  // ---------------------------------------------------------------- search --
  var sections = null;
  function indexContent() {
    sections = [];
    var tpl = document.createElement('template');
    Object.keys(NH.content).forEach(function (key) {
      var page = NH.content[key];
      if (!page.html || !page.route) return;
      tpl.innerHTML = page.html;
      var seen = {}, sectionHref = '#/' + page.route;
      sections.push({ kind: 'page', t: page.title, h: sectionHref, p: '', x: page.summary || '' });
      Array.prototype.forEach.call(tpl.content.querySelectorAll('h2, h3, table[data-index="cmd"]'), function (el) {
        if (el.tagName === 'TABLE') { indexCommands(el, sectionHref); return; }
        var id = el.id || uniqueId(NH.slug(el.textContent), seen), text = [], n = el.nextElementSibling;
        seen[id] = 1;
        while (n && !/^H[123]$/.test(n.tagName) && text.join(' ').length < 400) { text.push(n.textContent); n = n.nextElementSibling; }
        sectionHref = '#/' + page.route + '/' + id;
        sections.push({ kind: 'guide', t: el.textContent.trim(), h: sectionHref, p: page.title, x: oneLine(text.join(' ')) });
      });
    });
  }
  function indexCommands(table, sectionHref) {
    Array.prototype.forEach.call(table.tBodies[0].rows, function (row) {
      sections.push({ kind: 'command', t: oneLine(row.cells[0].textContent), h: sectionHref, p: '', x: oneLine(row.cells[1].textContent) });
    });
  }
  function oneLine(s) { return s.replace(/\s+/g, ' ').trim(); }
  function uniqueId(s, seen) { var id = s, n = 2; while (seen[id]) id = s + '-' + n++; seen[id] = 1; return id; }
  NH.search = function (q, limit) {
    q = q.trim().toLowerCase();
    if (q.length < 2) return [];
    if (!sections) indexContent();
    var words = q.split(/\s+/), out = [];
    function score(title, extra) {
      var t = title.toLowerCase(), all = t + ' ' + (extra || '').toLowerCase(), s = 0, i;
      for (i = 0; i < words.length; i++) if (all.indexOf(words[i]) < 0) return 0;
      if (t === q) s += 100;
      if (t.indexOf(q) === 0) s += 40;
      if (t.indexOf(q) >= 0) s += 25;
      for (i = 0; i < words.length; i++) if (t.indexOf(words[i]) >= 0) s += 10;
      return s + 1;
    }
    (NH.objects || []).forEach(function (o) {
      if (!o.name || o.extra_label || o.cls === 'venom' || o.sn === 'SCR_MAIL') return;
      var note = NH.noteText(o), s = score(NH.fullName(o), o.desc);
      if (s) out.push({ s: s + 3, kind: o.cls, t: NH.fullName(o), href: NH.itemHref(o),
        d: (o.desc && o.kn === 0 ? 'Looks like: ' + o.desc + '. ' : '') + 'Base price ' + o.cost + (note ? '. ' + note : '') });
    });
    (NH.monsters || []).forEach(function (m) {
      var s = score(m.name, m.cls);
      if (s) out.push({ s: s + 2, kind: 'monster', t: m.name, href: '#/monster/' + NH.monSlug(m),
        d: m.sym + '  ' + m.cls + ', level ' + m.level + ', speed ' + m.speed });
    });
    (NH.roleData || []).forEach(function (r) {
      var s = score(r.name, 'role ' + (r.female || ''));
      if (s) out.push({ s: s + 5, kind: 'role', t: r.name, href: '#/role/' + NH.slug(r.name), d: 'Starting kit, intrinsics, skills, quest' });
    });
    sections.forEach(function (p) {
      var s = score(p.t, p.x);
      if (s) out.push({ s: s + (p.kind === 'page' ? 6 : 0), kind: p.kind, t: p.t, href: p.h,
        d: (p.p ? p.p + ': ' : '') + (p.x.length > 150 ? p.x.slice(0, 150).replace(/\s+\S*$/, '') + '…' : p.x) });
    });
    out.sort(function (a, b) { return b.s - a.s || a.t.length - b.t.length; });
    return out.slice(0, limit || 40);
  };

  NH.searchPrompt = function (id) {
    var input = h('input', { id: id, type: 'search', autocomplete: 'off', placeholder: 'floating eye, teleportation, #enhance, Sokoban' });
    var results = h('ul', { class: 'results', 'aria-live': 'polite' });
    var form = h('form', { class: 'prompt', role: 'search', onsubmit: function (e) {
      e.preventDefault();
      var chosen = results.querySelector('a.active');
      if (chosen) NH.go(chosen.getAttribute('href').slice(2));
    } }, [
      h('label', { for: id, id: id + '-label' }, 'What do you want to look up? [item, monster, role, command or topic]'),
      h('div', { class: 'line' }, [h('span', { class: 'caret', 'aria-hidden': 'true' }, '>'), input])]);
    input.addEventListener('input', function () {
      showResults(results, input.value.trim());
      markResult(results, 0);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      var links = resultLinks(results);
      var current = links.indexOf(results.querySelector('a.active'));
      var next = e.key === 'ArrowDown' ? Math.min(links.length - 1, current + 1) : Math.max(0, current - 1);
      markResult(results, next);
    });
    return { form: form, input: input, results: results };
  };
  function resultLinks(results) { return Array.prototype.slice.call(results.querySelectorAll('a')); }
  function markResult(results, index) {
    var links = resultLinks(results);
    links.forEach(function (a, i) { a.classList.toggle('active', i === index); });
    var marked = links[index];
    if (marked) marked.scrollIntoView({ block: 'nearest' });
  }
  function showResults(results, s) {
    results.textContent = '';
    if (s.length < 2) return;
    var found = NH.search(s, 40);
    if (!found.length) { results.appendChild(h('li', { class: 'empty' }, 'Nothing found for "' + s + '". One word, or part of a name, finds more.')); return; }
    found.forEach(function (x) {
      results.appendChild(h('li', null, h('a', { href: x.href }, [h('span', { class: 'kind' }, x.kind), h('span', { class: 't' }, x.t),
        x.d ? h('span', { class: 's' }, x.d) : null])));
    });
  }

  // ------------------------------------------------------------ search box --
  var searchBox = null, searchBoxPrompt = null;
  function buildSearchBox() {
    searchBoxPrompt = NH.searchPrompt('q-box');
    searchBox = h('dialog', { class: 'search-box', 'aria-labelledby': 'q-box-label' },
      h('div', null, [searchBoxPrompt.form, searchBoxPrompt.results]));
    // the dialog element itself is only hit by a click on its backdrop
    searchBox.addEventListener('click', function (e) {
      if (e.target === searchBox || e.target.closest('a')) searchBox.close();
    });
    searchBoxPrompt.form.addEventListener('submit', function () { searchBox.close(); });
    document.body.appendChild(searchBox);
  }
  function openSearch() {
    var homeInput = current.path === '' && document.getElementById('q');
    if (homeInput) { homeInput.focus(); return; }
    if (!searchBox) buildSearchBox();
    searchBoxPrompt.input.value = '';
    searchBoxPrompt.results.textContent = '';
    searchBox.showModal();
  }
  function searchBoxOpen() { return !!searchBox && searchBox.open; }
  function buildSearchBar() {
    document.body.appendChild(h('button', { class: 'search-bar', type: 'button', onclick: openSearch }, [
      h('span', { class: 'caret', 'aria-hidden': 'true' }, '>'), 'Search']));
  }

  // ------------------------------------------------------------------ menu --
  /* The menu is lettered in order like an in-game menu, and pressing a
     letter (outside a text box) opens that page. */
  NH.nav = [];
  NH.navSection = function (title, items) { NH.nav.push({ title: title, items: items }); };
  var LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var keyMap = {};
  function buildNav() {
    var side = document.getElementById('side'), n = 0;
    side.textContent = '';
    side.appendChild(h('div', { class: 'side-top' }, [
      h('a', { class: 'brand', href: '#/' }, [h('span', { class: 'at' }, '@'), ' NetHack helper']),
      h('button', { class: 'menu-btn', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'site-menu',
        onclick: function (e) { var o = side.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', String(o)); } }, 'Menu')]));
    var nav = h('nav', { id: 'site-menu', 'aria-label': 'Site' });
    NH.nav.forEach(function (sec) {
      nav.appendChild(h('h2', null, sec.title));
      nav.appendChild(h('ul', null, sec.items.map(function (i) {
        var k = LETTERS.charAt(n++);
        keyMap[k] = i.href ? { href: i.href } : i.path;
        return h('li', null, h('a', { href: i.href || '#/' + i.path, 'data-path': i.path, 'aria-keyshortcuts': k }, [
          h('span', { class: 'key', 'aria-hidden': 'true' }, k), h('span', { class: 'sel', 'aria-hidden': 'true' }, '-'),
          h('span', { class: 'g c-' + i.c, 'aria-hidden': 'true' }, i.g), h('span', { class: 'lbl' }, i.t)]));
      })));
    });
    side.appendChild(nav);
    var themeBtn = h('button', { type: 'button', onclick: function () {
      var t = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', t);
      NH.store.set('nethack-helper.theme', t);
      themeBtn.textContent = t === 'light' ? 'Dark screen' : 'Paper';
    } }, document.documentElement.getAttribute('data-theme') === 'light' ? 'Dark screen' : 'Paper');
    side.appendChild(h('div', { class: 'side-foot' }, [themeBtn,
      h('p', null, 'Letters open pages. / searches.'),
      NH.source ? h('p', null, 'Data from NetHack ' + NH.source.version + (NH.source.commit ? ', ' + NH.source.commit : '') + '.') : null,
      h('p', null, ['Game data and tiles are under the ', h('a', { href: NH.codeHref('dat/license'), target: '_blank', rel: 'noopener' }, 'NetHack General Public License'), '.']),
      h('p', null, ['Tiles by Kevin Tam, from ', h('a', { href: 'https://github.com/glorat/nethack-cocoa', target: '_blank', rel: 'noopener' }, 'nethack-cocoa'), '.'])]));
  }
  function markNav(path) {
    var best = null, bestLen = -1;
    Array.prototype.forEach.call(document.querySelectorAll('#site-menu a'), function (a) {
      var p = a.getAttribute('data-path');
      if (!p) return;
      var hit = path === p || path.indexOf(p + '/') === 0 || (p === 'monsters' && path.indexOf('monster/') === 0);
      a.removeAttribute('aria-current');
      a.querySelector('.sel').textContent = '-';
      if (hit && p.length > bestLen) { best = a; bestLen = p.length; }
    });
    if (best) { best.setAttribute('aria-current', 'page'); best.querySelector('.sel').textContent = '+'; }
  }
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && /^k$/i.test(e.key)) {
      e.preventDefault();
      if (searchBoxOpen()) searchBox.close();
      else openSearch();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || searchBoxOpen()) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.key === '/') {
      e.preventDefault();
      openSearch();
      return;
    }
    var target = keyMap[e.key];
    if (target == null) return;
    e.preventDefault();
    if (target.href) location.href = target.href;
    else NH.go(target);
  });

  // ---------------------------------------------------------------- router --
  var routes = [], current = { path: null }, scrolls = {}, viaLink = false, rendering = false;
  /* pattern: 'monster/:slug', 'items/:cls?'.  Any one extra part after the
     pattern is a section id to scroll to. */
  NH.route = function (pattern, render) {
    routes.push({ parts: pattern ? pattern.split('/') : [], render: render });
  };
  NH.go = function (path) { viaLink = true; location.hash = '#/' + path; };
  NH.setTitle = function (t) { document.title = (t ? t + ' – ' : '') + 'NetHack helper'; };
  function match(segs) {
    for (var i = 0; i < routes.length; i++) {
      var r = routes[i], params = {}, ok = true, used = 0;
      if (!r.parts.length) { if (segs.length) continue; return { route: r, params: params, base: '' }; }
      for (var j = 0; j < r.parts.length; j++) {
        var p = r.parts[j], s = segs[j];
        if (p.charAt(0) === ':') {
          var opt = p.slice(-1) === '?', name = p.slice(1).replace(/\?$/, '');
          if (s == null) { if (!opt) { ok = false; break; } continue; }
          params[name] = decodeURIComponent(s); used = j + 1;
        } else if (p !== s) { ok = false; break; } else used = j + 1;
      }
      if (!ok || segs.length > used + 1) continue;
      if (segs.length === used + 1) params.sec = decodeURIComponent(segs[used]);
      return { route: r, params: params, base: segs.slice(0, used).join('/') };
    }
    return null;
  }
  function render() {
    var view = document.getElementById('view');
    var path = location.hash.replace(/^#\/?/, '').replace(/\/+$/, '');
    var segs = path ? path.split('/') : [], m = match(segs);
    rendering = true;
    hideTip();
    view.textContent = '';
    view.className = '';
    if (!m) {
      NH.setTitle('Not found');
      view.appendChild(h('h1', null, 'Nothing here'));
      view.appendChild(h('p', null, ['There is no page at this address. ', h('a', { href: '#/' }, 'Go to the start'), '.']));
    } else {
      m.route.render(view, m.params);
      finish(view, m.base);
    }
    current = { path: path, base: m ? m.base : path };
    markNav(path);
    var side = document.getElementById('side');
    side.classList.remove('open');
    var mb = side.querySelector('.menu-btn'); if (mb) mb.setAttribute('aria-expanded', 'false');
    var target = m && m.params.sec && document.getElementById(m.params.sec);
    if (viaLink) window.scrollTo(0, target ? scrollTopFor(target) : 0);
    else if (scrolls[location.hash] != null) window.scrollTo(0, scrolls[location.hash]);
    else window.scrollTo(0, target ? scrollTopFor(target) : 0);
    if (target) { target.classList.add('hit'); setTimeout(function () { target.classList.remove('hit'); }, 1600); }
    if (viaLink) { var h1 = view.querySelector('h1'); if (h1 && !target) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); } }
    viaLink = false;
    rendering = false;
  }
  // A table row stops below its table's sticky heading
  function scrollTopFor(target) {
    var table = target.closest('table');
    var headingHeight = table && table.tHead ? table.tHead.offsetHeight : 0;
    return target.getBoundingClientRect().top + window.scrollY - 12 - headingHeight;
  }
  /* After a page is drawn: ids for its headings, a contents list when it is
     long, widgets, tables, and in-page links turned into full addresses. */
  function finish(view, base) {
    var seen = {};
    Array.prototype.forEach.call(view.querySelectorAll('h2, h3'), function (el) {
      if (el.id) { seen[el.id] = 1; return; }
      if (el.closest('.mcard, .no-id')) return;
      el.id = uniqueId(NH.slug(el.textContent), seen);
    });
    var toc = view.querySelector('[data-toc]');
    if (toc) {
      var hs = view.querySelectorAll('.prose > h2, .prose > h3');
      if (view.querySelectorAll('.prose > h2').length >= 4) toc.appendChild(h('nav', { class: 'toc', 'aria-label': 'On this page' },
        Array.prototype.map.call(hs, function (el) { return h('a', { href: '#' + el.id, class: el.tagName === 'H3' ? 'sub' : null }, el.textContent); })));
    }
    NH.mountWidgets(view);
    staticTables(view);
    Array.prototype.forEach.call(view.querySelectorAll('a[href^="#"]'), function (a) {
      var href = a.getAttribute('href');
      if (href.charAt(1) !== '/' && href.length > 1) a.setAttribute('href', '#/' + (base ? base + '/' : '') + href.slice(1));
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#/"]');
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
      if (a.getAttribute('href') === location.hash) { e.preventDefault(); return; }
      viaLink = true;
    }
  });
  var scrollQueued = false;
  window.addEventListener('scroll', function () {
    if (rendering || scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(function () { scrollQueued = false; if (!rendering) scrolls[location.hash] = window.scrollY; });
  }, { passive: true });
  window.addEventListener('hashchange', render);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  NH.rerender = render;

  // ----------------------------------------------------------------- boot --
  var theme = NH.store.get('nethack-helper.theme', null);
  if (theme) document.documentElement.setAttribute('data-theme', theme);
  document.addEventListener('DOMContentLoaded', function () {
    document.dispatchEvent(new CustomEvent('nh:setup'));
    buildNav();
    buildSearchBar();
    if (!location.hash || location.hash === '#') history.replaceState(null, '', '#/');
    render();
  });
})();
