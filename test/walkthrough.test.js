/* 《黑水渡口：摆渡人》Node 自动化测试：通关 + 谜题单元 + 提示引导 + 模糊测试 + 视角一致性 */
const assert = require('assert');
const RL = require('../js/logic.js');

let passed = 0;
function ok(cond, msg) { assert.ok(cond, msg); passed++; }
function eq(a, b, msg) { assert.strictEqual(a, b, msg); passed++; }
function hasModal(events) { return events.some(e => e.t === 'modal'); }
function hasSay(events) { return events.some(e => e.t === 'say'); }

// ============ 1. 完整通关 ============
const s = RL.newState();
eq(s.scene, 'pier'); eq(s.view, 'pier.wait');
eq(RL.OLD_TICKET_TOTAL, 5);

// 候船区
let ev = RL.interact(s, 'wait_board'); ok(hasSay(ev)); ok(s.notes.some(n => n.id === 'rules') && s.notes.some(n => n.id === 'signal_chart'));
ev = RL.interact(s, 'wait_booth'); ok(hasSay(ev));
ev = RL.interact(s, 'wait_woman'); ok(hasSay(ev) && !s.flags.ticketWoman, 'woman idle before tickets');
ev = RL.interact(s, 'wait_ferryman'); ok(s.flags.briefed, 'briefed'); ok(s.notes.some(n => n.id === 'goal'));
ev = RL.interact(s, 'wait_ferryman'); ok(hasSay(ev));
ev = RL.interact(s, 'ticket_wait'); eq(s.oldTickets.length, 1);
ev = RL.interact(s, 'ticket_wait'); eq(s.oldTickets.length, 1, 'no dup old ticket');

// 泊位
ev = RL.interact(s, 'pier_boat'); ok(hasSay(ev));
ev = RL.interact(s, 'pier_water'); ok(hasSay(ev));
ev = RL.interact(s, 'pier_mastlamp'); ok(s.flags.seqRead && s.notes.some(n => n.id === 'signal_seq'));
ev = RL.interact(s, 'ticket_boat'); eq(s.oldTickets.length, 2);
ev = RL.interact(s, 'gangplank'); eq(ev[0].t, 'goto'); eq(ev[0].scene, 'deck'); eq(ev[0].view, 'deck.cabin');

// 客舱
ev = RL.interact(s, 'cabin_window'); ok(hasSay(ev));
ev = RL.interact(s, 'cabin_crow'); ok(hasSay(ev));
ev = RL.interact(s, 'cabin_keeper'); ok(hasSay(ev));
ev = RL.interact(s, 'cabin_chest'); ok(hasModal(ev), 'chest modal');
let res = RL.submitChest(s, [5, 6, 1]); eq(res.ok, false); ok(!s.flags.chestOpened);
res = RL.submitChest(s, [5, 6, 2]); eq(res.ok, true);
ok(s.flags.chestOpened && ['ticket_1', 'ticket_2', 'ticket_3'].every(id => s.inventory.includes(id)), 'got three separate tickets from chest');
ok(!s.inventory.includes('tickets'), 'no bundled tickets item');
ev = RL.interact(s, 'cabin_hatch'); eq(ev[0].view, 'hold.cargo'); eq(ev[0].scene, 'hold');

