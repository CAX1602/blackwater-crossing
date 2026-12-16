/* 《黑水渡口：摆渡人》核心逻辑层 —— 纯状态机，浏览器与 Node 共用 */
(function (root) {
  'use strict';

  var ITEMS = {
    crank:       { name: '摇柄', desc: '一只黄铜摇柄，一头是插销，一头是磨得发亮的木握把。' },
    horn_handle: { name: '汽笛拉柄', desc: '一只沉甸甸的黄铜拉柄，柄身上刻着一只睁着眼的猫头鹰。' },
    ticket_1:    { name: '船票·壹', desc: '去往对岸的旧船票，票根上印着「单程」。角落用铅笔标着「壹」。' },
    ticket_2:    { name: '船票·贰', desc: '去往对岸的旧船票，票根上印着「单程」。角落用铅笔标着「贰」。' },
    ticket_3:    { name: '船票·叁', desc: '去往对岸的旧船票，票根上印着「单程」。角落用铅笔标着「叁」。' }
  };

  var SCENE_NAMES = { pier: '黑水渡口', deck: '夜枭号', hold: '货舱' };

  var VIEWS = {
    'pier.wait':  { room: 'pier', title: '黑水渡口 · 候船区',   left: 'pier.boat',  right: 'pier.boat' },
    'pier.boat':  { room: 'pier', title: '黑水渡口 · 泊位',     left: 'pier.wait',  right: 'pier.wait' },
    'deck.wheel': { room: 'deck', title: '夜枭号 · 驾驶室',     left: 'deck.bow',   right: 'deck.cabin' },
    'deck.cabin': { room: 'deck', title: '夜枭号 · 客舱',       left: 'deck.wheel', right: 'deck.bow' },
    'deck.bow':   { room: 'deck', title: '夜枭号 · 船头',       left: 'deck.cabin', right: 'deck.wheel' },
    'hold.cargo': { room: 'hold', title: '货舱 · 压舱货位',     left: 'hold.engine', right: 'hold.engine' },
    'hold.engine':{ room: 'hold', title: '货舱 · 轮机舱',       left: 'hold.cargo', right: 'hold.cargo' }
  };
  var VIEW_DEFAULT = { pier: 'pier.wait', deck: 'deck.cabin', hold: 'hold.cargo' };

  var HOTSPOT_NAMES = {
    wait_ferryman: '老摆渡人', wait_board: '候船黑板', wait_woman: '抱相框的女人', wait_booth: '售票窗口',
    pier_boat: '夜枭号', pier_mastlamp: '桅顶信号灯', gangplank: '登船跳板', pier_water: '水面',
    wheel_helm: '舵轮与舵机', wheel_compass: '罗盘台', wheel_chart: '海图', wheel_telegraph: '车钟',
    cabin_chest: '船长木箱', cabin_crow: '鸦先生', cabin_keeper: '守夜人', cabin_window: '舷窗', cabin_gangway: '下船的跳板', cabin_hatch: '货舱口',
    bow_horn: '汽笛', bow_rope: '缆绳', bow_sea: '海面',
    cargo_deck: '压舱货位', cargo_up: '回客舱的梯子',
    engine_crank: '摇柄', engine_mill: '轮机'
  };

  var OLD_TICKET_TOTAL = 5;
  var OLD_TICKET_TEXT = {
    wait:   '长椅底下的缝隙里卡着一张褪色的旧船票，票根没有检过。',
    boat:   '系缆桩的绳圈里夹着一张被水泡皱的旧船票。',
    wheel:  '海图架的夹层里滑出一张旧船票，边角被海风咬得发毛。',
    cargo:  '压舱石缝里塞着一张旧船票，盖着 1927 年的检票章。',
    engine: '轮机舱的油布后面贴着一张旧船票，还带着机油味。'
  };

  // ================================================================
  // 谜题 1：舵机皮带（4×4 旋转格）—— 入口＝左侧进入 (2,0)，出口＝右侧离开 (0,3)
  // ================================================================
  var U = 1, R = 2, D = 4, L = 8;
  var GW = 4, GH = 4;
  var BELTS_DEF = [
    /* r0 */ { type: 'elbow',    init: 1 },              // (0,0) 干扰
             { type: 'straight', init: 0 },              // (0,1) 干扰
             { type: 'elbow',    init: 2 },              // (0,2) 干扰
             { type: 'elbow',    sol: 1, init: 3 },      // (0,3) D+R 出口→舵轴
    /* r1 */ { type: 'elbow',    sol: 1, init: 3 },      // (1,0) D+R
             { type: 'elbow',    sol: 2, init: 0 },      // (1,1) L+D
             { type: 'elbow',    sol: 1, init: 3 },      // (1,2) D+R
             { type: 'elbow',    sol: 3, init: 0 },      // (1,3) L+U
    /* r2 */ { type: 'elbow',    sol: 3, init: 0 },      // (2,0) L+U 入口←舵轮
             { type: 'elbow',    sol: 0, init: 2 },      // (2,1) U+R
             { type: 'elbow',    sol: 3, init: 1 },      // (2,2) L+U
             { type: 'straight', init: 1 },              // (2,3) 干扰
    /* r3 */ { type: 'elbow',    init: 0 },              // (3,0) 干扰
             { type: 'straight', init: 1 },              // (3,1) 干扰
             { type: 'elbow',    init: 3 },              // (3,2) 干扰
             { type: 'straight', init: 0 }               // (3,3) 干扰
  ];
  var BELTS_INIT = BELTS_DEF.map(function (d) { return d.init; });
  var BELTS_START = { r: 2, c: 0 }, BELTS_EXIT = { r: 0, c: 3 };

  function rotMask(mask, r) {
    var out = 0;
    for (var d = 0; d < 4; d++) if (mask & (1 << d)) out |= (1 << ((d + r) % 4));
    return out;
  }
  function gridMask(def, idx, rots) {
    return rotMask(def[idx].type === 'elbow' ? (U | R) : (U | D), rots[idx]);
  }
  function gridConnected(rots, def, start, exit) {
    if (!rots) return false;
    var dirs = [{ d: 0, dr: -1, dc: 0, opp: 2 }, { d: 1, dr: 0, dc: 1, opp: 3 }, { d: 2, dr: 1, dc: 0, opp: 0 }, { d: 3, dr: 0, dc: -1, opp: 1 }];
    var seen = {}, queue = [[start.r, start.c, 3]];
    while (queue.length) {
      var cur = queue.shift();
      var r = cur[0], c = cur[1], from = cur[2];
      var key = r + ',' + c + ',' + from;
      if (seen[key]) continue;
      seen[key] = true;
      var m = gridMask(def, r * GW + c, rots);
      if (!(m & (1 << from))) continue;
      for (var i = 0; i < 4; i++) {
        var dir = dirs[i];
        if (dir.d === from) continue;
        if (!(m & (1 << dir.d))) continue;
        var nr = r + dir.dr, nc = c + dir.dc;
        if (nr < 0 || nr >= GH || nc < 0 || nc >= GW) {
          if (dir.d === 1 && r === exit.r && c === exit.c) return true;
          continue;
        }
        queue.push([nr, nc, dir.opp]);
      }
    }
    return false;
  }
  function beltsSolved(state) { return gridConnected(state.belts, BELTS_DEF, BELTS_START, BELTS_EXIT); }
  function initBelts(state) { state.belts = BELTS_INIT.slice(); }
  function rotateBelt(state, idx) {
    if (state.flags.helmOn || !state.belts) return false;
    state.belts[idx] = (state.belts[idx] + 1) % 4;
    if (beltsSolved(state)) { state.flags.helmOn = true; return true; }
    return false;
  }

  // ================================================================
  // 谜题 2：压舱配重（推箱子）—— 7×7，边框是舱壁，三只箱子推到三个圆标
  // 方向：0 上 1 右 2 下 3 左
  // ================================================================
  var SOK_W = 7, SOK_H = 7;
  var SOK_P0 = 24;                 // 玩家初始位置 (3,3)
  var SOK_C0 = [16, 18, 31];       // 木箱初始位置 (2,2) (2,4) (4,3)
  var SOK_TARGETS = [8, 12, 38];   // 目标圆标 (1,1) (1,5) (5,3)
  var SOK_DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  function sokWall(idx) {
    var r = Math.floor(idx / SOK_W), c = idx % SOK_W;
    return r <= 0 || r >= SOK_H - 1 || c <= 0 || c >= SOK_W - 1;
  }
  function sokInit(state) { state.sok = { p: SOK_P0, crates: SOK_C0.slice(), moves: 0 }; }
  function sokSolved(state) {
    if (!state.sok) return false;
    var c = state.sok.crates.slice().sort(function (a, b) { return a - b; });
    for (var i = 0; i < 3; i++) if (c[i] !== SOK_TARGETS[i]) return false;
    return true;
  }
  // 返回 'solved' | 'moved' | false
  function sokStep(state, dir) {
    if (state.flags.ballastOk || !state.sok) return false;
    var d = SOK_DIRS[dir]; if (!d) return false;
    var s = state.sok;
    var pr = Math.floor(s.p / SOK_W), pc = s.p % SOK_W;
    var nr = pr + d[0], nc = pc + d[1];
    if (nr < 0 || nr >= SOK_H || nc < 0 || nc >= SOK_W) return false;
    var np = nr * SOK_W + nc;
    if (sokWall(np)) return false;
    var ci = s.crates.indexOf(np);
    if (ci !== -1) {
      var br = nr + d[0], bc = nc + d[1];
      if (br < 0 || br >= SOK_H || bc < 0 || bc >= SOK_W) return false;
      var bp = br * SOK_W + bc;
      if (sokWall(bp) || s.crates.indexOf(bp) !== -1) return false;
      s.crates[ci] = bp;
    }
    s.p = np; s.moves++;
    if (sokSolved(state)) { state.flags.ballastOk = true; return 'solved'; }
    return 'moved';
  }

  // ================================================================
  // 谜题 3：罗盘三环 —— 三只圆环各带一枚标记，点环顺时针转 45°
  // 基准位：红针=北(0°)，金锚=东北(45°)，白星=西(270°)。三环都回到 0 即对准
  // ================================================================
  var RING_INIT = [3, 6, 2];
  var RING_TARGET = [0, 0, 0];
  function ringsSolved(state) {
    return !!state.rings && state.rings[0] === 0 && state.rings[1] === 0 && state.rings[2] === 0;
  }
  function initRings(state) { state.rings = RING_INIT.slice(); }
  function rotateRing(state, idx) {
    if (state.flags.courseSet || !state.rings) return false;
    state.rings[idx] = (state.rings[idx] + 1) % 8;
    if (ringsSolved(state)) {
      state.flags.courseSet = true;
      addItem(state, 'horn_handle');
      return true;
    }
    return false;
  }

  // ================================================================
  // 谜题 4：船长木箱（3 位数字锁，密码来自灯语：562）
  // ================================================================
  function submitChest(state, digits) {
    if (state.flags.chestOpened) return { ok: true, events: [] };
    if (digits[0] === 5 && digits[1] === 6 && digits[2] === 2) {
      state.flags.chestOpened = true;
      addItem(state, 'ticket_1'); addItem(state, 'ticket_2'); addItem(state, 'ticket_3');
      addNote(state, { id: 'chest_done', title: '船长木箱里的东西', text: '密码 5-6-2（两短、两长、一短）。木箱里是三张旧船票，票根上都印着「单程」。' });
      return {
        ok: true,
        events: S([
          { who: 'narr', text: '咔哒。三只铜轮同时落定，木箱的锁扣弹开了。' },
          { who: 'narr', text: '箱子里整整齐齐码着三张旧船票，票根上印着同一行小字：「单程」。' },
          { who: 'narr', text: '（得到：三张旧船票）' }
        ])
      };
    }
    return { ok: false, msg: '三只铜轮空转了一圈，锁扣纹丝不动。箱盖上刻着四个小字：「灯语所指」。' };
  }

  // ---------------- 基础工具 ----------------
  function newState() {
    return {
      v: 1, scene: 'pier', view: 'pier.wait', inventory: [], flags: {}, notes: [],
      hintsUsed: 0, elapsed: 0, oldTickets: [], belts: null, sok: null, rings: null
    };
  }
  function has(state, id) { return state.inventory.indexOf(id) !== -1; }
  function addItem(state, id) { if (!has(state, id)) state.inventory.push(id); }
  function removeItem(state, id) { var i = state.inventory.indexOf(id); if (i !== -1) state.inventory.splice(i, 1); }
  function addNote(state, note) {
    for (var i = 0; i < state.notes.length; i++) if (state.notes[i].id === note.id) return;
    state.notes.push(note);
  }
  function say(lines) {
    if (typeof lines === 'string') lines = [{ who: 'narr', text: lines }];
    else if (Array.isArray(lines)) lines = lines.map(function (l) { return typeof l === 'string' ? { who: 'narr', text: l } : l; });
    else if (lines) lines = [lines];
    return { t: 'say', lines: lines };
  }
  function S(lines) { return [say(lines)]; }
  function takeOldTicket(state, spot) {
    if (state.oldTickets.indexOf(spot) !== -1) return S('这里没有别的东西了。');
    state.oldTickets.push(spot);
    var n = state.oldTickets.length;
    var ev = [{ who: 'narr', text: OLD_TICKET_TEXT[spot] + '（旧船票 ' + n + '/' + OLD_TICKET_TOTAL + '）' }];
    if (n === OLD_TICKET_TOTAL) ev.push({ who: 'narr', text: '五张旧船票都收齐了。票根上的日期，是很多年前的同一个雾夜。' });
    return [say(ev)];
  }
  // 三张船票是三个独立物品：女人拿「壹」、鸦先生拿「贰」、守夜人拿「叁」
  var TICKET_FOR = { ticketWoman: 'ticket_1', ticketCrow: 'ticket_2', ticketKeeper: 'ticket_3' };
  function isTicket(id) { return id === 'ticket_1' || id === 'ticket_2' || id === 'ticket_3'; }
  function hasAnyTicket(state) { return has(state, 'ticket_1') || has(state, 'ticket_2') || has(state, 'ticket_3'); }
  function giveTicketTo(state, who) {
    var f = state.flags;
    if (!has(state, TICKET_FOR[who])) return false;
    removeItem(state, TICKET_FOR[who]);
    f[who] = true;
    var done = !!(f.ticketWoman && f.ticketCrow && f.ticketKeeper);
    if (done) {
      f.ticketsOk = true;
      addNote(state, { id: 'tickets_done', title: '船票都给出去了', text: '三张船票分别交给了：候船区的女人、客舱里的鸦先生和守夜人。人都齐了。' });
    }
    return done;
  }

  // ---------------- 渡口 · 候船区 ----------------
  function ferrymanHandler(state, item) {
    var f = state.flags;
    if (item) return S({ who: 'ferryman', text: '我用不着这个。' });
    if (!f.briefed) {
      f.briefed = true;
      addNote(state, { id: 'goal', title: '老摆渡人的嘱托', text: '让夜枭号能开：① 驾驶室舵机皮带（4×4 皮带轮）② 货舱压舱箱推回三个圆标 ③ 罗盘三环按海图批注对准 ④ 船长木箱（灯语密码）里取三张船票，发给候船的女人、客舱的鸦先生和守夜人 ⑤ 汽笛装拉柄后拉响 ⑥ 轮机舱找摇柄装到车钟上 ⑦ 解缆，推车钟起航。' });
      addNote(state, { id: 'tips', title: '船上的线索位置', text: '灯语表：候船区黑板。信号灯闪法：泊位看船桅顶。海图批注：驾驶室墙上。摇柄：轮机舱墙上。' });
      return S([
        { who: 'narr', text: '栈桥尽头站着一个披油布斗篷的老人，手里的提灯没有点。' },
        { who: 'ferryman', text: '雾要合上了。今晚这趟船，你来开。' },
        { who: 'you', text: '我不会开船。' },
        { who: 'ferryman', text: '船会教你。先让它能动——驾驶室的舵机皮带松了；货舱的压舱箱也得推回原位。' },
        { who: 'ferryman', text: '再让它认路。驾驶室墙上的海图，标着罗盘该指的朝向。' },
        { who: 'ferryman', text: '汽笛的拉柄，老船长锁进了客舱那只木箱。箱子认灯语——桅顶的信号灯怎么闪，它就怎么开。' },
        { who: 'ferryman', text: '还有三位客人：候船的女人，客舱里的两位。船票一张也不能少。' },
        { who: 'ferryman', text: '都齐了，解缆，推车钟。' }
      ]);
    }
    var miss = missingForDepart(state);
    if (!miss.length) return S({ who: 'ferryman', text: '……都齐了。去推车钟吧。我在这里听着汽笛。' });
    return S({ who: 'ferryman', text: '还差：' + miss.join('、') + '。' });
  }
  function boardHandler(state, item) {
    if (item) return null;
    state.flags.boardRead = true;
    addNote(state, { id: 'rules', title: '渡口守则（黑板）', text: '一、末班船雾起即开。\n二、船资一段记忆，或一张船票。\n三、非摆渡人不得碰舵。' });
    addNote(state, { id: 'signal_chart', title: '灯语表（黑板）', text: '短闪：短×1=2，短×2=5，短×3=8\n长亮：长×1=3，长×2=6，长×3=9' });
    return S([
      { who: 'narr', text: '黑板上是用粉笔写的渡口守则：' },
      { who: 'narr', text: '「一、末班船雾起即开。二、船资一段记忆，或一张船票。三、非摆渡人不得碰舵。」' },
      { who: 'narr', text: '下面还抄着一张灯语表：短×1=2，短×2=5，短×3=8；长×1=3，长×2=6，长×3=9。' }
    ]);
  }
  function boothHandler(state, item) {
    if (item) return null;
    return S('售票窗口的木栅栏放了下来。里面没有人，只有一摞没撕过的票根，和一只落满灰的铜铃。');
  }
  function womanHandler(state, item) {
    var f = state.flags;
    if (item && !isTicket(item)) return null;
    if (f.ticketWoman) return S('她抱着相框，安静得像一截影子。');
    if (isTicket(item) || hasAnyTicket(state)) {
      var done = giveTicketTo(state, 'ticketWoman');
      var ev = [
        { who: 'you', text: '你的票。' },
        { who: 'narr', text: '女人接过船票，用拇指按了按相框。相框里那张模糊的脸，好像朝你笑了一下。' }
      ];
      if (done) ev.push({ who: 'narr', text: '（三张船票都给出去了。）' });
      return S(ev);
    }
    return S('一个穿深色大衣的女人站在黑板旁边，怀里抱着一只旧相框，望着雾。她一句话也不说。');
  }

  // ---------------- 渡口 · 泊位 ----------------
  function boatHandler(state, item) {
    if (item) return null;
    return S('夜枭号。一艘跑了几十年的老渡船，船头漆着一只睁着眼的猫头鹰。它安静地泊在雾里，烟囱是冷的。');
  }
  function mastLampHandler(state, item) {
    if (item) return null;
    state.flags.seqRead = true;
    addNote(state, { id: 'signal_seq', title: '桅顶信号灯', text: '信号灯闪了三组：两下短闪；两下长亮；一下短闪。\n（对照候船区黑板的灯语表。）' });
    return S([
      { who: 'narr', text: '桅顶的信号灯在雾里一明一灭。你仰着头数了数：' },
      { who: 'narr', text: '第一组：短、短。　第二组：长、长。　第三组：短。' },
      { who: 'narr', text: '（它还在循环地闪。次序已经记进笔记里了。）' }
    ]);
  }
  function waterHandler(state, item) {
    if (item) return null;
    return S('黑水很静，静得能听见自己的呼吸。水底的倒影里，渡船的桅灯好像亮着——可你抬头看时，它明明是灭的。');
  }

  // ---------------- 夜枭号 · 驾驶室 ----------------
  function helmHandler(state, item) {
    var f = state.flags;
    if (item) return null;
    if (f.helmOn) return S('舵轮轻了。皮带稳稳地咬着舵轴，一转舵，整条船都跟着应。');
    if (!f.beltsInit) {
      f.beltsInit = true;
      initBelts(state);
      return [
        say([
          { who: 'narr', text: '舵机箱的盖板敞着半边——里面的皮带松脱在滑轮上，缠成一团。' },
          { who: 'narr', text: '（点击方块旋转皮带：把左侧舵轮的动力，一路接到右上角的舵轴。）' }
        ]),
        { t: 'modal', id: 'belts' }
      ];
    }
    if (!state.belts) initBelts(state);
    return [{ t: 'modal', id: 'belts' }];
  }
  function beltsSolvedEvents(state) {
    addNote(state, { id: 'helm_done', title: '舵机接好了', text: '皮带把舵轮和舵轴接上了，舵能用了。' });
    return S([
      { who: 'narr', text: '咔、咔——最后一段皮带套上了滑轮。' },
      { who: 'narr', text: '皮带绷紧，「嗡」地转了起来。舵轮轻轻一震，轴上的锈渣簌簌往下掉。' }
    ]);
  }
  function compassHandler(state, item) {
    var f = state.flags;
    if (item) return null;
    if (f.courseSet) return S('罗盘三针归位。红针钉着北，金锚压着东北，白星指着西——航向锁死了。');
    if (!f.ringsInit) {
      f.ringsInit = true;
      initRings(state);
      return [
        say([
          { who: 'narr', text: '罗盘台的三只圆环被谁拧乱了：红针、金锚、白星，各指着一个不对的方位。' },
          { who: 'narr', text: '（点击圆环旋转，每次转 45°。按海图上的批注把三枚标记转到对应方位。）' }
        ]),
        { t: 'modal', id: 'rings' }
      ];
    }
    if (!state.rings) initRings(state);
    return [{ t: 'modal', id: 'rings' }];
  }
  function ringsSolvedEvents(state) {
    addNote(state, { id: 'course_done', title: '航向对准了', text: '罗盘三针归位。罗盘台下的暗格弹开，里面是一只黄铜拉柄（汽笛拉柄）。' });
    return S([
      { who: 'narr', text: '咔——三枚标记同时落进刻度里。' },
      { who: 'narr', text: '罗盘台下面「啪」地弹开一格暗屉，里面躺着一只沉甸甸的黄铜拉柄，刻着一只睁着眼的猫头鹰。' },
      { who: 'narr', text: '（得到：汽笛拉柄）' }
    ]);
  }
  function chartHandler(state, item) {
    if (item) return null;
    state.flags.chartRead = true;
    addNote(state, { id: 'chart', title: '海图上的批注', text: '「红针指北（N），金锚指东北（NE），白星指西（W）。——船头朝上。」\n航线：自渡口出，向灯而去。' });
    return [{ t: 'modal', id: 'chart' }];
  }
  function telegraphHandler(state, item) {
    var f = state.flags;
    if (item === 'crank' || (!item && !f.telegraphOk && has(state, 'crank'))) {
      if (f.telegraphOk) return S('摇柄已经装好了。');
      removeItem(state, 'crank'); f.telegraphOk = true;
      addNote(state, { id: 'telegraph_done', title: '车钟就位', text: '摇柄装上了车钟，指针跳到了「进」。' });
      return S([{ who: 'narr', text: '你把摇柄插进车钟的轴孔，用力摇了两圈。' }, { who: 'narr', text: '车钟的指针「咔」地跳到了「进」的位置。整条船像是竖起了耳朵。' }]);
    }
    if (item) return null;
    if (!f.telegraphOk) return S('车钟的摇柄不见了，轴孔空着。轮机舱里也许有备用的。');
    if (departReady(state)) { f.endingSeen = true; return [{ t: 'ending' }]; }
    var miss = missingForDepart(state);
    return S('车钟就位了。可现在还开不了船——还差：' + miss.join('、') + '。');
  }

  // ---------------- 夜枭号 · 客舱 ----------------
  function chestHandler(state, item) {
    if (item) return null;
    if (state.flags.chestOpened) return S('木箱空了，只剩一层旧绒布，和一张垫箱底的海图。');
    return [{ t: 'modal', id: 'chest' }];
  }
  function crowHandler(state, item) {
    var f = state.flags;
    if (item && !isTicket(item)) return null;
    if (f.ticketCrow) return S('鸦先生端着空碗望着舷窗外，斗篷上还带着旅馆的柴火味。');
    if (isTicket(item) || hasAnyTicket(state)) {
      var done = giveTicketTo(state, 'ticketCrow');
      var ev = [
        { who: 'you', text: '你的票。' },
        { who: 'narr', text: '你把一张船票放进他的空碗里。鸦先生抬起眼皮。' },
        { who: 'crow', text: '……单程。' },
        { who: 'crow', text: '旅馆的账，今晚两清。' }
      ];
      if (done) ev.push({ who: 'narr', text: '（三张船票都给出去了。）' });
      return S(ev);
    }
    return S('鸦先生把那只空碗搁在膝盖上，盯着它看：「船开了，才有力气熬下一锅汤。」');
  }
  function keeperHandler(state, item) {
    var f = state.flags;
    if (item && !isTicket(item)) return null;
    if (f.ticketKeeper) return S('守夜人把黄铜头盔夹在腋下，站得笔直。面罩里那点微光，正对着舷窗的方向。');
    if (isTicket(item) || hasAnyTicket(state)) {
      var done = giveTicketTo(state, 'ticketKeeper');
      var ev = [
        { who: 'you', text: '你的票。' },
        { who: 'narr', text: '守夜人接过船票，用指节按了按票根。' },
        { who: 'keeper', text: '……灯塔还亮着。' }
      ];
      if (done) ev.push({ who: 'narr', text: '（三张船票都给出去了。）' });
      return S(ev);
    }
    return S('守夜人抱着那只黄铜头盔站在过道里，一动也不动。面罩里只有一点微光。');
  }
  function cabinWindowHandler(state, item) {
    if (item) return null;
    return S('舷窗外是黑水。雾里有一前一后两点光——一点是旅馆的窗，一点是灯塔的灯。它们中间隔着整片湖。');
  }
  function gangwayHandler(state, item) {
    if (item) return null;
    return [{ t: 'goto', scene: 'pier', view: 'pier.boat' }];
  }
  function cabinHatchHandler(state, item) {
    if (item) return null;
    return [{ t: 'goto', scene: 'hold', view: 'hold.cargo' }];
  }

  // ---------------- 夜枭号 · 船头 ----------------
  function hornHandler(state, item) {
    var f = state.flags;
    if (item === 'horn_handle' || (!item && !f.hornReady && has(state, 'horn_handle'))) {
      if (f.hornReady) return S('拉柄已经装好了。');
      removeItem(state, 'horn_handle'); f.hornReady = true;
      addNote(state, { id: 'horn_ready', title: '汽笛就位', text: '汽笛拉柄装好了。拉一下，让雾听见。' });
      return S([{ who: 'narr', text: '你把黄铜拉柄套在汽笛的拉杆上，严丝合缝。拉柄上那只猫头鹰睁着眼。' }]);
    }
    if (item) return null;
    if (!f.hornReady) return S('汽笛的拉杆光秃秃的，缺一只拉柄。老船长大概把它锁进了什么箱子。');
    if (!f.hornBlown) {
      f.hornBlown = true;
      addNote(state, { id: 'horn_done', title: '汽笛响了', text: '汽笛拉响了。低沉的一声长鸣，雾里有什么东西轻轻应了一下。' });
      return S([
        { who: 'narr', text: '你握住拉柄，用力往下一拉——' },
        { who: 'narr', text: '呜————汽笛长鸣了一声，低沉得像从水底传上来的。雾里有什么东西，轻轻应了一下。' }
      ]);
    }
    return S('汽笛的余音还挂在桅杆上没散。');
  }
  function ropeHandler(state, item) {
    if (item) return null;
    var f = state.flags;
    if (f.ropeOff) return S('缆绳已经解开，垂在黑水里。');
    if (f.helmOn && f.ballastOk && f.courseSet && f.hornReady && f.telegraphOk && f.hornBlown && f.ticketsOk) {
      f.ropeOff = true;
      addNote(state, { id: 'rope_done', title: '缆绳解开了', text: '缆绳解开了。回驾驶室推上车钟，就可以起航。' });
      return S([
        { who: 'narr', text: '你解开粗缆绳，最后一圈从系缆桩上滑了下去，「咚」地落进黑水里。' },
        { who: 'narr', text: '船身轻轻一震，像是松了一口气。' }
      ]);
    }
    return S('粗缆绳在系缆桩上缠了三圈。船还没准备好，先别急着解——汽笛、船票、车钟，一样都不能少。');
  }
  function bowSeaHandler(state, item) {
    if (item) return null;
    return S('船头对着雾。雾的深处有一束光在缓缓地转——是灯塔。它一直在那里，只是白天看不见。');
  }

  // ---------------- 货舱 ----------------
  function cargoHandler(state, item) {
    if (item) return null;
    if (state.flags.ballastOk) return S('三只压舱箱稳稳压在三个圆标上，船身平平的，连灯光都不晃了。');
    if (!state.sok) sokInit(state);
    return [{ t: 'modal', id: 'crates' }];
  }
  function cratesSolvedEvents(state) {
    addNote(state, { id: 'ballast_done', title: '压舱配重归位', text: '三只压舱箱都推到了圆标上，船身放平了。' });
    return S([
      { who: 'narr', text: '嘎吱——最后一只木箱挪进了圆标里。' },
      { who: 'narr', text: '整条船轻轻晃了晃，然后稳稳地停平了。甲板上的灯不再斜着晃。' }
    ]);
  }
  function cargoUpHandler(state, item) {
    if (item) return null;
    return [{ t: 'goto', scene: 'deck', view: 'deck.cabin' }];
  }
  function crankHandler(state, item) {
    if (item) return null;
    if (state.flags.crankTaken) return S('工具板上只剩一个空钩子。');
    state.flags.crankTaken = true;
    addItem(state, 'crank');
    return S([
      { who: 'narr', text: '工具板上挂着一只黄铜摇柄，一头是插销，一头是磨得发亮的木握把。' },
      { who: 'narr', text: '（得到：摇柄）' }
    ]);
  }
  function millHandler(state, item) {
    if (item) return null;
    return S('主机擦得发亮，像是一直有人伺候着。它不缺油、不缺零件，等的只是一声车钟——和一只摇柄。');
  }

  // ---------------- 结局条件 ----------------
  function missingForDepart(state) {
    var f = state.flags, m = [];
    if (!f.helmOn) m.push('舵机皮带');
    if (!f.ballastOk) m.push('压舱配重');
    if (!f.courseSet) m.push('罗盘航向');
    if (!f.hornReady) m.push('汽笛拉柄');
    if (!f.telegraphOk) m.push('车钟摇柄');
    if (!f.hornBlown) m.push('拉响汽笛');
    if (!f.ticketsOk) m.push('三张船票');
    if (!f.ropeOff) m.push('解开缆绳');
    return m;
  }
  function departReady(state) {
    var f = state.flags;
    return !!(f.helmOn && f.ballastOk && f.courseSet && f.hornReady && f.telegraphOk && f.hornBlown && f.ticketsOk && f.ropeOff);
  }

  // ---------------- 交互点表 ----------------
  var HANDLERS = {
    wait_ferryman: ferrymanHandler, wait_board: boardHandler, wait_woman: womanHandler, wait_booth: boothHandler,
    pier_boat: boatHandler, pier_mastlamp: mastLampHandler, pier_water: waterHandler,
    gangplank: function (s, it) { return it ? null : [{ t: 'goto', scene: 'deck', view: 'deck.cabin' }]; },
    ticket_wait: function (s, it) { return it ? null : takeOldTicket(s, 'wait'); },
    ticket_boat: function (s, it) { return it ? null : takeOldTicket(s, 'boat'); },

    wheel_helm: helmHandler, wheel_compass: compassHandler, wheel_chart: chartHandler, wheel_telegraph: telegraphHandler,
    ticket_wheel: function (s, it) { return it ? null : takeOldTicket(s, 'wheel'); },

    cabin_chest: chestHandler, cabin_crow: crowHandler, cabin_keeper: keeperHandler, cabin_window: cabinWindowHandler,
    cabin_gangway: gangwayHandler, cabin_hatch: cabinHatchHandler,

    bow_horn: hornHandler, bow_rope: ropeHandler, bow_sea: bowSeaHandler,

    cargo_deck: cargoHandler, cargo_up: cargoUpHandler,
    ticket_cargo: function (s, it) { return it ? null : takeOldTicket(s, 'cargo'); },

    engine_crank: crankHandler, engine_mill: millHandler,
    ticket_engine: function (s, it) { return it ? null : takeOldTicket(s, 'engine'); }
  };

  function interact(state, hs, item) {
    item = item || null;
    var fn = HANDLERS[hs];
    if (!fn) return [];
    var events = fn(state, item);
    if (events === null || events === undefined) return S(item ? '这样东西用不到那儿。' : '什么也没有发生。');
    return events;
  }
  function combine(state, a, b) {
    return S('这两样东西凑不到一块儿。');
  }

  // ---------------- 提示系统 ----------------
  function getHint(state, deep) {
    var f = state.flags;
    function has_(id) { return has(state, id); }
    if (!f.briefed) return deep ? '老摆渡人在候船区的栈桥尽头（画面右侧），点他聊聊。' : '先和老摆渡人谈谈——他站在候船区右边。';
    if (!f.helmOn) return deep ? '上船（泊位的登船跳板→客舱→右转到驾驶室），点舵轮旁的舵机箱：点击方块旋转皮带，把左侧舵轮接到右上角舵轴。' : '驾驶室的舵机皮带松了。走到驾驶室（客舱右转），检查舵轮旁的舵机。';
    if (!f.courseSet) return deep ? '罗盘三环：点圆环旋转 45°，让红针指北（最上）、金锚指东北（右上）、白星指西（正左）。' : '驾驶室的罗盘台被拧乱了。海图上的批注写着三枚标记该指的方位。';
    if (!f.telegraphOk) {
      if (!has_('crank') && !f.crankTaken) return deep ? '货舱的轮机舱：从客舱的货舱口下去，转到轮机舱（另一面），点墙上的工具板拿摇柄。' : '车钟缺一只摇柄。轮机舱的工具板上挂着一只。';
      if (has_('crank')) return deep ? '选中「摇柄」，点驾驶室里的车钟。' : '把摇柄装到驾驶室的车钟上。';
    }
    if (!f.ballastOk) return deep ? '从客舱的货舱口下去（货舱·压舱货位），点地板上的货位：用方向键把三只木箱推到三个圆标上（躲开舱壁）。' : '货舱的压舱箱被挪乱了：把三只木箱推回三个圆标，船身才会放平。';
    if (!f.chestOpened) {
      if (!f.seqRead) return deep ? '回到泊位（客舱的下船跳板），点渡船桅杆顶上的信号灯，记下它闪的次序。' : '船长木箱的密码和灯语有关——先去看看桅顶的信号灯怎么闪。';
      if (!f.boardRead) return deep ? '候船区的黑板上写着灯语表：短×1=2、短×2=5、短×3=8；长×1=3、长×2=6、长×3=9。' : '灯语表在候船区的黑板上。';
      return deep ? '信号灯：两短=5，两长=6，一短=2 → 船长木箱密码 562。' : '把信号灯的三组闪法和黑板上的灯语表对一对：两短、两长、一短。';
    }
    if (!f.ticketsOk) {
      if (!hasAnyTicket(state)) return '打开客舱里的船长木箱，取出三张船票。';
      return deep ? '把三张船票分别交给：候船区黑板旁抱相框的女人（壹）、客舱里的鸦先生（贰）、客舱里的守夜人（叁）——选中船票再点他们。' : '三张船票要发给三位客人：候船区的女人，客舱里的鸦先生和守夜人。';
    }
    if (!f.hornReady) return deep ? '选中「汽笛拉柄」，到船头（驾驶室左转）把它套在汽笛的拉杆上。' : '汽笛还缺拉柄。拿到罗盘暗格里的拉柄后，去船头装上。';
    if (!f.hornBlown) return deep ? '在船头，点已经装好拉柄的汽笛（汽笛拉杆）。' : '拉柄装好了，拉一下船头的汽笛。';
    if (!f.ropeOff) return '其他都齐了：到船头解开系缆桩上的缆绳。';
    if (!f.endingSeen) return deep ? '回驾驶室，点车钟（推车钟）。' : '一切就绪——回驾驶室推上车钟，起航。';
    return '船已经开了。';
  }

  var RL = {
    ITEMS: ITEMS, SCENE_NAMES: SCENE_NAMES, VIEWS: VIEWS, VIEW_DEFAULT: VIEW_DEFAULT, HOTSPOT_NAMES: HOTSPOT_NAMES,
    OLD_TICKET_TOTAL: OLD_TICKET_TOTAL, OLD_TICKET_TEXT: OLD_TICKET_TEXT,
    BELTS_DEF: BELTS_DEF, BELTS_INIT: BELTS_INIT, beltsSolved: beltsSolved, initBelts: initBelts, rotateBelt: rotateBelt, gridMask: gridMask,
    SOK_W: SOK_W, SOK_H: SOK_H, SOK_TARGETS: SOK_TARGETS, SOK_P0: SOK_P0, SOK_C0: SOK_C0,
    sokWall: sokWall, sokInit: sokInit, sokSolved: sokSolved, sokStep: sokStep,
    RING_INIT: RING_INIT, ringsSolved: ringsSolved, initRings: initRings, rotateRing: rotateRing,
    submitChest: submitChest,
    beltsSolvedEvents: beltsSolvedEvents, ringsSolvedEvents: ringsSolvedEvents, cratesSolvedEvents: cratesSolvedEvents,
    missingForDepart: missingForDepart, departReady: departReady, getHint: getHint,
    newState: newState, interact: interact, combine: combine
  };

  if (typeof module !== 'undefined' && module.exports) { module.exports = RL; }
  else { root.RL = RL; }
})(typeof window !== 'undefined' ? window : globalThis);
