/* NetHack helper — the start page (#/): search, and a few quick ways in. */
(function () {
  'use strict';
  var NH = window.NH, h = NH.h;
  var HURRY = [
    { href: '#/guide/survival/prayer', g: '!', c: 'red', t: 'About to die', d: 'Prayer, Elbereth, leaving the level' },
    { href: '#/identify/price', g: '$', c: 'yellow', t: 'A shopkeeper named a price', d: 'Turn it into a short list' },
    { href: '#/identify/wand/the-engrave-test', g: '/', c: 'cyan', t: 'An unknown wand', d: 'The engrave test' },
    { href: '#/monsters', g: 'd', c: 'red', t: 'Something new is coming', d: 'Its card: level, damage, HP' },
    { href: '#/guide/survival/eating', g: '%', c: 'orange', t: 'Can I eat this?', d: 'Corpse safety' },
    { href: '#/runs', g: '<', c: 'yellow', t: 'Note a stash or an altar', d: 'Notes for the run you are playing' }
  ];
  NH.route('', function (view) {
    NH.setTitle('');
    view.className = 'home';
    var prompt = NH.searchPrompt('q');
    var rest = h('div');
    view.appendChild(h('h1', { class: 'visually-hidden' }, 'NetHack helper'));
    view.appendChild(prompt.form);
    view.appendChild(prompt.results);
    view.appendChild(rest);
    rest.appendChild(h('h2', null, 'In a hurry'));
    rest.appendChild(h('ul', { class: 'jump' }, HURRY.map(function (i) {
      return h('li', null, h('a', { href: i.href }, [h('span', { class: 'g c-' + i.c, 'aria-hidden': 'true' }, i.g),
        h('span', null, [h('span', { class: 't' }, i.t), h('span', { class: 'd' }, i.d)])]));
    })));
    prompt.input.addEventListener('input', function () { rest.hidden = prompt.input.value.trim().length >= 2; });
  });
})();