// 货舱 · 压舱货位（推箱子）
ev = RL.interact(s, 'cargo_deck'); ok(hasModal(ev), 'crates modal'); ok(Array.isArray(s.sok.crates) && s.sok.p === RL.SOK_P0);
const SOK_SOL = [2, 0, 0, 3, 2, 3, 0, 1, 1, 1, 2, 1, 0];
SOK_SOL.forEach((d, k) => {
  const r = RL.sokStep(s, d);
  if (k < SOK_SOL.length - 1) ok(r === 'moved' && !s.flags.ballastOk, 'sok mid ' + k + ' got ' + r);
  else ok(r === 'solved' && s.flags.ballastOk, 'sok solved on last move');
});
ok(RL.sokStep(s, 0) === false, 'sok locked after solved');
ev = RL.cratesSolvedEvents(s); ok(hasSay(ev));
ev = RL.interact(s, 'ticket_cargo'); eq(s.oldTickets.length, 3);
// 轮机舱
ev = RL.interact(s, 'engine_mill'); ok(hasSay(ev));
ev = RL.interact(s, 'ticket_engine'); eq(s.oldTickets.length, 4);
ev = RL.interact(s, 'engine_crank'); ok(s.inventory.includes('crank'), 'got crank');
ev = RL.interact(s, 'engine_crank'); ok(hasSay(ev));
ev = RL.interact(s, 'cargo_up'); eq(ev[0].scene, 'deck'); eq(ev[0].view, 'deck.cabin');

// 驾驶室：舵机皮带
ev = RL.interact(s, 'wheel_helm'); ok(hasModal(ev), 'belts modal'); ok(Array.isArray(s.belts) && !RL.beltsSolved(s));
ok(RL.rotateBelt(s, 15) === false && !s.flags.helmOn, 'decoy rotate');
const BELTS_SOL = [[8, 3], [4, 1], [5, 2], [9, 0], [10, 3], [6, 1], [7, 3], [3, 1]];
let solvedNow = false;
BELTS_SOL.forEach(([idx, sol], k) => {
  let guard = 0;
  while (s.belts[idx] !== sol) { if (RL.rotateBelt(s, idx)) solvedNow = true; guard++; assert.ok(guard < 8); }
});
if (!solvedNow) solvedNow = RL.beltsSolved(s);
ok(solvedNow && s.flags.helmOn, 'belts solved -> helmOn');
ok(RL.rotateBelt(s, 0) === false, 'no rotate after helmOn');
ev = RL.beltsSolvedEvents(s); ok(hasSay(ev));

// 罗盘三环
ev = RL.interact(s, 'wheel_compass'); ok(hasModal(ev), 'rings modal'); ok(JSON.stringify(s.rings) === JSON.stringify(RL.RING_INIT) && !RL.ringsSolved(s));
const RING_NEED = [5, 2, 6]; // 3->0(+5), 6->0(+2), 2->0(+6)
solvedNow = false;
RING_NEED.forEach((times, idx) => {
  for (let k = 0; k < times; k++) { if (RL.rotateRing(s, idx)) solvedNow = true; }
});
ok(solvedNow && s.flags.courseSet, 'rings solved -> courseSet');
ok(s.inventory.includes('horn_handle'), 'rings reward horn_handle');
ok(RL.rotateRing(s, 0) === false, 'no rotate after solved');
ev = RL.ringsSolvedEvents(s); ok(hasSay(ev));

// 海图 + 旧船票
ev = RL.interact(s, 'wheel_chart'); ok(hasModal(ev)); ok(s.notes.some(n => n.id === 'chart'));
ev = RL.interact(s, 'ticket_wheel'); eq(s.oldTickets.length, 5, 'all old tickets');

// 车钟装摇柄
ev = RL.interact(s, 'wheel_telegraph'); ok(s.flags.telegraphOk && !s.inventory.includes('crank'), 'telegraph crank installed');
ok(hasSay(ev));
ev = RL.interact(s, 'wheel_telegraph'); ok(hasSay(ev) && !s.flags.endingSeen, 'not ready yet');

// 船头：汽笛 & 缆绳
ev = RL.interact(s, 'bow_sea'); ok(hasSay(ev));
ev = RL.interact(s, 'bow_horn'); ok(s.flags.hornReady && !s.inventory.includes('horn_handle'), 'horn handle installed');
ev = RL.interact(s, 'bow_horn'); ok(s.flags.hornBlown, 'horn blown');
ev = RL.interact(s, 'bow_rope'); ok(hasSay(ev) && !s.flags.ropeOff, 'rope refused before everything ready');

