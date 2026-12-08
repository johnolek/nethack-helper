/* NetHack helper — Runs (#/runs): one entry per character, each with its own
   timestamped notes, listed by time or by dungeon level.  Everything is
   saved in this browser's local storage. */
(function () {
  'use strict';
  var NH = window.NH, h = NH.h;
  var KEY = 'nethack-helper.runs.v1';

  var TYPES = [
    { k: 'stash', g: '(', c: 'brown', t: 'Stash', hint: 'What you left and where: "large box by the upstairs: 3 scrolls, spare food"' },
    { k: 'altar', g: '_', c: 'gray', t: 'Altar', hint: 'Alignment, and whether a temple priest is there' },
    { k: 'shop', g: '@', c: 'white', t: 'Shop', hint: 'Kind of shop, prices worth coming back for' },
    { k: 'feature', g: '{', c: 'blue', t: 'Feature', hint: 'Fountain, sink, throne, vault, special room' },
    { k: 'trap', g: '^', c: 'magenta', t: 'Trap', hint: 'Where it is and what kind' },
    { k: 'danger', g: '&', c: 'red', t: 'Danger', hint: 'Something to avoid or come back for later' },
    { k: 'item', g: '?', c: 'cyan', t: 'Item', hint: 'Something found or identified: "orange potion is sleeping"' },
    { k: 'todo', g: '>', c: 'yellow', t: 'To do', hint: 'A plan: "come back with a key for the chest on Dlvl 4"' },
    { k: 'prayer', g: '+', c: 'yellow', t: 'Prayed', turn: true },
    { k: 'death', g: '|', c: 'white', t: 'Death', hint: 'How it ended, and what to do differently' },
    { k: 'other', g: '.', c: 'gray', t: 'Other', hint: 'Anything else' }
  ];
  var TYPE = {}; TYPES.forEach(function (t) { TYPE[t.k] = t; });
  var STATUS = { playing: 'Playing', died: 'Died', ascended: 'Ascended', quit: 'Quit' };

  // ---------------------------------------------------------------- store --
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function now() { return new Date().toISOString(); }
  function load() {
    var s = NH.store.get(KEY, null);
    if (!s || !Array.isArray(s.runs)) s = { v: 1, active: null, runs: [] };
    return s;
  }
  function save(s) { NH.store.set(KEY, s); }
  function roleOf(id) { return (NH.roles || []).filter(function (r) { return r.id === id; })[0] || null; }

  // ------------------------------------------------------------- helpers --
  function when(iso) {
    if (!iso) return '';
    var d = new Date(iso), y = d.getFullYear() !== new Date().getFullYear();
    return d.toLocaleString(undefined, { month: 'short', day: 'numeric', year: y ? 'numeric' : undefined, hour: 'numeric', minute: '2-digit' });
  }
  function day(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }
  /* A prayer note holds only the turn you prayed on. */
  function noteText(n) { return n.type === 'prayer' ? 'Prayed on turn ' + n.turn + '.' : n.text; }
  function lastPrayer(r) {
    var t = null;
    r.notes.forEach(function (n) { if (n.type === 'prayer' && (t == null || n.turn > t)) t = n.turn; });
    return t;
  }
  function badge(t) { return h('span', { class: 'ntype c-' + t.c }, [h('span', { class: 'g', 'aria-hidden': 'true' }, t.g), t.t]); }

  // ------------------------------------------------------------ by level --
  /* Where a note was written, as a branch and a level number, from the free
     text in its "where" box: "Dlvl 3", "D3", "Mines 2", "Minetown", "Sokoban 1". */
  var BRANCHES = ['The Dungeons of Doom', 'The Gnomish Mines', 'Sokoban', 'The Quest', 'Fort Ludios', 'Gehennom',
    "Vlad's Tower", 'The Planes', 'Somewhere else', 'No place given', 'Prayers'];
  function place(where) {
    var w = (where || '').trim().toLowerCase(), m, n = function (x) { return x == null ? null : +x; };
    if (!w) return { b: 9, n: null, label: '' };
    if ((m = /^(?:dlvl|dl|d|level|lvl|dungeon)\s*:?\s*(\d+)/.exec(w))) return { b: 0, n: n(m[1]), label: 'Dlvl ' + m[1] };
    if (/^\d+$/.test(w)) return { b: 0, n: +w, label: 'Dlvl ' + w };
    if (/minetown/.test(w)) return { b: 1, n: 50, label: 'Minetown' };
    if (/mines'? ?end/.test(w)) return { b: 1, n: 99, label: "Mines' End" };
    if ((m = /^(?:gnomish )?mines?\s*(?:level\s*)?(\d+)?/.exec(w)) && /mine/.test(w)) return { b: 1, n: n(m[1]), label: m[1] ? 'Mines ' + m[1] : 'The Mines' };
    if ((m = /soko(?:ban)?\s*(\d+)?/.exec(w))) return { b: 2, n: n(m[1]), label: m[1] ? 'Sokoban ' + m[1] : 'Sokoban' };
    if ((m = /quest\s*(\d+)?/.exec(w))) return { b: 3, n: n(m[1]), label: m[1] ? 'Quest ' + m[1] : 'The Quest' };
    if (/ludios/.test(w)) return { b: 4, n: null, label: 'Fort Ludios' };
    if ((m = /(?:gehennom|geh)\s*(\d+)?/.exec(w))) return { b: 5, n: n(m[1]), label: m[1] ? 'Gehennom ' + m[1] : 'Gehennom' };
    if (/vlad/.test(w)) return { b: 6, n: null, label: "Vlad's Tower" };
    if (/plane|astral/.test(w)) return { b: 7, n: null, label: where.trim() };
    return { b: 8, n: null, label: where.trim() };
  }

  // --------------------------------------------------------------- render --
  function mount(el) {
    var state = load(), filter = { type: '', q: '' }, editing = null;
    var byLevel = NH.store.get('nethack-helper.runs.bylevel', false);

    function cur() { return state.runs.filter(function (r) { return r.id === state.active; })[0] || null; }
    function commit() { save(state); render(); }

    function render() {
      el.textContent = '';
      el.appendChild(h('div', { class: 'runs' }, [runList(), runView()]));
      el.appendChild(backup());
    }

    // the list of runs, newest first, with a form to start another
    function runList() {
      var name = h('input', { type: 'text', placeholder: 'Name, e.g. Valkyrie #1', 'aria-label': 'New run name' });
      var role = roleSelect('', 'Role of the new run');
      var form = h('form', { class: 'newrun', onsubmit: function (e) {
        e.preventDefault();
        var r = { id: uid(), name: name.value.trim() || 'Run ' + (state.runs.length + 1), role: role.value, status: 'playing', started: now(), notes: [] };
        state.runs.push(r); state.active = r.id; filter = { type: '', q: '' }; editing = null; commit();
        var t = el.querySelector('.note-form textarea'); if (t) t.focus();
      } }, [h('h2', null, 'Start a run'), name, h('div', { class: 'row' }, [role, h('button', { class: 'btn', type: 'submit' }, 'Start run')])]);

      var list = h('ul', { class: 'runlist' }, state.runs.slice().reverse().map(function (r) {
        var ro = roleOf(r.role);
        return h('li', null, h('button', { type: 'button', 'aria-current': r.id === state.active ? 'true' : null,
          onclick: function () { state.active = r.id; filter = { type: '', q: '' }; editing = null; commit(); } }, [
          h('span', { class: 'rn' }, r.name),
          h('span', { class: 'rm' }, (ro ? ro.name : 'No role') + ', ' + (STATUS[r.status] || r.status).toLowerCase() +
            ', ' + (r.notes.length === 1 ? '1 note' : r.notes.length + ' notes'))
        ]));
      }));
      return h('div', { class: 'runs-side' }, [form, state.runs.length ? h('h2', null, 'Your runs') : null, list]);
    }

    function roleSelect(value, label) {
      return h('select', { 'aria-label': label }, [h('option', { value: '' }, 'No role chosen')].concat((NH.roles || []).map(function (r) {
        return h('option', { value: r.id, selected: r.id === value }, r.name);
      })));
    }

    function runView() {
      var r = cur(), box = h('section', { class: 'run', 'aria-label': r ? r.name : 'No run selected' });
      if (!r) {
        box.appendChild(h('p', { class: 'empty' }, 'No run selected. Start one, then add a note whenever you find something worth coming back for.'));
        return box;
      }
      var name = h('input', { type: 'text', class: 'run-name', value: r.name, 'aria-label': 'Run name',
        onchange: function () { r.name = name.value.trim() || r.name; commit(); } });
      var role = roleSelect(r.role, 'Role');
      role.addEventListener('change', function () { r.role = role.value; commit(); });
      var status = h('select', { 'aria-label': 'Status', onchange: function () { r.status = status.value; commit(); } },
        Object.keys(STATUS).map(function (k) { return h('option', { value: k, selected: r.status === k }, STATUS[k]); }));
      box.appendChild(h('div', { class: 'run-head' }, [name,
        h('div', { class: 'run-meta' }, [role, status,
          r.started ? h('span', { class: 'mute' }, 'Started ' + day(r.started)) : null,
          lastPrayer(r) != null ? h('span', { class: 'last-prayer' }, 'Last prayed on turn ' + lastPrayer(r)) : null,
          h('button', { class: 'btn danger', type: 'button', onclick: function () {
            if (!window.confirm('Delete the run "' + r.name + '" and its ' + (r.notes.length === 1 ? '1 note' : r.notes.length + ' notes') + '? This cannot be undone.')) return;
            state.runs = state.runs.filter(function (x) { return x !== r; });
            state.active = state.runs.length ? state.runs[state.runs.length - 1].id : null;
            commit();
          } }, 'Delete run')])]));

      box.appendChild(noteForm(r, null));
      box.appendChild(noteList(r));
      return box;
    }

    // add a note, or edit one in place when n is given
    function noteForm(r, n) {
      var type = h('select', { 'aria-label': 'Kind of note' }, TYPES.map(function (t) {
        return h('option', { value: t.k, selected: n ? n.type === t.k : t.k === 'stash' }, t.g + '  ' + t.t);
      }));
      var where = h('input', { type: 'text', value: n ? n.where : '', placeholder: 'Where: Dlvl 3, Mines 2, Sokoban', 'aria-label': 'Where' });
      var text = h('textarea', { 'aria-label': 'Note', rows: 3, placeholder: TYPE[n ? n.type : 'stash'].hint || '' });
      text.value = n && n.type !== 'prayer' ? n.text : '';
      var turn = h('input', { type: 'number', min: 1, step: 1, inputmode: 'numeric', value: n && n.type === 'prayer' ? n.turn : '',
        placeholder: 'Turn', 'aria-label': 'Turn you prayed on' });
      var turnRow = h('label', { class: 'turn' }, ['Prayed on turn', turn]);
      function sync() {
        var pr = TYPE[type.value].turn;
        text.hidden = where.hidden = !!pr;
        turnRow.hidden = !pr;
        text.placeholder = TYPE[type.value].hint || '';
      }
      type.addEventListener('change', function () { sync(); (TYPE[type.value].turn ? turn : text).focus(); });
      function submit() {
        var k = type.value, rec;
        if (TYPE[k].turn) {
          var tn = parseInt(turn.value, 10);
          if (!(tn > 0)) { turn.focus(); return; }
          rec = { type: k, where: '', text: '', turn: tn };
        } else {
          var v = text.value.trim();
          if (!v) { text.focus(); return; }
          rec = { type: k, where: where.value.trim(), text: v };
          if (n) delete n.turn;
        }
        if (n) { Object.keys(rec).forEach(function (x) { n[x] = rec[x]; }); n.edited = now(); editing = null; }
        else { rec.id = uid(); rec.at = now(); r.notes.push(rec); }
        commit();
        if (!n) { var t = el.querySelector('.note-form select'); if (t) t.focus(); }
      }
      text.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit(); } });
      sync();
      return h('form', { class: 'note-form' + (n ? ' editing' : ''), onsubmit: function (e) { e.preventDefault(); submit(); } }, [
        h('div', { class: 'row' }, [type, where, turnRow]),
        text,
        h('div', { class: 'row' }, [h('button', { class: 'btn', type: 'submit' }, n ? 'Save note' : 'Add note'),
          n ? h('button', { class: 'btn', type: 'button', onclick: function () { editing = null; render(); } }, 'Cancel') : null,
          n ? null : h('span', { class: 'mute' }, 'Saved with the time you add it. Ctrl or ⌘ + Enter adds it too.')])
      ]);
    }

    function noteList(r) {
      var out = h('div', { class: 'notes' });
      if (!r.notes.length) { out.appendChild(h('p', { class: 'empty' }, 'No notes yet for this run.')); return out; }
      var counts = {}; r.notes.forEach(function (n) { counts[n.type] = (counts[n.type] || 0) + 1; });
      if (filter.type && !counts[filter.type]) filter.type = '';
      var chips = h('div', { class: 'note-filter', role: 'group', 'aria-label': 'Show notes of one kind' },
        [h('button', { type: 'button', 'aria-pressed': String(!filter.type), onclick: function () { filter.type = ''; render(); } }, 'All ' + r.notes.length)]
          .concat(TYPES.filter(function (t) { return counts[t.k]; }).map(function (t) {
            return h('button', { type: 'button', 'aria-pressed': String(filter.type === t.k), onclick: function () { filter.type = filter.type === t.k ? '' : t.k; render(); } },
              [h('span', { class: 'g c-' + t.c, 'aria-hidden': 'true' }, t.g), t.t + ' ' + counts[t.k]]);
          })));
      var q = h('input', { type: 'search', value: filter.q, placeholder: 'Search this run', 'aria-label': 'Search notes' });
      q.addEventListener('input', function () { filter.q = q.value; drawItems(); });
      var order = h('div', { class: 'seg', role: 'group', 'aria-label': 'Order of notes' }, [
        h('button', { type: 'button', 'aria-pressed': String(!byLevel), onclick: function () { byLevel = false; NH.store.set('nethack-helper.runs.bylevel', false); render(); } }, 'Newest first'),
        h('button', { type: 'button', 'aria-pressed': String(byLevel), onclick: function () { byLevel = true; NH.store.set('nethack-helper.runs.bylevel', true); render(); } }, 'By level')]);
      out.appendChild(h('div', { class: 'filterbar' }, [chips, order, q]));
      var ol = h('div', { class: 'notes-out' });
      out.appendChild(ol);

      function drawItems() {
        ol.textContent = '';
        var ql = filter.q.trim().toLowerCase();
        var shown = r.notes.slice().reverse().filter(function (n) {
          if (filter.type && n.type !== filter.type) return false;
          return !ql || (noteText(n) + ' ' + n.where).toLowerCase().indexOf(ql) >= 0;
        });
        if (!shown.length) { ol.appendChild(h('p', { class: 'empty' }, 'No notes match.')); return; }
        if (!byLevel) { ol.appendChild(h('ol', { class: 'notelist' }, shown.map(item))); return; }
        // grouped: branch, then level, then the notes in the order written
        var groups = {};
        shown.slice().reverse().forEach(function (n) {
          var p = n.type === 'prayer' ? { b: 10, n: null, label: '' } : place(n.where), k = p.b + '|' + (p.n == null ? 999 : p.n) + '|' + p.label.toLowerCase();
          (groups[k] = groups[k] || { p: p, notes: [] }).notes.push(n);
        });
        var keys = Object.keys(groups).sort(function (a, b) {
          var x = groups[a].p, y = groups[b].p;
          return x.b - y.b || (x.n == null ? 999 : x.n) - (y.n == null ? 999 : y.n) || (x.label < y.label ? -1 : 1);
        });
        var lastB = -1, dl = null;
        keys.forEach(function (k) {
          var g = groups[k];
          if (g.p.b !== lastB) { ol.appendChild(h('h3', { class: 'branch no-id' }, BRANCHES[g.p.b])); dl = h('div', { class: 'levels' }); ol.appendChild(dl); lastB = g.p.b; }
          dl.appendChild(h('section', { class: 'level' }, [g.p.b < 9 ? h('h4', null, g.p.label) : null, h('ol', { class: 'notelist' }, g.notes.map(item))]));
        });
      }
      function item(n) {
          if (editing === n.id) return h('li', { class: 'note' }, noteForm(r, n));
          var t = TYPE[n.type] || TYPE.other;
          return h('li', { class: 'note t-' + t.k }, [
            h('div', { class: 'note-top' }, [badge(t), n.where && !byLevel ? h('span', { class: 'where' }, n.where) : null,
              n.at ? h('time', { datetime: n.at, title: n.edited ? 'Edited ' + when(n.edited) : null }, when(n.at))
                : h('span', { class: 'mute' }, 'Written before notes had times'),
              h('span', { class: 'note-act' }, [
                h('button', { class: 'x', type: 'button', onclick: function () { editing = n.id; render(); } }, 'Edit'),
                h('button', { class: 'x', type: 'button', onclick: function () {
                  if (!window.confirm('Delete this note?')) return;
                  r.notes = r.notes.filter(function (x) { return x !== n; }); commit();
                } }, 'Delete')])]),
            h('p', { class: 'note-text' }, noteText(n))
          ]);
      }
      drawItems();
      return out;
    }

    function backup() {
      var io = h('textarea', { 'aria-label': 'Saved runs', placeholder: 'Paste exported runs here, then press Import.' });
      var msg = h('span', { class: 'mute', role: 'status' });
      return h('details', { class: 'backup' }, [h('summary', null, 'Back up or move your runs'),
        h('p', null, 'Runs are saved in this browser only. Export copies all of them as text you can keep somewhere safe or paste into another browser.'),
        h('div', { class: 'filterbar' }, [
          h('button', { class: 'btn', type: 'button', onclick: function () { io.value = JSON.stringify(state, null, 1); io.select(); msg.textContent = 'Exported below. Copy it somewhere safe.'; } }, 'Export'),
          h('button', { class: 'btn', type: 'button', onclick: function () {
            try {
              var x = JSON.parse(io.value);
              if (!x || !Array.isArray(x.runs)) throw new Error('there is no list of runs in it');
              if (!window.confirm('Replace all ' + state.runs.length + ' runs in this browser with the ' + x.runs.length + ' you pasted?')) return;
              state = x; commit();
            } catch (e) { msg.textContent = 'That is not exported runs: ' + e.message + '.'; }
          } }, 'Import'),
          msg]),
        io]);
    }

    render();
  }

  NH.route('runs', function (view) {
    NH.setTitle('Runs');
    view.className = 'runs-page';
    view.appendChild(h('h1', null, [h('span', { class: 'g c-yellow', 'aria-hidden': 'true' }, '<'), 'Runs']));
    view.appendChild(h('p', { class: 'intro' }, 'Notes for each character you play: stashes, altars, shops, what you identified, how the run ended. Saved in this browser.'));
    var el = h('div', { class: 'wide' });
    view.appendChild(el);
    mount(el);
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY && /^#\/runs/.test(location.hash)) NH.rerender(); });
})();
