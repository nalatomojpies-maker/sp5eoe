/* =====================================================
   MAIRO BLOX - ukryta gra (sokoban) na stronie SP5EOE
   Wejście: przeklikaj wszystkie motywy i kliknij GOTOWY.
   ===================================================== */
(function () {
  'use strict';

  // ---------- plansze ----------
  // # ściana, spacja podłoga, . cel, $ skrzynka, * skrzynka na celu, @ gracz, + gracz na celu
  const LEVELS = [
    ['#####',
     '#   #',
     '# $ #',
     '# .@#',
     '#####'],
    ['######',
     '# .$@#',
     '# # $##',
     '# #   #',
     '###  .#',
     '  #####'],
    ['########',
     '#      #',
     '# .$.  #',
     '# $@$  #',
     '# .$.  #',
     '#      #',
     '#      #',
     '########'],
    ['#######',
     '#    @#',
     '# $##.#',
     '#   # #',
     '# $  .#',
     '###   #',
     '  #####'],
    ['########',
     '#.     #',
     '#   #$##',
     '# . # ##',
     '# $  @ #',
     '#      #',
     '########'],
    ['########',
     '#.#  # #',
     '# .    #',
     '# #    #',
     '# # ## #',
     '#$$    #',
     '#@$  . #',
     '########'],
    ['  #####',
     '###   #',
     '#.@$  #',
     '### $.#',
     '#.##$ #',
     '# # . ##',
     '#$ *$$.#',
     '#   .  #',
     '########'],
    ['#########',
     '#.      #',
     '#    #  #',
     '#.  #@$ #',
     '#    $  #',
     '# #.    #',
     '#   $ # #',
     '#     # #',
     '#########'],
    ['#######',
     '#     ###',
     '# $@$$# #',
     '## ## . #',
     '#   #  .#',
     '# ##  . #',
     '# #     #',
     '#########'],
    ['    #####',
     '    #   #',
     '    #$  #',
     '  ###  $##',
     '  #  $ $ #',
     '### # ## #   ######',
     '#   # ## #####  ..#',
     '# $  $          ..#',
     '##### ### #@##  ..#',
     '    #     #########',
     '    #######'],
  ];

  // ---------- grafika: 4 kolory na motyw ----------
  // 0 = tło, 1 = ciemny, 2 = średni, 3 = jasny (kolory wzięte z motywu strony)
  const THEME_PAL = {
    green: ['#000000', '#0d4a1c', '#1d9a40', '#33ff66'],
    amber: ['#0d0700', '#5a3a00', '#a86f00', '#ffb000'],
    nc:    ['#0000aa', '#00aaaa', '#55ffff', '#ffffff'],
    bbs:   ['#000000', '#aa00aa', '#ff55ff', '#55ffff'],
    mac:   ['#ffffff', '#aaaaaa', '#555555', '#000000'],
  };
  // który znak w rysunku ma który z 4 kolorów
  const MAP = {
    wall:  { r: 2, R: 1, K: 0 },
    floor: { E: 0, D: 1 },
    goal:  { Y: 3, m: 2, c: 3 },
    box:   { K: 0, O: 2, N: 1, Z: 0, W: 3 },
    boxOk: { K: 0, g: 3, G: 2, E: 1, Y: 0 },
    hero:  { r: 3, Y: 2, L: 2, H: 1, D: 1, S: 3, K: 0, C: 2, c: 3, B: 1 },
  };
  const T = 16; // rozmiar kafelka w pikselach

  // każdy znak = jeden piksel, spacja = przezroczysty
  const SPR = {
    wall: [
      'rrrrrrrKrrrrrrrK',
      'RRRRRRRKRRRRRRRK',
      'RRRRRRRKRRRRRRRK',
      'KKKKKKKKKKKKKKKK',
      'rrrKrrrrrrrKrrrr',
      'RRRKRRRRRRRKRRRR',
      'RRRKRRRRRRRKRRRR',
      'KKKKKKKKKKKKKKKK',
      'rrrrrrrKrrrrrrrK',
      'RRRRRRRKRRRRRRRK',
      'RRRRRRRKRRRRRRRK',
      'KKKKKKKKKKKKKKKK',
      'rrrKrrrrrrrKrrrr',
      'RRRKRRRRRRRKRRRR',
      'RRRKRRRRRRRKRRRR',
      'KKKKKKKKKKKKKKKK',
    ],
    floor: [
      'EEEEEEEEEEEEEEEE',
      'EEEEEEEEEEEEEEEE',
      'EEEEEEEEEEEEEEEE',
      'EEEDEEEEEEEEEEEE',
      'EEEEEEEEEEEEEEEE',
      'EEEEEEEEEEEEEEEE',
      'EEEEEEEEEEEEEEEE',
      'EEEEEEEEEEEEEEEE',
      'EEEEEEEEEEEEEEEE',
      'EEEEEEEEEEEEEEEE',
      'EEEEEEEEEEEEEEEE',
      'EEEEEEEEEEEDEEEE',
      'EEEEEEEEEEEEEEEE',
      'EEEEEEEEEEEEEEEE',
      'EEEEEEEEEEEEEEEE',
      'EEEEEEEEEEEEEEEE',
    ],
    goal: [
      '                ',
      '                ',
      '                ',
      '       YY       ',
      '      YmmY      ',
      '     Ym  mY     ',
      '    Ym    mY    ',
      '   Ym  cc  mY   ',
      '   Ym  cc  mY   ',
      '    Ym    mY    ',
      '     Ym  mY     ',
      '      YmmY      ',
      '       YY       ',
      '                ',
      '                ',
      '                ',
    ],
    // drewniana skrzynka ze znakiem zapytania
    box: [
      ' KKKKKKKKKKKKKK ',
      'KOOOOOOOOOOOOOOK',
      'KONNNNNNNNNNNNZK',
      'KONNNWWWWWNNNNZK',
      'KONNWWKKKWWNNNZK',
      'KONNWWKNNWWKNNZK',
      'KONNNKKNNWWKNNZK',
      'KONNNNNNWWKKNNZK',
      'KONNNNNWWKKNNNZK',
      'KONNNNNWWKNNNNZK',
      'KONNNNNNKKNNNNZK',
      'KONNNNNWWNNNNNZK',
      'KONNNNNWWKNNNNZK',
      'KONNNNNNKKNNNNZK',
      'KOZZZZZZZZZZZZZK',
      ' KKKKKKKKKKKKKK ',
    ],
    // skrzynka na polu docelowym (zielona, z „ptaszkiem”)
    boxOk: [
      ' KKKKKKKKKKKKKK ',
      'KggggggggggggggK',
      'KgGGGGGGGGGGGGEK',
      'KgGGGGGGGGGGGGEK',
      'KgGGGGGGGGGYYGEK',
      'KgGGGGGGGGYYKGEK',
      'KgGGGGGGGYYKGGEK',
      'KgGGYYGGYYKGGGEK',
      'KgGGKYYYYKGGGGEK',
      'KgGGGKYYKGGGGGEK',
      'KgGGGGKKGGGGGGEK',
      'KgGGGGGGGGGGGGEK',
      'KgGGGGGGGGGGGGEK',
      'KgGGGGGGGGGGGGEK',
      'KgEEEEEEEEEEEEEK',
      ' KKKKKKKKKKKKKK ',
    ],
    // bohater: krótkofalowiec z anteną i słuchawkami (dwie klatki chodu)
    hero0: [
      '       r        ',
      '      rYr       ',
      '       L        ',
      '       L        ',
      '     HHHHH      ',
      '   DHHHHHHHD    ',
      '  LDSSSSSSSDL   ',
      '  LDSKSSSKSDL   ',
      '   DSSSSSSSD    ',
      '     SSKSS      ',
      '   CCCCCCCCC    ',
      '  SCcCCCCCcCS   ',
      '   CCCCCCCCC    ',
      '    DDD DDD     ',
      '    DDD DDD     ',
      '   BBBB BBBB    ',
    ],
    hero1: [
      '       r        ',
      '      rYr       ',
      '       L        ',
      '       L        ',
      '     HHHHH      ',
      '   DHHHHHHHD    ',
      '  LDSSSSSSSDL   ',
      '  LDSKSSSKSDL   ',
      '   DSSSSSSSD    ',
      '     SSKSS      ',
      '   CCCCCCCCC    ',
      '  SCcCCCCCcCS   ',
      '   CCCCCCCCC    ',
      '   DDD   DDD    ',
      '  BDDD   DDDB   ',
      '  BBB     BBB   ',
    ],
  };

  function makeSprite(rows, flip, map, pal) {
    const c = document.createElement('canvas');
    c.width = T; c.height = T;
    const x = c.getContext('2d');
    rows.forEach((row, j) => {
      for (let i = 0; i < T; i++) {
        const ch = row[flip ? T - 1 - i : i];
        if (ch && ch !== ' ' && map[ch] !== undefined) {
          x.fillStyle = pal[map[ch]];
          x.fillRect(i, j, 1, 1);
        }
      }
    });
    return c;
  }

  function currentTheme() {
    const m = document.body.className.match(/t-(\w+)/);
    return m && THEME_PAL[m[1]] ? m[1] : 'nc';
  }

  const cache = {};
  function sprites() {
    const t = currentTheme();
    if (cache[t]) return cache[t];
    const pal = THEME_PAL[t];
    const sp = {};
    for (const k in SPR) {
      const map = MAP[k.startsWith('hero') ? 'hero' : k];
      sp[k] = makeSprite(SPR[k], false, map, pal);
    }
    sp.hero0L = makeSprite(SPR.hero0, true, MAP.hero, pal);
    sp.hero1L = makeSprite(SPR.hero1, true, MAP.hero, pal);
    return (cache[t] = sp);
  }

  // zmiana motywu w trakcie gry od razu przerysowuje planszę
  new MutationObserver(() => { if (active) draw(); })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // ---------- stan gry ----------
  let active = false;
  let winTimer = null;
  let lvl = 0, W = 0, H = 0;
  let walls, floor, goals, boxes, player, moves, pushes, history, won;
  let facingLeft = false, step = 0;
  const key = (x, y) => y * 100 + x;

  function loadLevel(i) {
    lvl = i;
    const rows = LEVELS[i];
    H = rows.length;
    W = Math.max(...rows.map(r => r.length));
    walls = new Set(); goals = new Set(); boxes = new Set(); floor = new Set();
    const open = new Set();
    rows.forEach((row, y) => {
      for (let x = 0; x < W; x++) {
        const ch = row[x] || ' ';
        const k = key(x, y);
        if (ch === '#') { walls.add(k); continue; }
        open.add(k);
        if (ch === '.' || ch === '*' || ch === '+') goals.add(k);
        if (ch === '$' || ch === '*') boxes.add(k);
        if (ch === '@' || ch === '+') player = { x, y };
      }
    });
    // podłoga = to, do czego da się dojść od gracza; reszta jest „na zewnątrz”
    const stack = [player];
    floor.add(key(player.x, player.y));
    while (stack.length) {
      const p = stack.pop();
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const n = { x: p.x + dx, y: p.y + dy };
        const k = key(n.x, n.y);
        if (open.has(k) && !floor.has(k)) { floor.add(k); stack.push(n); }
      }
    }
    moves = 0; pushes = 0; history = []; won = false; facingLeft = false; step = 0;
    saveProgress(i);
    fit();
    draw();
    info();
  }

  function tryMove(dx, dy) {
    if (won) return;
    if (dx) facingLeft = dx < 0;
    const nx = player.x + dx, ny = player.y + dy;
    const nk = key(nx, ny);
    if (walls.has(nk) || !floor.has(nk)) { draw(); return; }
    let pushed = false;
    if (boxes.has(nk)) {
      const bk = key(nx + dx, ny + dy);
      if (walls.has(bk) || !floor.has(bk) || boxes.has(bk)) { draw(); return; }
      boxes.delete(nk); boxes.add(bk); pushed = true; pushes++;
    }
    history.push({ x: player.x, y: player.y, dx, dy, pushed });
    player = { x: nx, y: ny };
    moves++; step ^= 1;
    if ([...goals].every(g => boxes.has(g))) {
      won = true;
      if (lvl + 1 < LEVELS.length) saveProgress(lvl + 1);
      else {
        saveProgress(0);                       // cała gra ukończona: następnym razem od początku
        clearTimeout(winTimer);
        winTimer = setTimeout(stop, 5000);     // po 5 s powrót do menu
      }
    }
    draw(); info();
  }

  function undo() {
    if (won || !history.length) return;
    const h = history.pop();
    if (h.pushed) {
      boxes.delete(key(player.x + h.dx, player.y + h.dy));
      boxes.add(key(player.x, player.y));
      pushes--;
    }
    player = { x: h.x, y: h.y };
    moves--; step ^= 1;
    draw(); info();
  }

  function next() {
    if (lvl + 1 < LEVELS.length) loadLevel(lvl + 1);
    else stop();
  }

  // ---------- zapis postępu ----------
  function saveProgress(n) { try { localStorage.setItem('blox-level', String(n)); } catch {} }
  function loadProgress() {
    let n = 0;
    try { n = parseInt(localStorage.getItem('blox-level') || '0', 10) || 0; } catch {}
    return Math.min(Math.max(n, 0), LEVELS.length - 1);
  }

  // ---------- rysowanie ----------
  let el = {};
  function draw() {
    const s = sprites();
    const cv = el.canvas, x = cv.getContext('2d');
    x.clearRect(0, 0, cv.width, cv.height);
    for (let y = 0; y < H; y++) {
      for (let xx = 0; xx < W; xx++) {
        const k = key(xx, y);
        const px = xx * T, py = y * T;
        if (walls.has(k)) {
          // ścianę rysujemy tylko wtedy, gdy przylega do podłogi
          let near = false;
          for (let a = -1; a <= 1 && !near; a++)
            for (let b = -1; b <= 1; b++) if (floor.has(key(xx + a, y + b))) { near = true; break; }
          if (near) x.drawImage(s.wall, px, py);
        } else if (floor.has(k)) {
          x.drawImage(s.floor, px, py);
          if (goals.has(k)) x.drawImage(s.goal, px, py);
        }
      }
    }
    boxes.forEach(k => {
      const bx = k % 100, by = Math.floor(k / 100);
      x.drawImage(goals.has(k) ? s.boxOk : s.box, bx * T, by * T);
    });
    const hero = (step ? 'hero1' : 'hero0') + (facingLeft ? 'L' : '');
    x.drawImage(s[hero], player.x * T, player.y * T);
  }

  function info() {
    const final = won && lvl + 1 >= LEVELS.length;
    el.win.hidden = !final;
    el.canvas.style.visibility = final ? 'hidden' : '';
    const left = goals.size - [...goals].filter(g => boxes.has(g)).length;
    el.info.textContent =
      `PLANSZA ${lvl + 1}/${LEVELS.length}   RUCHY ${moves}   PCHNIECIA ${pushes}   ZOSTALO ${left}`;
    if (won) {
      el.msg.textContent = lvl + 1 < LEVELS.length
        ? 'PLANSZA UKONCZONA!  ENTER / DOTKNIJ = DALEJ'
        : 'POWROT DO MENU ZA 5 SEKUND...';
    } else {
      el.msg.textContent = '';
    }
  }

  function fit() {
    const cv = el.canvas;
    cv.width = W * T; cv.height = H * T;
    const availW = Math.max(100, el.wrap.clientWidth - 4);
    const maxH = Math.max(200, Math.min(window.innerHeight * 0.55, 420));
    const sc = Math.max(1, Math.floor(Math.min(availW / cv.width, maxH / cv.height)));
    const scW = Math.min(availW / cv.width, maxH / cv.height);
    // całkowita skala, gdy się mieści; inaczej zmniejszamy płynnie
    const scale = scW >= 1 ? sc : scW;
    cv.style.width = Math.floor(cv.width * scale) + 'px';
    cv.style.height = Math.floor(cv.height * scale) + 'px';
  }

  // ---------- start / wyjście ----------
  let saved = null;
  function start() {
    if (active) return;
    const panel = document.querySelector('.panel');
    const titleSpans = panel.querySelectorAll('.titlebar span');
    const statusSpan = document.querySelector('.status span');
    const h1 = document.querySelector('.box h1');
    saved = {
      h1: h1.textContent,
      panelMin: panel.style.minHeight,
      t0: titleSpans[0].textContent,
      t1: titleSpans[1].textContent,
      status: statusSpan.innerHTML,
      hidden: [...panel.children].filter(c => !c.classList.contains('titlebar')).map(c => [c, c.hidden]),
    };
    panel.style.minHeight = panel.offsetHeight + 'px';
    saved.hidden.forEach(([c]) => { c.hidden = true; });
    titleSpans[0].textContent = 'C:\\GAMES\\BLOX.EXE';
    titleSpans[1].textContent = 'MAIRO BLOX';
    statusSpan.innerHTML = '';
    document.querySelector('.status').style.display = 'none';
    h1.textContent = 'MAIRO BLOX';

    const wrap = document.createElement('div');
    wrap.className = 'blox';
    wrap.innerHTML =
      '<div class="blox-info"></div>' +
      '<div class="blox-board"><canvas></canvas><div class="blox-win" hidden>WYGRANA :)</div></div>' +
      '<div class="blox-msg"></div>' +
      '<div class="blox-pad">' +
        '<button data-a="undo">COFNIJ</button>' +
        '<button data-a="reset">RESET</button>' +
        '<button data-a="exit">WYJDZ</button>' +
      '</div>';
    panel.appendChild(wrap);
    el = {
      wrap, panel,
      canvas: wrap.querySelector('canvas'),
      info: wrap.querySelector('.blox-info'),
      msg: wrap.querySelector('.blox-msg'),
      win: wrap.querySelector('.blox-win'),
    };

    wrap.querySelector('.blox-pad').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      act(b.dataset.a);
    });

    // przesunięcie palcem po planszy = ruch, dotknięcie po wygranej = dalej
    let t0 = null;
    const board = wrap.querySelector('.blox-board');
    board.addEventListener('touchstart', e => {
      const t = e.changedTouches[0]; t0 = { x: t.clientX, y: t.clientY };
    }, { passive: true });
    board.addEventListener('touchend', e => {
      if (!t0) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - t0.x, dy = t.clientY - t0.y;
      t0 = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) { if (won) next(); return; }
      if (Math.abs(dx) > Math.abs(dy)) act(dx > 0 ? 'R' : 'L'); else act(dy > 0 ? 'D' : 'U');
      e.preventDefault();
    });
    board.addEventListener('click', () => { if (won) next(); });

    active = true;
    loadLevel(loadProgress());
  }

  function stop() {
    if (!active) return;
    active = false;
    clearTimeout(winTimer);
    el.wrap.remove();
    const panel = el.panel;
    panel.style.minHeight = saved.panelMin;
    saved.hidden.forEach(([c, h]) => { c.hidden = h; });
    const titleSpans = panel.querySelectorAll('.titlebar span');
    titleSpans[0].textContent = saved.t0;
    titleSpans[1].textContent = saved.t1;
    document.querySelector('.status span').innerHTML = saved.status;
    document.querySelector('.box h1').textContent = saved.h1;
    document.querySelector('.status').style.display = '';
  }

  function act(a) {
    if (a === 'L') tryMove(-1, 0);
    else if (a === 'R') tryMove(1, 0);
    else if (a === 'U') tryMove(0, -1);
    else if (a === 'D') tryMove(0, 1);
    else if (a === 'undo') undo();
    else if (a === 'reset') loadLevel(lvl);
    else if (a === 'exit') stop();
    else if (a === 'next') next();
  }

  // klawiatura: przechwytujemy przed menu strony, gdy gra jest aktywna
  document.addEventListener('keydown', e => {
    if (!active) return;
    const k = e.key;
    const map = {
      ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D',
      a: 'L', d: 'R', w: 'U', s: 'D', A: 'L', D: 'R', W: 'U', S: 'D',
      u: 'undo', U: 'undo', z: 'undo', Z: 'undo', Backspace: 'undo',
      r: 'reset', R: 'reset', Escape: 'exit',
    };
    if (k === 'Enter' || k === ' ') { if (won) next(); }
    else if (map[k]) act(map[k]);
    else return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);

  window.addEventListener('resize', () => { if (active) { fit(); } });

  window.BLOX = { start, stop, isActive: () => active };
})();