// 发船票：客舱两人 + 候船区女人
ev = RL.interact(s, 'cabin_crow'); ok(s.flags.ticketCrow && !s.inventory.includes('ticket_2') && s.inventory.includes('ticket_1') && s.inventory.includes('ticket_3'), 'crow takes ticket_2, one ticket consumed');
ev = RL.interact(s, 'cabin_keeper'); ok(s.flags.ticketKeeper && !s.inventory.includes('ticket_3') && s.inventory.includes('ticket_1'), 'keeper takes ticket_3');
ev = RL.interact(s, 'cabin_crow'); ok(hasSay(ev), 'crow idle after ticket');
ev = RL.interact(s, 'cabin_gangway'); eq(ev[0].scene, 'pier'); eq(ev[0].view, 'pier.boat');
ev = RL.interact(s, 'wait_woman'); ok(s.flags.ticketWoman && s.flags.ticketsOk && !['ticket_1', 'ticket_2', 'ticket_3'].some(id => s.inventory.includes(id)), 'tickets all given, inventory empty of tickets');
ev = RL.interact(s, 'wait_woman'); ok(hasSay(ev), 'woman idle after ticket');

// 解缆 & 起航
ev = RL.interact(s, 'bow_rope'); ok(s.flags.ropeOff, 'rope off');
ok(RL.departReady(s), 'depart ready');
eq(JSON.stringify(RL.missingForDepart(s)), '[]');
ev = RL.interact(s, 'wheel_telegraph'); eq(ev[0].t, 'ending');
ok(s.flags.endingSeen, 'ending triggered');
console.log('PASS walkthrough: ' + passed + ' assertions');

