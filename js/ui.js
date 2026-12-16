/* 《黑水渡口：摆渡人》UI 交互层：渲染、事件队列、字幕对话、物品栏、谜题弹窗、过场与结局 */
(function () {
  'use strict';
  var RL = window.RL, Art = window.Art;
  var SAVE_KEY = 'blackwater_save_v1';

  var state = null;
  var selected = null;
  var busy = false;
  var inGame = false;
  var modalCtl = null;
  var dlg = null;
  var cine = null;
  var hintState = null;

  var $ = function (id) { return document.getElementById(id); };
  var stage, tooltip, dlgEl, inventoryEl, invInfo, modalLayer, fade, cinema, titleScreen, gameEl, roomName;
  var turnLeftEl, turnRightEl;

  function show(el) { el.classList.remove('hidden'); }
  function hide(el) { el.classList.add('hidden'); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ---------------- 存档 ----------------
  function save() { if (!state) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }
  function loadSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || s.v !== 1 || !RL.SCENE_NAMES[s.scene]) return null;
      if (!Array.isArray(s.oldTickets)) s.oldTickets = [];
      if (!s.view || !RL.VIEWS[s.view] || RL.VIEWS[s.view].room !== s.scene) s.view = RL.VIEW_DEFAULT[s.scene] || 'pier.wait';
      return s;
    } catch (e) { return null; }
  }
  function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } }

  // ---------------- 计时 ----------------
  setInterval(function () {
    if (state && inGame && !document.hidden && !state.flags.endingSeen) {
      state.elapsed = (state.elapsed || 0) + 1;
      if (state.elapsed % 15 === 0) save();
    }
  }, 1000);

  // ---------------- 视角 / 渲染 ----------------
  function viewOf() {
    if (!state) return null;
    var v = RL.VIEWS[state.view];
    if (!v || v.room !== state.scene) {
      state.view = RL.VIEW_DEFAULT[state.scene] || 'pier.wait';
      v = RL.VIEWS[state.view];
    }
    return v;
  }
  function renderTurnButtons() {
    if (!state) return;
    var v = viewOf(); if (!v) return;
    turnLeftEl.classList.toggle('hidden', !v.left || !RL.VIEWS[v.left]);
    turnRightEl.classList.toggle('hidden', !v.right || !RL.VIEWS[v.right]);
  }
  function renderTopbar() {
    var v = viewOf();
    roomName.textContent = v ? v.title : (RL.SCENE_NAMES[state.scene] || '');
  }
  function renderScene() {
    viewOf();
    stage.innerHTML = Art.scene(state.view, state);
  }
  function renderInventory() {
    var html = '';
    state.inventory.forEach(function (id) {
      var it = RL.ITEMS[id];
      if (!it) return;
      html += '<div class="inv-slot' + (selected === id ? ' selected' : '') + '" data-item="' + id + '" title="' + esc(it.name) + '">' +
        Art.itemIcon(id) + '<span class="inv-label">' + esc(it.name) + '</span></div>';
    });
    if (!state.inventory.length) html = '<div class="inv-empty">背包空空的——四处点点看吧。</div>';
    inventoryEl.innerHTML = html;
    updateInvInfo();
  }
  function updateInvInfo() {
    if (selected && RL.ITEMS[selected]) {
      invInfo.textContent = '已选中「' + RL.ITEMS[selected].name + '」：' + RL.ITEMS[selected].desc;
      invInfo.style.color = '#ffd98a';
    } else {
      invInfo.textContent = '点击物品选中，再点击场景中的东西使用；两件物品可以互相组合。';
      invInfo.style.color = '';
    }
  }
  function renderAll() {
    if (!state) return;
    renderTurnButtons();
    renderTopbar();
    renderScene();
    renderInventory();
    tooltip.classList.add('hidden');
  }
  function turnView(dir) {
    if (!state || busy || modalCtl || !inGame) return;
    var v = viewOf(); if (!v) return;
    var target = dir < 0 ? v.left : v.right;
    if (!target || !RL.VIEWS[target]) return;
    state.view = target;
    save();
    renderScene(); renderTopbar(); renderTurnButtons();
    tooltip.classList.add('hidden');
    stage.classList.remove('turn-l', 'turn-r');
    void stage.offsetWidth;
    stage.classList.add(dir < 0 ? 'turn-l' : 'turn-r');
    setTimeout(function () { stage.classList.remove('turn-l', 'turn-r'); }, 300);
  }

  // ---------------- 字幕式对话（自动播放、不阻塞操作） ----------------
  var WHO_NAMES = { ferryman: '老摆渡人', crow: '鸦先生', keeper: '守夜人', you: '你', hint: '提示' };
  var dlgTimer = null;
  var dlgHover = false;
  function clearDlgTimer() { if (dlgTimer) { clearTimeout(dlgTimer); dlgTimer = null; } }
  function scheduleAdvance() {
    clearDlgTimer();
    if (!dlg || dlgHover) return;
    var line = dlg.lines[dlg.idx];
    var len = (line && line.text) ? line.text.length : 10;
    var dur = Math.max(1600, Math.min(6200, 1200 + len * 95));
    dlgTimer = setTimeout(function () { advanceDialogue(); }, dur);
  }
  function flushDialogue() { clearDlgTimer(); dlg = null; hide(dlgEl); }
  function showDialogue(lines, cb) {
    clearDlgTimer();
    dlg = { lines: lines, idx: 0, cb: cb || null };
    show(dlgEl);
    renderDlgLine();
  }
  function renderDlgLine() {
    if (!dlg) return;
    var line = dlg.lines[dlg.idx] || { who: 'narr', text: '' };
    var whoEl = $('dlg-who'), textEl = $('dlg-text');
    if (line.who && WHO_NAMES[line.who]) {
      whoEl.textContent = WHO_NAMES[line.who];
      whoEl.className = 'who-' + line.who;
      whoEl.style.display = '';
    } else {
      whoEl.style.display = 'none';
    }
    textEl.textContent = line.text;
    textEl.className = (line.who === 'narr' || !line.who) ? 'narr' : '';
    textEl.style.animation = 'none';
    void textEl.offsetWidth;
    textEl.style.animation = '';
    scheduleAdvance();
  }
  function advanceDialogue() {
    if (!dlg) return;
    dlg.idx++;
    if (dlg.idx >= dlg.lines.length) {
      var cb = dlg.cb;
      clearDlgTimer();
      dlg = null;
      hide(dlgEl);
      if (cb) cb();
    } else {
      renderDlgLine();
    }
  }

  // ---------------- 场景切换淡入淡出 ----------------
  function fadeTransition(mid, cb) {
    fade.classList.add('active');
    setTimeout(function () {
      try { if (mid) mid(); } finally {
        setTimeout(function () {
          fade.classList.remove('active');
          if (cb) cb();
        }, 360);
      }
    }, 310);
  }

  // ---------------- 事件队列 ----------------
  function startEvents(events, done) {
    events = events || [];
    var i = 0;
    busy = true;
    function next() {
      if (i >= events.length) {
        busy = false; save(); renderAll();
        if (done) done();
        return;
      }
      var e = events[i++];
      if (e.t === 'say') {
        showDialogue(e.lines, null);
        next();
      } else if (e.t === 'goto') {
        busy = true;
        fadeTransition(function () {
          state.scene = e.scene;
          state.view = (e.view && RL.VIEWS[e.view]) ? e.view : (RL.VIEW_DEFAULT[e.scene] || 'pier.wait');
          renderAll();
          save();
        }, next);
      } else if (e.t === 'modal') {
        flushDialogue();
        busy = true;
        openModal(e.id, next);
      } else if (e.t === 'ending') {
        busy = false;
        flushDialogue();
        hide(gameEl);
        playEnding();
      } else {
        next();
      }
    }
    next();
  }

  // ---------------- 弹窗 ----------------
  var PZ_IDS = { belts: 1, crates: 1, rings: 1 };
  function solvedEventsFor(id) {
    if (id === 'belts') return RL.beltsSolvedEvents(state);
    if (id === 'crates') return RL.cratesSolvedEvents(state);
    if (id === 'rings') return RL.ringsSolvedEvents(state);
    return [];
  }
  function openModal(id, onClose) {
    modalCtl = { id: id, onClose: onClose || null };
    var html = '', title = '', sub = '';
    if (id === 'belts') { title = '舵机 · 皮带传动'; sub = '接通舵轮与舵轴'; html = Art.beltsHTML(state); }
    else if (id === 'crates') { title = '压舱配重'; sub = '把三只木箱推回三个圆标'; html = Art.cratesHTML(state); }
    else if (id === 'rings') { title = '罗盘台'; sub = '按海图批注对准三枚标记'; html = Art.ringsHTML(state); }
    else if (id === 'chest') { title = '船长木箱'; sub = '三只数字铜轮，各 0–9'; modalCtl.digits = [0, 0, 0]; html = Art.chestHTML(); }
    else if (id === 'chart') { title = '海图'; html = Art.chartHTML(); }
    modalLayer.innerHTML = '<div class="modal-card modal-' + id + '" data-modal-id="' + id + '">' +
      '<button class="modal-close" data-close-modal aria-label="关闭">×</button>' +
      '<div class="modal-title">' + title + '</div>' +
      (sub ? '<div class="modal-sub">' + sub + '</div>' : '') + html + '</div>';
    modalLayer.classList.remove('hidden');
  }
  function hideModalLayer() {
    modalLayer.classList.add('hidden');
    modalLayer.innerHTML = '';
  }
  function modalSuccess(events) {
    var ctl = modalCtl; if (!ctl) return;
    modalCtl = null; hideModalLayer();
    var outer = ctl.onClose; ctl.onClose = null;
    startEvents(events || [], function () { if (outer) outer(); });
  }
  function closeModalGeneric() {
    var ctl = modalCtl; if (!ctl) return;
    modalCtl = null; hideModalLayer();
    if (ctl.justSolved && ctl.onClose) {
      var outer = ctl.onClose; ctl.onClose = null;
      startEvents(solvedEventsFor(ctl.id), function () { if (outer) outer(); });
    } else if (ctl.onClose) {
      var f = ctl.onClose; ctl.onClose = null; f();
    } else {
      save(); renderAll();
    }
  }
  function modalMsg(text, bad) {
    var el = $('modal-msg');
    if (el) { el.textContent = text || ''; el.className = 'modal-msg'; }
    if (bad) {
      var card = modalLayer.querySelector('.modal-card');
      if (card) { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); }
    }
  }
  function bumpDigit(prefix, idx, delta) {
    if (!modalCtl || !modalCtl.digits) return;
    modalCtl.digits[idx] = (modalCtl.digits[idx] + delta + 10) % 10;
    var el = document.getElementById(prefix + '-d' + idx);
    if (el) el.textContent = modalCtl.digits[idx];
    var msg = $('modal-msg'); if (msg && msg.textContent) msg.textContent = '';
  }
  function rerenderPz() {
    var old = modalLayer.querySelector('.pz-wrap');
    if (old && modalCtl && PZ_IDS[modalCtl.id]) old.outerHTML = Art.pzHTML(modalCtl.id, state);
  }
  function sokMove(dir) {
    if (!modalCtl || modalCtl.id !== 'crates' || state.flags.ballastOk) return;
    var res = RL.sokStep(state, dir);
    if (!res) return;
    if (res === 'solved') modalCtl.justSolved = true;
    save(); rerenderPz();
  }

  // ---------------- 笔记 ----------------
  function journalHTML() {
    var s = state;
    var notes = s.notes.map(function (n) {
      return '<div class="note-item"><h4>' + esc(n.title) + '</h4><p>' + esc(n.text) + '</p></div>';
    }).join('');
    if (!notes) notes = '<div class="note-item"><p>还没有记下任何线索。和场景里的东西互动会自动记在这里。</p></div>';
    var t = s.elapsed || 0, mins = Math.floor(t / 60), secs = t % 60;
    return '<div class="journal">' +
      '<div class="journal-meta">旧船票 ' + s.oldTickets.length + ' / ' + RL.OLD_TICKET_TOTAL + '　·　已游玩 ' + mins + ' 分 ' + (secs < 10 ? '0' : '') + secs + ' 秒　·　使用提示 ' + s.hintsUsed + ' 次</div>' +
      '<div class="journal-notes">' + notes + '</div>' +
      '<div class="journal-foot">' +
      '<button class="btn btn-small btn-danger" data-restart>' + (modalCtl && modalCtl.confirmRestart ? '再点一次：确认重新开始' : '重新开始游戏') + '</button>' +
      '<button class="btn btn-small btn-primary" data-close-modal>合上笔记</button>' +
      '</div></div>';
  }
  function openJournal() {
    modalCtl = { id: 'journal', onClose: null, confirmRestart: false };
    renderJournalModal();
    show(modalLayer);
  }
  function renderJournalModal() {
    modalLayer.innerHTML = '<div class="modal-card modal-journal">' +
      '<button class="modal-close" data-close-modal aria-label="关闭">×</button>' +
      '<div class="modal-title">线索笔记</div>' + journalHTML() + '</div>';
  }

  // ---------------- 提示 ----------------
  function onHint() {
    if (!state || busy || modalCtl || !inGame) return;
    var shallow = RL.getHint(state, false), deep = RL.getHint(state, true);
    var text;
    if (hintState === shallow && deep && deep !== shallow) text = deep;
    else { text = shallow; hintState = shallow; }
    state.hintsUsed = (state.hintsUsed || 0) + 1;
    save();
    showDialogue([{ who: 'hint', text: text }], function () { });
  }

  // ---------------- 过场 / 结局 ----------------
  var INTRO_LINES = [
    '雾从湖面漫上来。渡口的老灯只照着三步远。',
    '老渡口没有名字。来往的船，都叫这里「黑水渡口」。',
    '上一任摆渡人把提灯放在你脚边——今晚，由你来开船。'
  ];
  function startCinema(lines, finalHTML, cb) {
    cine = { lines: lines, idx: 0, finalHTML: finalHTML || '', cb: cb || null, phase: 'lines' };
    cinema.innerHTML = '';
    show(cinema);
    showCineLine();
  }
  function showCineLine() {
    if (!cine) return;
    if (cine.idx >= cine.lines.length) {
      if (cine.finalHTML) {
        cinema.innerHTML = '<div class="end-card">' + cine.finalHTML + '</div>';
        cine.phase = 'final';
      } else {
        var cb = cine.cb; cine = null;
        hide(cinema); cinema.innerHTML = '';
        if (cb) cb();
      }
      return;
    }
    cinema.innerHTML = '<div class="cine-line">' + esc(cine.lines[cine.idx]) + '</div><div class="cine-hint">点击 / 空格 继续</div>';
  }
  function advanceCinema() {
    if (!cine || cine.phase === 'final') return;
    cine.idx++;
    showCineLine();
  }
  function playEnding() {
    clearSave();
    var tk = state.oldTickets.length;
    var lines = [
      '你推上车钟。铛、铛、铛——三声船钟落进雾里。',
      '缆绳松开，夜枭号滑进黑水。汽笛长鸣，雾向两边退开。',
      '湖岸的旅馆亮着一扇窗，礁岛上的灯塔转着一束光。两道灯之间，渡船正正地穿过去。',
      '鸦先生把那只空碗放在船头，碗里不知什么时候盛满了月光。',
      '守夜人把黄铜头盔端正地戴好。面罩里那点微光，熄了。',
      '抱相框的女人把相框翻过来给你看——照片上，是年轻的老摆渡人，和你。',
      '船靠了对岸。老摆渡人吹熄了灯：「到了。下船吧。」'
    ];
    if (tk >= RL.OLD_TICKET_TOTAL) lines.push('五张旧船票从口袋里滑出来，在水面上排成一座小小的桥。它们认得回家的路。');
    lines.push('——三部曲，终。');
    var t = state.elapsed || 0, mm = Math.floor(t / 60), ss = t % 60;
    var rank = (state.hintsUsed === 0 && tk >= RL.OLD_TICKET_TOTAL) ? '新摆渡人'
      : (state.hintsUsed === 0 ? '掌舵人' : (state.hintsUsed <= 2 ? '夜航学徒' : '滞留的旅客'));
    var finalHTML = '<div class="end-pre">— 三 部 曲 · 终 —</div>' +
      '<h1 class="end-title">黑水渡口 · 摆渡人</h1>' +
      '<div class="end-rank">「' + rank + '」</div>' +
      '<div class="end-stats"><span>用时 ' + mm + ' 分 ' + (ss < 10 ? '0' : '') + ss + ' 秒</span><span>提示 ' + (state.hintsUsed || 0) + ' 次</span><span>旧船票 ' + tk + ' / ' + RL.OLD_TICKET_TOTAL + '</span></div>' +
      '<div class="end-quote">「船资是一段记忆；每一张船票，都是单程。」</div>' +
      '<div class="end-btns"><button class="btn btn-big btn-primary" data-again>再玩一次</button></div>';
    startCinema(lines, finalHTML);
  }

  // ---------------- 开始 / 继续 / 标题 ----------------
  function resetTransient() {
    selected = null; busy = false; modalCtl = null; hintState = null;
    clearDlgTimer(); dlg = null; dlgHover = false;
    hide(dlgEl);
    if (dlgEl) $('dlg-text').textContent = '';
    if (modalLayer) hideModalLayer();
    if (fade) fade.classList.remove('active');
    if (cinema) { hide(cinema); cinema.innerHTML = ''; cine = null; }
  }
  function startNew() {
    clearSave();
    resetTransient();
    state = RL.newState();
    inGame = true;
    $('title-bg').innerHTML = '';
    hide(titleScreen); show(gameEl);
    renderAll(); save();
    startCinema(INTRO_LINES, '', function () { save(); });
  }
  function continueGame() {
    var s = loadSave();
    if (!s) return startNew();
    resetTransient();
    state = s; inGame = true;
    $('title-bg').innerHTML = '';
    hide(titleScreen); show(gameEl);
    renderAll();
  }
  function showTitle() {
    inGame = false; state = null;
    resetTransient();
    hide(gameEl); hide(titleScreen);
    $('title-bg').innerHTML = Art.titleBG();
    var s = loadSave();
    if (s && !s.flags.endingSeen) show($('btn-continue')); else hide($('btn-continue'));
    show(titleScreen);
  }

  // ---------------- 交互事件 ----------------
  function onHotspotClick(id) {
    if (!state || busy || modalCtl || !inGame) return;
    var item = selected;
    flushDialogue();
    var events = RL.interact(state, id, item);
    if (item) selected = null;
    save();
    renderAll();
    startEvents(events);
  }
  function onInventoryClick(ev) {
    if (!state || busy || modalCtl || !inGame) return;
    var slot = ev.target.closest ? ev.target.closest('.inv-slot') : null;
    if (!slot) return;
    var id = slot.getAttribute('data-item');
    if (!selected) { selected = id; renderInventory(); return; }
    if (selected === id) { selected = null; renderInventory(); return; }
    var a = selected, b = id;
    selected = null;
    flushDialogue();
    var events = RL.combine(state, a, b);
    save();
    renderAll();
    startEvents(events);
  }

  // ---------------- 弹窗内点击（事件代理） ----------------
  function onModalClick(ev) {
    var t = ev.target.closest ? ev.target.closest('[data-belt],[data-sok],[data-sok-reset],[data-ring],[data-chest-up],[data-chest-down],[data-chest-confirm],[data-close-modal],[data-restart]') : null;
    if (!t) {
      if (ev.target === modalLayer) closeModalGeneric();
      return;
    }
    if (t.classList.contains('modal-close') || t.hasAttribute('data-close-modal')) { closeModalGeneric(); return; }
    if (t.hasAttribute('data-restart')) {
      if (!modalCtl) return;
      if (!modalCtl.confirmRestart) { modalCtl.confirmRestart = true; renderJournalModal(); }
      else { modalCtl = null; hideModalLayer(); clearSave(); startNew(); }
      return;
    }
    if (!modalCtl) return;
    var attr, solvedNow = false;
    if ((attr = t.getAttribute('data-belt')) !== null) {
      if (modalCtl.id !== 'belts') return;
      solvedNow = RL.rotateBelt(state, parseInt(attr, 10));
      if (solvedNow) modalCtl.justSolved = true;
      save(); rerenderPz(); return;
    }
    if ((attr = t.getAttribute('data-sok')) !== null) {
      sokMove(parseInt(attr, 10)); return;
    }
    if (t.hasAttribute('data-sok-reset')) {
      if (modalCtl.id !== 'crates' || state.flags.ballastOk) return;
      RL.sokInit(state); save(); rerenderPz(); return;
    }
    if ((attr = t.getAttribute('data-ring')) !== null) {
      if (modalCtl.id !== 'rings') return;
      solvedNow = RL.rotateRing(state, parseInt(attr, 10));
      if (solvedNow) modalCtl.justSolved = true;
      save(); rerenderPz(); return;
    }
    if ((attr = t.getAttribute('data-chest-up')) !== null) return bumpDigit('chest', +attr, 1);
    if ((attr = t.getAttribute('data-chest-down')) !== null) return bumpDigit('chest', +attr, -1);
    if (t.hasAttribute('data-chest-confirm')) {
      var res = RL.submitChest(state, modalCtl.digits);
      if (res.ok) modalSuccess(res.events); else modalMsg(res.msg, true);
      return;
    }
  }

  // ---------------- 初始化 ----------------
  function init() {
    stage = $('stage'); tooltip = $('tooltip'); dlgEl = $('dlg'); inventoryEl = $('inventory');
    invInfo = $('inv-info'); modalLayer = $('modal-layer'); fade = $('fade'); cinema = $('cinema');
    titleScreen = $('title-screen'); gameEl = $('game'); roomName = $('room-name');
    turnLeftEl = $('turn-left'); turnRightEl = $('turn-right');

    turnLeftEl.addEventListener('click', function () { turnView(-1); });
    turnRightEl.addEventListener('click', function () { turnView(1); });

    $('btn-new').addEventListener('click', startNew);
    $('btn-continue').addEventListener('click', continueGame);
    $('btn-journal').addEventListener('click', function () {
      if (!state || busy || modalCtl || !inGame) return;
      openJournal();
    });
    $('btn-hint').addEventListener('click', onHint);

    dlgEl.addEventListener('click', advanceDialogue);
    dlgEl.addEventListener('mouseenter', function () { dlgHover = true; clearDlgTimer(); });
    dlgEl.addEventListener('mouseleave', function () { dlgHover = false; scheduleAdvance(); });
    inventoryEl.addEventListener('click', onInventoryClick);
    inventoryEl.addEventListener('mouseover', function (ev) {
      var slot = ev.target.closest ? ev.target.closest('.inv-slot') : null;
      if (slot && state && !selected && RL.ITEMS[slot.getAttribute('data-item')]) {
        var it = RL.ITEMS[slot.getAttribute('data-item')];
        invInfo.textContent = it.name + '：' + it.desc;
        invInfo.style.color = '#e6d4ae';
      }
    });
    inventoryEl.addEventListener('mouseleave', updateInvInfo);

    stage.addEventListener('click', function (ev) {
      var g = ev.target.closest ? ev.target.closest('.hs') : null;
      if (!g) return;
      var id = g.getAttribute('data-hs');
      if (id) onHotspotClick(id);
    });
    stage.addEventListener('mousemove', function (ev) {
      if (!state || busy || modalCtl || !inGame) { tooltip.classList.add('hidden'); return; }
      var g = ev.target.closest ? ev.target.closest('.hs') : null;
      var label = g ? g.getAttribute('data-label') : null;
      if (label) {
        var rect = stage.getBoundingClientRect();
        tooltip.textContent = selected && RL.ITEMS[selected] ? '用「' + RL.ITEMS[selected].name + '」→ ' + label : label;
        tooltip.style.left = (ev.clientX - rect.left) + 'px';
        tooltip.style.top = (ev.clientY - rect.top - 8) + 'px';
        tooltip.classList.remove('hidden');
      } else {
        tooltip.classList.add('hidden');
      }
    });
    stage.addEventListener('mouseleave', function () { tooltip.classList.add('hidden'); });

    modalLayer.addEventListener('click', onModalClick);
    cinema.addEventListener('click', function (ev) {
      if (ev.target.closest && ev.target.closest('[data-again]')) {
        hide(cinema); cinema.innerHTML = ''; cine = null;
        startNew();
        return;
      }
      advanceCinema();
    });

    document.addEventListener('keydown', function (ev) {
      // 推箱子弹窗里的方向键 / WASD
      if (modalCtl && modalCtl.id === 'crates') {
        var map = { ArrowUp: 0, w: 0, W: 0, ArrowRight: 1, d: 1, D: 1, ArrowDown: 2, s: 2, S: 2, ArrowLeft: 3, a: 3, A: 3 };
        if (ev.key in map) { ev.preventDefault(); sokMove(map[ev.key]); return; }
      }
      if (ev.key === ' ' || ev.key === 'Enter') {
        if (cine && !cinema.classList.contains('hidden')) { ev.preventDefault(); advanceCinema(); return; }
        if (dlg) { ev.preventDefault(); advanceDialogue(); return; }
      } else if (ev.key === 'ArrowLeft') {
        if (inGame && !modalCtl && !(cine && !cinema.classList.contains('hidden'))) { ev.preventDefault(); turnView(-1); }
      } else if (ev.key === 'ArrowRight') {
        if (inGame && !modalCtl && !(cine && !cinema.classList.contains('hidden'))) { ev.preventDefault(); turnView(1); }
      } else if (ev.key === 'Escape') {
        if (modalCtl) { ev.preventDefault(); closeModalGeneric(); }
      }
    });

    // 手机竖屏提示层
    var btnLand = $('btn-try-landscape');
    if (btnLand) btnLand.addEventListener('click', function () {
      function lockLandscape() {
        try {
          if (screen.orientation && screen.orientation.lock) {
            var p = screen.orientation.lock('landscape');
            if (p && p.catch) p.catch(function () { });
          }
        } catch (e) { /* ignore */ }
      }
      try {
        var rootEl = document.documentElement;
        if (rootEl.requestFullscreen) {
          var req = rootEl.requestFullscreen();
          if (req && req.then) req.then(lockLandscape, lockLandscape);
          else lockLandscape();
        } else {
          lockLandscape();
        }
      } catch (e) { lockLandscape(); }
    });
    var btnPort = $('btn-portrait-ok');
    if (btnPort) btnPort.addEventListener('click', function () { document.body.classList.add('allow-portrait'); });

    showTitle();
  }

  // 调试 / 自动化测试钩子
  window.__Blackwater = {
    getState: function () { return state; },
    setState: function (s) { state = s; inGame = true; hide(titleScreen); show(gameEl); resetTransientKeepState(); renderAll(); },
    resetTransientKeepState: resetTransientKeepState,
    clickHotspot: function (id) { onHotspotClick(id); },
    turnView: function (d) { turnView(d); },
    isBusy: function () { return busy; },
    hasDialogue: function () { return !!dlg; },
    hasModal: function () { return !!modalCtl; },
    getModal: function () { return modalCtl; }
  };
  function resetTransientKeepState() { selected = null; busy = false; modalCtl = null; clearDlgTimer(); dlg = null; dlgHover = false; hide(dlgEl); hideModalLayer(); hide(cinema); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
