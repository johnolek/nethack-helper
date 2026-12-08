/* NetHack helper — role pages (#/role/<name>): the notes in pages/roles.js
   next to tables generated from the 5.0 source (data/roles-data.js). */
(function () {
  'use strict';
  var NH = window.NH, h = NH.h, cap = NH.cap;
  var RANK_LEVELS = ['1–2', '3–5', '6–9', '10–13', '14–17', '18–21', '22–25', '26–29', '30'];
  var SKILL_ORDER = { 'Grand Master': 5, Master: 4, Expert: 3, Skilled: 2, Basic: 1 };
  var SPELL_SCHOOLS = { 'attack spell': 1, 'healing spell': 1, 'divination spell': 1, 'enchantment spell': 1,
    'cleric spell': 1, 'escape spell': 1, 'matter spell': 1 };
  var OTHER_SKILLS = { 'bare handed combat': 1, 'martial arts': 1, riding: 1, 'two weapon combat': 1 };

  function notesFor(r) { return (NH.roles || []).filter(function (x) { return x.name === r.name; })[0] || {}; }
  function objBySn(sn) { return (NH.objects || []).filter(function (o) { return o.sn === sn; })[0]; }
  function dl(rows) {
    var d = h('dl', { class: 'facts' });
    rows.forEach(function (r) { if (r[1]) { d.appendChild(h('dt', null, r[0])); d.appendChild(h('dd', null, r[1])); } });
    return d;
  }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  function kitTable(items) {
    return h('table', { class: 'kit' }, [h('thead', null, h('tr', null, [h('th', null, 'Item'), h('th', { class: 'num' }, 'How many'), h('th', null, '')])),
      h('tbody', null, items.map(function (it) {
        var o = it.sn && objBySn(it.sn), name = it.name;
        if (it.spe) name = (it.spe > 0 ? '+' : '') + it.spe + ' ' + name;
        var label = o ? h('a', { href: NH.itemHref(o) }, name) : name;
        return h('tr', null, [h('td', { class: 'name' }, h('span', { class: 'itemname' }, [o ? NH.tile(NH.itemTile(o), 32) : NH.tile(1, 32), label])),
          h('td', { class: 'num' }, String(it.qty)), h('td', { class: 'mute' }, it.blessed ? 'blessed' : '')]);
      }))]);
  }

  function rolePage(view, p) {
    var r = (NH.roleData || []).filter(function (x) { return NH.slug(x.name) === p.role; })[0];
    if (!r) {
      NH.setTitle('Role');
      view.appendChild(h('h1', null, 'No such role'));
      view.appendChild(h('p', null, 'There is no role called "' + p.role + '".'));
      return;
    }
    var n = notesFor(r), title = r.name + (r.female ? ' / ' + r.female : '');
    NH.setTitle(r.name);
    view.className = 'role-page';
    view.appendChild(h('h1', null, [h('span', { class: 'g c-white', 'aria-hidden': 'true' }, '@'), title]));
    if (n.summary) view.appendChild(h('p', { class: 'intro' }, n.summary));
    view.appendChild(h('div', { 'data-toc': '' }));
    var prose = h('div', { class: 'prose' });
    view.appendChild(prose);

    var gods = r.gods.filter(function (g) { return g.name; });
    prose.appendChild(dl([
      ['Races', cap(list(r.races))],
      ['Alignments', cap(list(r.aligns))],
      ['Gods', gods.length ? h('span', null, gods.map(function (g, i) {
        return [i ? '; ' : '', cap(g.align) + ': ', h('b', null, g.name), g.goddess ? ' (goddess)' : ''];
      }).reduce(function (a, b) { return a.concat(b); }, [])) : 'Taken from another role at random each game'],
      ['Pet', r.pet ? cap(r.pet) : 'A kitten or a little dog, at random'],
      ['Starting HP', r.hp[0] + ' plus your race\'s bonus'],
      ['Spells use', r.spell.stat === 'Int' ? 'Intelligence' : 'Wisdom'],
      ['Special spell', cap(r.spell.special)]
    ]));

    if (n.notes) prose.insertAdjacentHTML('beforeend', n.notes);
    NH.fillSources(prose);

    prose.appendChild(h('h2', null, 'Starting kit'));
    if (r.inventory.length > 1) {
      prose.appendChild(h('p', null, 'One of these two, at random:'));
      r.inventory.forEach(function (inv) { prose.appendChild(kitTable(inv)); });
    } else prose.appendChild(kitTable(r.inventory[0]));
    if (r.extras.length) prose.appendChild(h('ul', null, r.extras.map(function (e) {
      return h('li', null, e.chance === 'always' ? cap(e.item) + '.' : cap(e.item) + ': ' + e.chance + ' games.');
    })));
    prose.appendChild(h('p', { class: 'mute' }, 'Random items are rolled when the game starts. Each chance is for one game.'));
    prose.appendChild(NH.sources('src/u_init.c ini_inv()'));

    prose.appendChild(h('h2', null, 'Intrinsics by level'));
    if (r.intrinsics.length) prose.appendChild(h('table', null, [h('thead', null, h('tr', null, [h('th', { class: 'num' }, 'Level'), h('th', null, 'You gain'), h('th', null, 'Message')])),
      h('tbody', null, r.intrinsics.map(function (x) {
        return h('tr', null, [h('td', { class: 'num' }, String(x.level)), h('td', null, cap(x.what)),
          h('td', null, x.msg ? h('span', { class: 'msg' }, x.msg) : h('span', { class: 'mute' }, 'from the start'))]);
      }))]));
    else prose.appendChild(h('p', null, 'None from the role.'));
    var races = r.races.map(function (rc) {
      var xs = (NH.raceIntrinsics || {})[rc] || [];
      return xs.length ? cap(rc) + ': ' + xs.map(function (x) { return x.what + (x.level > 1 ? ' at XL' + x.level : ''); }).join(', ') : null;
    }).filter(Boolean);
    if (races.length) prose.appendChild(h('p', null, 'Your race adds its own. ' + races.join('. ') + '.'));
    prose.appendChild(NH.sources('Intrinsic · src/attrib.c adjabil()'));

    prose.appendChild(h('h2', null, 'Skills'));
    prose.appendChild(h('p', null, ['The highest level each skill can reach. Skills not listed cannot be trained. How skills advance is on the ',
      h('a', { href: '#/commands/how-skills-work' }, 'Commands'), ' page.']));
    var groups = [['Weapons', function (s) { return !SPELL_SCHOOLS[s] && !OTHER_SKILLS[s]; }], ['Spell schools', function (s) { return SPELL_SCHOOLS[s]; }],
      ['Other', function (s) { return OTHER_SKILLS[s]; }]];
    var wrap = h('div', { class: 'skills' });
    groups.forEach(function (g) {
      var rows = r.skills.filter(function (s) { return g[1](s[0]); })
        .sort(function (a, b) { return SKILL_ORDER[b[1]] - SKILL_ORDER[a[1]] || (a[0] < b[0] ? -1 : 1); });
      if (!rows.length) return;
      wrap.appendChild(h('table', null, [h('thead', null, h('tr', null, [h('th', null, g[0]), h('th', null, 'Up to')])),
        h('tbody', null, rows.map(function (s) {
          return h('tr', null, [h('td', null, cap(s[0].replace(' spell', '').replace('cleric', 'clerical'))), h('td', null, s[1])]);
        }))]));
    });
    prose.appendChild(wrap);
    prose.appendChild(NH.sources('Skill · src/weapon.c skill_init()'));

    prose.appendChild(h('h2', null, 'Spellcasting'));
    prose.appendChild(h('p', null, 'Each of these numbers adds to the chance that a spell fails.'));
    prose.appendChild(dl([
      ['Base penalty', String(r.spell.base)],
      ['Metal body armor', '+' + r.spell.armor + ', or +' + Math.floor(r.spell.armor / 2) + ' with a robe over it'],
      ['Robe without metal body armor', '−' + r.spell.armor],
      ['Any shield', '+' + r.spell.shield],
      ['Healing spells', r.spell.heal ? (r.spell.heal > 0 ? '+' : '') + r.spell.heal : 'no change'],
      [cap(r.spell.special), String(r.spell.special_bonus)]
    ]));
    prose.appendChild(NH.sources('Spellcasting · src/spell.c percent_success()'));

    var q = r.quest;
    prose.appendChild(h('h2', null, 'Quest'));
    prose.appendChild(h('p', null, 'A magic portal on a level 6 or 7 below the Oracle leads to the quest. The leader lets you in at experience level 14 with an alignment record of at least 20.'));
    function mon(name) {
      var m = (NH.monsters || []).filter(function (x) { return x.name === name; })[0];
      return m ? h('a', { href: '#/monster/' + NH.monSlug(m) }, cap(name)) : cap(name || '');
    }
    prose.appendChild(dl([
      ['Home', cap(q.home)], ['Leader', mon(q.leader)], ['Guardians', mon(q.guardian)],
      ['Goal', cap(q.goal)], ['Nemesis', mon(q.nemesis)],
      ['Enemies', h('span', null, q.enemies.map(function (e, i) { return [i ? ', ' : '', mon(e)]; }).reduce(function (a, b) { return a.concat(b); }, []))],
      ['Also', q.enemy_classes.length ? 'Other monsters of the ' + list(q.enemy_classes) + ' kinds' : ''],
      ['Artifact', q.artifact]
    ]));
    prose.appendChild(NH.sources('Quest · dat/dungeon.lua The Quest · include/quest.h MIN_QUEST_LEVEL · src/quest.c ok_to_quest()'));

    prose.appendChild(h('h2', null, 'Rank titles'));
    prose.appendChild(h('table', { class: 'ranks' }, [h('thead', null, h('tr', null, [h('th', { class: 'num' }, 'Levels'), h('th', null, 'Title')])),
      h('tbody', null, r.ranks.map(function (k, i) {
        return h('tr', null, [h('td', { class: 'num' }, RANK_LEVELS[i]), h('td', null, k[0] + (k[1] ? ' / ' + k[1] : ''))]);
      }))]));
    prose.appendChild(NH.sources('Rank · src/botl.c rank_of()'));
  }

  NH.route('role/:role', rolePage);
})();