// ============ 2. 谜题单元测试 ============
{
  // 皮带
  ok(RL.BELTS_INIT.length === 16 && !RL.beltsSolved({ belts: RL.BELTS_INIT, flags: {} }), 'belts init unsolved');
  const pathIdx = [3, 4, 5, 6, 7, 8, 9, 10];
  const solMap = { 3: 1, 4: 1, 5: 2, 6: 1, 7: 3, 8: 3, 9: 0, 10: 3 };
  const pset = new Set(pathIdx);
  RL.BELTS_DEF.forEach((d, i) => {
    if (pset.has(i)) { ok(typeof d.sol === 'number' && d.init !== d.sol, 'belts path cell ' + i + ' init!=sol'); ok(d.sol === solMap[i], 'belts sol map ' + i); }
    else ok(d.sol === undefined, 'belts decoy ' + i + ' has no sol');
  });
  // 入口/出口位置：(2,0) 左进，(0,3) 右出；确认初始未解
  ok(!RL.beltsSolved({ belts: RL.BELTS_INIT, flags: {} }), 'belts init still unsolved');
}
{
  // 推箱子
  const st = RL.newState();
  ok(RL.sokSolved(st) === false && st.sok === null, 'sok empty state');
  RL.sokInit(st);
  ok(st.sok.p === 24 && JSON.stringify(st.sok.crates) === JSON.stringify([16, 18, 31]), 'sok init layout');
  ok(!RL.sokSolved(st), 'sok init unsolved');
}
{
  // 重新做推箱子单元（上面那条墙判定写错了，这里正式校验）
  const st = RL.newState(); RL.sokInit(st);
  eq(RL.sokWall(0), true, '(0,0) is wall');
  eq(RL.sokWall(1), true, '(0,1) is wall');
  eq(RL.sokWall(8), false, '(1,1) is floor/target');
  eq(RL.sokWall(24), false, '(3,3) is floor');
  eq(RL.sokWall(48), true, '(6,6) is wall');
  ok(JSON.stringify(st.sok.crates.map(c => c).sort((a, b) => a - b)) !== JSON.stringify(RL.SOK_TARGETS), 'crates not on targets');
  // 非法移动：从 (3,3) 向左到 (3,2) 空位是合法的；向上 (2,3) 空位合法；向下推箱合法
  eq(RL.sokStep(st, 1), 'moved'); // 右移到 (3,4)
  eq(st.sok.p, 25);
  eq(RL.sokStep(st, 1), 'moved'); // 右移到 (3,5)
  eq(st.sok.p, 26);
  eq(RL.sokStep(st, 1), false, 'wall blocks at right');
  RL.sokInit(st);
  eq(RL.sokStep(st, 2), 'moved', 'push down moves crate');
  ok(st.sok.crates.indexOf(38) !== -1, 'crate moved onto (5,3) target');
  ok(!RL.sokSolved(st), 'one crate placed, not solved yet');
  const w = RL.newState(); RL.sokInit(w);
  eq(RL.sokStep(w, 1), 'moved'); eq(RL.sokStep(w, 1), 'moved');
  eq(RL.sokStep(w, 1), false, 'wall blocks push');
}
{
  // 罗盘三环
  const st = RL.newState(); RL.initRings(st);
  ok(!RL.ringsSolved(st), 'rings init unsolved');
  eq(JSON.stringify(st.rings), JSON.stringify([3, 6, 2]));
  ok(RL.rotateRing(st, 0) === false && st.rings[0] === 4, 'ring 0 rotates +1');
  // 把 0 号环再转 4 次回到 0（共 5 次：3→4→5→6→7→0）；但 1、2 环还没对 → 仍不解
  for (let k = 0; k < 4; k++) RL.rotateRing(st, 0);
  ok(!RL.ringsSolved(st) && !st.flags.courseSet, 'only ring0 aligned -> not solved');
  for (let k = 0; k < 2; k++) RL.rotateRing(st, 1);
  ok(!st.flags.courseSet, 'two rings aligned -> not solved');
  let last = false;
  for (let k = 0; k < 6; k++) last = RL.rotateRing(st, 2) || last;
  ok(last && st.flags.courseSet && st.inventory.includes('horn_handle'), 'all rings aligned -> courseSet + handle');
  ok(RL.rotateRing(st, 0) === false, 'rings locked after solved');
}
console.log('PASS puzzle units');

// ============ 3. 提示引导通关 ============
{
  const t = RL.newState();
  const run = (hs, item) => RL.interact(t, hs, item);
  let hints = 0, sokIdx = 0;
  for (let step = 0; step < 120; step++) {
    const h = RL.getHint(t, step % 2 === 0);
    ok(typeof h === 'string' && h.length > 3, 'hint non-empty at step ' + step);
    hints++;
    const f = t.flags;
    if (!f.briefed) { run('wait_ferryman'); continue; }
    if (!f.helmOn) {
      if (!f.beltsInit) { run('wheel_helm'); continue; }
      let moved = false;
      for (let i = 0; i < 16 && !f.helmOn; i++) {
        const d = RL.BELTS_DEF[i]; if (d.sol === undefined || t.belts[i] === d.sol) continue;
        RL.rotateBelt(t, i); moved = true; break;
      }
      if (!moved && !f.helmOn) ok(RL.beltsSolved(t), 'belts should be solved');
      continue;
    }
    if (!f.courseSet) {
      if (!f.ringsInit) { run('wheel_compass'); continue; }
      let moved = false;
      for (let i = 0; i < 3 && !f.courseSet; i++) {
        if (t.rings[i] !== 0) { RL.rotateRing(t, i); moved = true; break; }
      }
      if (!moved && !f.courseSet) ok(RL.ringsSolved(t), 'rings should be solved');
      continue;
    }
    if (!f.telegraphOk) {
      if (!t.inventory.includes('crank') && !f.crankTaken) { run('engine_crank'); continue; }
      run('wheel_telegraph'); continue;
    }
    if (!f.ballastOk) {
      if (!t.sok) { run('cargo_deck'); continue; }
      const SOK_SOL2 = [2, 0, 0, 3, 2, 3, 0, 1, 1, 1, 2, 1, 0];
      if (sokIdx < SOK_SOL2.length) RL.sokStep(t, SOK_SOL2[sokIdx++]);
      else ok(RL.sokSolved(t), 'sok should be solved');
      continue;
    }
    if (!f.chestOpened) { RL.submitChest(t, [5, 6, 2]); continue; }
    if (!f.ticketsOk) {
      if (!t.inventory.some(id => id.indexOf('ticket_') === 0)) { run('cabin_chest'); continue; }
      if (!f.ticketCrow) { run('cabin_crow'); continue; }
      if (!f.ticketKeeper) { run('cabin_keeper'); continue; }
      run('wait_woman');
      continue;
    }
    if (!f.hornReady) { run('bow_horn'); continue; }
    if (!f.hornBlown) { run('bow_horn'); continue; }
    if (!f.ropeOff) { run('bow_rope'); continue; }
    run('wheel_telegraph');
  }
  ok(t.flags.endingSeen, 'hint-guided playthrough reaches ending');
  console.log('PASS hint-guided playthrough (' + hints + ' steps)');
}

