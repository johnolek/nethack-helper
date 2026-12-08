/* NetHack helper — the menu, and the routes for plain content pages.  Loaded
   last; the other scripts register their own routes. */
(function () {
  'use strict';
  var NH = window.NH, h = NH.h;
  var SOKOBAN_URL = 'https://nethack-sokoban.inimical.dev/';

  NH.navSection('Reference', [
    { path: 'monsters', g: 'd', c: 'red', t: 'Monsters', d: 'A card for every monster: level, damage, HP' },
    { path: 'items', g: ')', c: 'cyan', t: 'Items', d: 'Every object by class, with weights and prices' },
    { path: 'commands', g: '#', c: 'gray', t: 'Commands', d: 'Keys, running and travel, how skills work' }
  ]);
  NH.navSection('Identify', [
    { path: 'identify', g: '?', c: 'white', t: 'Identify', d: 'Price, engrave, sink and other tests, by class' }
  ]);
  NH.navSection('Guide', [
    { path: 'guide/basics', g: '@', c: 'white', t: 'Basics', d: 'What the game is, setup, the status line' },
    { path: 'guide/survival', g: '_', c: 'gray', t: 'Survival', d: 'Emergencies, prayer, pets, eating' },
    { path: 'guide/dungeon', g: '>', c: 'white', t: 'The dungeon', d: 'Branches, Sokoban, altars, themed rooms' },
    { path: 'guide/monsters', g: 'd', c: 'red', t: 'Monsters and pets', d: 'Reading a card, common rules, taming' },
    { path: 'guide/items', g: '(', c: 'brown', t: 'Items and shops', d: 'Curses, early finds, weights, shops' }
  ]);
  NH.navSection('Roles', (NH.roleData || []).map(function (r) {
    var n = (NH.roles || []).filter(function (x) { return x.name === r.name; })[0];
    return { path: 'role/' + NH.slug(r.name), g: '@', c: 'white', t: r.name, d: n && n.summary || '' };
  }));
  NH.navSection('Practice', [
    { href: SOKOBAN_URL, g: '0', c: 'white', t: 'Sokoban trainer', d: 'The eight Sokoban levels, in the browser' }
  ]);
  NH.navSection('Your games', [
    { path: 'runs', g: '<', c: 'yellow', t: 'Runs', d: 'Notes for each character: stashes, altars, deaths' }
  ]);

  function contentPage(key) {
    return function (view) {
      var c = NH.content[key];
      NH.setTitle(c.title);
      view.appendChild(h('div', { 'data-toc': '' }));
      var prose = NH.prose(c.html);
      view.appendChild(prose);
      // the page's h1 goes above the contents list
      var h1 = prose.querySelector('h1');
      if (h1) view.insertBefore(h1, view.firstChild);
      var lead = prose.querySelector('.lead');
      if (lead && lead === prose.firstElementChild) { lead.className = 'intro'; view.insertBefore(lead, view.children[1]); }
    };
  }
  NH.route('guide/:id', function (view, p) {
    var key = 'guide/' + p.id;
    if (!NH.content[key]) { view.appendChild(h('h1', null, 'No such guide page')); return; }
    contentPage(key)(view);
  });
  NH.route('commands', contentPage('commands'));
})();
