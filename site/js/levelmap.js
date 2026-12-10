/* NetHack helper — a special level's map, drawn from its des.map as tiles or
   as text, with buttons to flip it.  Written in a page as
   <div data-ui="levelmap" data-level="minend-1"></div>. */
(function () {
  'use strict';
  var NH = window.NH, h = NH.h;

  var SHEET_COLS = 40, SHEET_TILE_PX = 64, TILE_PX = 32;
  var TILE = { floor: 1291, darkFloor: 1292, stairsUp: 1297, fountain: 1313 };
  // the mines walls sit together in the sheet: vertical, horizontal, four corners, cross, four T walls
  var MINES_WALL = 1471;
  // spine_array in src/mkmaze.c fix_wall_spines(), as offsets from MINES_WALL; bits are N=8 S=4 E=2 W=1
  var WALL_BY_SPINES = [0, 1, 1, 1, 0, 3, 2, 8, 0, 5, 4, 7, 0, 9, 10, 6];
  var MARK_COLOR = { door: '#ef5f5f', spot: '#f5e15a', vary: '#5fd7d7' };
  var MAZE_TINT = 'rgba(38, 28, 96, 0.5)';

  /* Coordinates are the ones the level file uses: x then y, counted from 0 at
     the map's top left.  A mark is [label, x, y]. */
  var LEVELS = {
    'minend-1': {
      stairs: [36, 4],
      doors: [['1', 7, 16], ['2', 22, 8], ['3', 26, 8], ['4', 40, 14], ['5', 50, 3], ['6', 51, 16], ['7', 66, 2]],
      spots: [['A', 8, 16], ['B', 13, 7], ['C', 21, 8], ['D', 41, 14], ['E', 50, 4], ['F', 50, 16], ['G', 66, 1]],
      legend: [
        { mark: 'door', label: '1-7', text: 'Secret doors, all locked.' },
        { mark: 'spot', label: 'A-G', text: 'The niches. B has no door. C is behind doors 2 and 3.' },
        { tile: TILE.stairsUp, glyph: '<', text: 'Up stairs, where you arrive.' }
      ]
    },
    'minend-2': {
      stairs: [36, 4],
      doors: [['1', 12, 2], ['2', 11, 6], ['3', 18, 14]],
      spots: [['A', 70, 5], ['B', 69, 4], ['B', 70, 4], ['B', 69, 5], ['C', 10, 7], ['C', 10, 8], ['C', 10, 9]],
      varies: [['v', 55, 14], ['v', 56, 14], ['v', 61, 15], ['v', 52, 5], ['w', 18, 1], ['w', 7, 12], ['w', 8, 12],
        ['w', 7, 13], ['w', 8, 13], ['x', 49, 4], ['x', 21, 5], ['y', 22, 1], ['z', 50, 7], ['z', 51, 7]],
      legend: [
        { mark: 'door', label: '1-3', text: 'Secret doors. 1 and 2 are locked.' },
        { mark: 'spot', label: 'A', text: 'The luckstone, with 2 amethysts, a ruby and a random gem or glass.' },
        { mark: 'spot', label: 'B', text: 'The rest of the treasure: 2 diamonds, 3 emeralds, a ruby and 6 random gems or glass.' },
        { mark: 'spot', label: 'C', text: 'The wine cellar: 6 potions of booze, a potion of object detection and 2 random potions.' },
        { tile: TILE.fountain, glyph: '{', text: 'Fountain.' },
        { tile: TILE.stairsUp, glyph: '<', text: 'Up stairs, where you arrive.' },
        { mark: 'vary', label: 'v w x', text: 'Each letter, in half of games: its squares swap, floor to wall and wall to floor. The v that sits in a wall becomes a locked secret door.' },
        { mark: 'vary', label: 'y z', text: 'In a quarter of games the y square is wall. In another quarter the z squares are.' },
        { rock: true, text: 'Solid rock. A and B are dug out of it.' }
      ]
    },
    'minend-3': {
      fill: '-',
      dark: true,
      stairs: [42, 8],
      lit: [38, 6, 46, 10],
      fixed: [[0, 12, 5, 16], [9, 5, 15, 11], [37, 5, 47, 11], [67, 3, 73, 7]],
      doors: [['1', 37, 8], ['2', 47, 8], ['3', 73, 5], ['4', 2, 13], ['5', 2, 15]],
      spots: [['A', 1, 15], ['B', 68, 6], ['C', 1, 13]],
      legend: [
        { mark: 'door', label: '1-5', text: 'Secret doors. Each is a closed door once found. 1 and 2 are the arrival room’s only exits.' },
        { mark: 'spot', label: 'A B C', text: 'Luckstone spots. The luckstone is at one, a flint stone at another, the third is empty. Both stones sit on a level teleporter.' },
        { tile: TILE.fountain, glyph: '{', text: 'Fountains.' },
        { tile: TILE.stairsUp, glyph: '<', text: 'Up stairs, where you arrive. The room around it is the only lit part of the level.' },
        { maze: true, text: 'Random maze, carved differently each game. Its walls are not where this map shows them.' },
        { text: 'The room around B and the niches at A and C cannot be dug.' }
      ]
    }
  };

  function inRect(rect, x, y) { return x >= rect[0] && y >= rect[1] && x <= rect[2] && y <= rect[3]; }

  /* The level as rows of cells, each { ch, mark, label, fixed, lit }. */
  function cellRows(name) {
    var level = LEVELS[name];
    var rows = NH.levelMaps[name].map(function (row, y) {
      return row.split('').map(function (ch, x) {
        var fixed = !level.fixed || level.fixed.some(function (rect) { return inRect(rect, x, y); });
        var lit = level.lit ? inRect(level.lit, x, y) : !level.dark;
        return { ch: ch, mark: null, label: '', fixed: fixed, lit: lit };
      });
    });
    rows[level.stairs[1]][level.stairs[0]].ch = '<';
    var marks = { door: level.doors, spot: level.spots, vary: level.varies || [] };
    Object.keys(marks).forEach(function (mark) {
      marks[mark].forEach(function (m) {
        var cell = rows[m[2]][m[1]];
        cell.mark = mark;
        cell.label = m[0];
      });
    });
    return rows;
  }

  function flipped(rows, leftRight, topBottom) {
    var out = rows.map(function (row) { return leftRight ? row.slice().reverse() : row; });
    return topBottom ? out.reverse() : out;
  }

  // ------------------------------------------------------------ wall shapes --
  function charAt(rows, x, y, fill) {
    var row = rows[y];
    var cell = row && row[x];
    return cell ? cell.ch : fill;
  }
  function isWall(ch) { return ch === '-' || ch === '|' || ch === 'S'; }
  function isWallOrStone(ch) { return isWall(ch) || ch === ' '; }

  /* extend_spine() in src/mkmaze.c: a wall reaches towards a neighboring
     wall unless both sides of that step are solid too. */
  function spine(rows, x, y, dx, dy, fill) {
    if (!isWall(charAt(rows, x + dx, y + dy, fill))) return 0;
    var solid = function (ax, ay) { return isWallOrStone(charAt(rows, ax, ay, fill)); };
    if (dx) return solid(x, y - 1) && solid(x, y + 1) && solid(x + dx, y - 1) && solid(x + dx, y + 1) ? 0 : 1;
    return solid(x - 1, y) && solid(x + 1, y) && solid(x - 1, y + dy) && solid(x + 1, y + dy) ? 0 : 1;
  }
  function wallTile(rows, x, y, fill) {
    var bits = spine(rows, x, y, 0, -1, fill) << 3 | spine(rows, x, y, 0, 1, fill) << 2 |
      spine(rows, x, y, 1, 0, fill) << 1 | spine(rows, x, y, -1, 0, fill);
    if (!bits) return MINES_WALL + (rows[y][x].ch === '|' ? 0 : 1);
    return MINES_WALL + WALL_BY_SPINES[bits];
  }
  /* The sheet tile for a cell, or null for solid rock. */
  function tileOf(rows, x, y, fill) {
    var cell = rows[y][x];
    if (cell.ch === ' ') return null;
    if (cell.ch === '-' || cell.ch === '|') return wallTile(rows, x, y, fill);
    if (cell.ch === '<') return TILE.stairsUp;
    if (cell.ch === '{') return TILE.fountain;
    return cell.lit ? TILE.floor : TILE.darkFloor;
  }

  // ------------------------------------------------------------------ tiles --
  var sheet = null;
  function whenSheetLoads(draw) {
    if (!sheet) { sheet = new Image(); sheet.src = 'img/tiles64.png'; }
    if (sheet.complete && sheet.naturalWidth) draw();
    else sheet.addEventListener('load', draw);
  }

  function drawTile(ctx, tile, x, y) {
    var sx = tile % SHEET_COLS * SHEET_TILE_PX;
    var sy = Math.floor(tile / SHEET_COLS) * SHEET_TILE_PX;
    ctx.drawImage(sheet, sx, sy, SHEET_TILE_PX, SHEET_TILE_PX, x * TILE_PX, y * TILE_PX, TILE_PX, TILE_PX);
  }
  function drawMark(ctx, cell, x, y) {
    ctx.fillStyle = MARK_COLOR[cell.mark];
    ctx.fillRect(x * TILE_PX, y * TILE_PX, TILE_PX, TILE_PX);
    ctx.fillStyle = '#000';
    ctx.fillText(cell.label, (x + 0.5) * TILE_PX, (y + 0.5) * TILE_PX + 2);
  }
  function drawTiles(canvas, rows, fill) {
    canvas.width = rows[0].length * TILE_PX;
    canvas.height = rows.length * TILE_PX;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = '700 ' + (TILE_PX - 4) + 'px Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    rows.forEach(function (row, y) {
      row.forEach(function (cell, x) {
        if (cell.mark) { drawMark(ctx, cell, x, y); return; }
        var tile = tileOf(rows, x, y, fill);
        if (tile !== null) drawTile(ctx, tile, x, y);
        if (!cell.fixed) { ctx.fillStyle = MAZE_TINT; ctx.fillRect(x * TILE_PX, y * TILE_PX, TILE_PX, TILE_PX); }
      });
    });
  }

  // ------------------------------------------------------------------- text --
  function textClass(cell) {
    if (cell.mark) return 'lm-' + cell.mark;
    if (!cell.fixed) return 'lm-maze';
    if (cell.ch === '{') return 'c-blue';
    if (cell.ch === '<') return 'c-white';
    return '';
  }
  /* One row as text nodes and spans, a span for each run of one class. */
  function textRow(row) {
    var nodes = [], run = '', runClass = '';
    function endRun() {
      if (run) nodes.push(runClass ? h('span', { class: runClass }, run) : document.createTextNode(run));
      run = '';
    }
    row.forEach(function (cell) {
      var cls = textClass(cell);
      if (cls !== runClass) { endRun(); runClass = cls; }
      run += cell.mark ? cell.label : cell.ch;
    });
    endRun();
    nodes.push(document.createTextNode('\n'));
    return nodes;
  }
  function fillText(pre, rows) {
    pre.textContent = '';
    rows.forEach(function (row) { textRow(row).forEach(function (n) { pre.appendChild(n); }); });
  }

  // ----------------------------------------------------------------- legend --
  function legendKey(entry, view) {
    if (entry.mark) return h('span', { class: 'lm-key lm-' + entry.mark }, entry.label);
    if (entry.rock) return h('span', { class: 'lm-key lm-rock-key' + (view === 'tiles' ? ' lm-rock-black' : ''), 'aria-label': view === 'tiles' ? 'Black' : 'Blank' });
    if (entry.maze) return h('span', { class: 'lm-key lm-maze-key', 'aria-label': 'Shaded' }, view === 'tiles' ? '' : '-.-');
    if (entry.tile && view === 'tiles') return h('span', { class: 'lm-key' }, [NH.tile(entry.tile, 20)]);
    if (entry.glyph) return h('span', { class: 'lm-key g' }, entry.glyph);
    return h('span', { class: 'lm-key' });
  }
  function fillLegend(list, level, view) {
    list.textContent = '';
    level.legend.forEach(function (entry) {
      list.appendChild(h('li', null, [legendKey(entry, view), h('span', null, entry.text)]));
    });
  }

  // ----------------------------------------------------------------- widget --
  function toggle(text, onChange) {
    var button = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false' }, text);
    button.addEventListener('click', function () {
      var pressed = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(pressed));
      onChange(pressed);
    });
    return button;
  }

  NH.widgets.levelmap = function (el) {
    var name = el.getAttribute('data-level');
    var level = LEVELS[name];
    var unflipped = cellRows(name);
    var view = 'tiles', leftRight = false, topBottom = false;

    var canvas = h('canvas', { role: 'img', 'aria-label': el.getAttribute('data-label') });
    var pre = h('pre', { class: 'lm-text', hidden: '' });
    var legend = h('ul', { class: 'lm-legend' });
    var tilesButton = h('button', { type: 'button', 'aria-pressed': 'true' }, 'Tiles');
    var textButton = h('button', { type: 'button', 'aria-pressed': 'false' }, 'ASCII');

    function draw() {
      var rows = flipped(unflipped, leftRight, topBottom);
      canvas.hidden = view !== 'tiles';
      pre.hidden = view !== 'text';
      tilesButton.setAttribute('aria-pressed', String(view === 'tiles'));
      textButton.setAttribute('aria-pressed', String(view === 'text'));
      fillLegend(legend, level, view);
      if (view === 'text') fillText(pre, rows);
      else whenSheetLoads(function () { drawTiles(canvas, rows, level.fill || ' '); });
    }
    tilesButton.addEventListener('click', function () { view = 'tiles'; draw(); });
    textButton.addEventListener('click', function () { view = 'text'; draw(); });

    el.className = 'levelmap';
    el.appendChild(h('div', { class: 'lm-bar' }, [
      h('span', { class: 'seg' }, [tilesButton, textButton]),
      toggle('Flip left-right', function (on) { leftRight = on; draw(); }),
      toggle('Flip top-bottom', function (on) { topBottom = on; draw(); })
    ]));
    el.appendChild(h('div', { class: 'lm-scroll' }, [canvas, pre]));
    el.appendChild(legend);
    draw();
  };
})();