// ============ 4. 全交互点 fuzz ============
{
  const itemIds = ['crank', 'horn_handle', 'ticket_1', 'ticket_2', 'ticket_3'];
  const hss = Object.keys(RL.HOTSPOT_NAMES).concat(['ticket_wait', 'ticket_boat', 'ticket_wheel', 'ticket_cargo', 'ticket_engine']);
  for (const hs of hss) {
    const st = RL.newState();
    st.inventory = itemIds.slice();
    for (const it of [null].concat(itemIds)) {
      let out;
      try { out = RL.interact(st, hs, it); } catch (e) { assert.fail('threw at ' + hs + ' item=' + it + ': ' + e.stack); }
      ok(Array.isArray(out), 'events array ' + hs);
      for (const e of out) {
        ok(e && typeof e.t === 'string', 'event has type');
        if (e.t === 'say') {
          ok(Array.isArray(e.lines) && e.lines.length > 0, 'say lines non-empty array at ' + hs + ' item=' + it);
          for (const ln of e.lines) ok(typeof ln.text === 'string' && ln.text.length > 0, 'line text non-empty at ' + hs);
        }
        if (e.t === 'goto') ok(RL.VIEWS[e.view] && RL.VIEWS[e.view].room === e.scene, 'goto view valid at ' + hs);
      }
    }
  }
  const st = RL.newState();
  ok(Array.isArray(RL.interact(st, 'nope')), 'unknown hotspot safe');
  ok(Array.isArray(RL.interact(st, 'wait_board', 'nope')), 'unknown item safe');
  ok(Array.isArray(RL.combine(st, 'crank', 'ticket_1')), 'combine safe');
  // 船票是三个独立的物品定义
  ok(RL.ITEMS.ticket_1 && RL.ITEMS.ticket_2 && RL.ITEMS.ticket_3 && !RL.ITEMS.tickets, 'three ticket items defined');
  console.log('PASS fuzz');
}

// ============ 5. 多视角一致性（逻辑 <-> 美术） ============
{
  global.RL = RL;
  require('../js/art-core.js');
  require('../js/art-scenes-1.js');
  require('../js/art-scenes-2.js');
  const Art = globalThis.Art;
  const viewKeys = Object.keys(RL.VIEWS);
  eq(viewKeys.length, 7, '7 views');
  eq(viewKeys.length, Object.keys(Art._scenes).length, 'every view has art');
  const EXPECT = {
    'pier.wait': ['wait_ferryman', 'wait_board', 'wait_woman', 'wait_booth', 'ticket_wait'],
    'pier.boat': ['pier_boat', 'pier_mastlamp', 'gangplank', 'pier_water', 'ticket_boat'],
    'deck.wheel': ['wheel_helm', 'wheel_compass', 'wheel_chart', 'wheel_telegraph', 'ticket_wheel'],
    'deck.cabin': ['cabin_chest', 'cabin_crow', 'cabin_keeper', 'cabin_window', 'cabin_gangway', 'cabin_hatch'],
    'deck.bow': ['bow_horn', 'bow_rope', 'bow_sea'],
    'hold.cargo': ['cargo_deck', 'cargo_up', 'ticket_cargo'],
    'hold.engine': ['engine_crank', 'engine_mill', 'ticket_engine']
  };
  const allExpected = new Set();
  for (const key of viewKeys) {
    const v = RL.VIEWS[key];
    ok(RL.SCENE_NAMES[v.room], 'view room valid ' + key);
    ok(typeof v.title === 'string' && v.title.length > 2, 'view title ' + key);
    ok(RL.VIEWS[v.left] && RL.VIEWS[v.left].room === v.room, 'left neighbor same room ' + key);
    ok(RL.VIEWS[v.right] && RL.VIEWS[v.right].room === v.room, 'right neighbor same room ' + key);
    const st = Object.assign(RL.newState(), { scene: v.room, view: key, oldTickets: [] });
    const svg = Art.scene(key, st);
    ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), 'svg wrapped ' + key);
    ok(!svg.includes('undefined') && !svg.includes('NaN'), 'svg clean ' + key);
    const ids = new Set(); let m; const re = /data-hs="([a-z0-9_]+)"/g;
    while ((m = re.exec(svg))) ids.add(m[1]);
    ok(EXPECT[key], 'EXPECT defined ' + key);
    for (const id of ids) {
      ok(EXPECT[key].includes(id), 'unexpected hotspot ' + id + ' in ' + key);
      if (!/^ticket_/.test(id)) ok(RL.HOTSPOT_NAMES[id], 'hotspot has label ' + id);
      const out = RL.interact(Object.assign(RL.newState(), { inventory: [] }), id, null);
      ok(Array.isArray(out), 'hotspot handled ' + id);
    }
    for (const id of EXPECT[key]) { ok(ids.has(id), 'missing hotspot ' + id + ' in ' + key); allExpected.add(id); }
  }
  for (const id of Object.keys(RL.HOTSPOT_NAMES)) ok(allExpected.has(id), 'hotspot ' + id + ' must be placed in some view');
  eq(RL.newState().view, 'pier.wait');
  for (const room of Object.keys(RL.SCENE_NAMES)) {
    const d = RL.VIEW_DEFAULT[room];
    ok(d && RL.VIEWS[d] && RL.VIEWS[d].room === room, 'default view valid ' + room);
  }
  const gotoView = (st, hs, item) => {
    const evs = RL.interact(st, hs, item);
    const g = evs.find(e => e.t === 'goto');
    ok(g, 'goto event for ' + hs);
    ok(RL.VIEWS[g.view] && RL.VIEWS[g.view].room === g.scene, 'goto view valid ' + hs);
    return g.view;
  };
  eq(gotoView(RL.newState(), 'gangplank'), 'deck.cabin');
  eq(gotoView(RL.newState(), 'cabin_gangway'), 'pier.boat');
  eq(gotoView(RL.newState(), 'cabin_hatch'), 'hold.cargo');
  eq(gotoView(RL.newState(), 'cargo_up'), 'deck.cabin');
  // 已收集旧船票后对应视角的 SVG 不再出现该热点
  { const st = Object.assign(RL.newState(), { scene: 'pier', view: 'pier.wait', oldTickets: ['wait'] });
    ok(!Art.scene('pier.wait', st).includes('ticket_wait'), 'collected old ticket hidden'); }
  console.log('PASS views (' + viewKeys.length + ' views consistency)');
}

console.log('\nALL TESTS PASSED (' + passed + ' assertions)');
