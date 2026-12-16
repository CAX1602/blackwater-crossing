/* 谜题弹窗：舵机皮带（4×4）/ 压舱推箱子（7×7）/ 罗盘三环 / 船长木箱 / 海图 */
(function (root) {
  'use strict';
  var Art = root.Art = root.Art || {};

  function tilePath(mask, cx, cy, half) {
    var dirs = [{ b: 1, x: 0, y: -1 }, { b: 2, x: 1, y: 0 }, { b: 4, x: 0, y: 1 }, { b: 8, x: -1, y: 0 }];
    var on = dirs.filter(function (d) { return mask & d.b; });
    if (on.length !== 2) return '';
    var a = on[0], b = on[1];
    var ax = cx + a.x * half, ay = cy + a.y * half, bx = cx + b.x * half, by = cy + b.y * half;
    if (a.x === -b.x && a.y === -b.y) return 'M ' + ax + ' ' + ay + ' L ' + bx + ' ' + by;
    return 'M ' + ax + ' ' + ay + ' L ' + cx + ' ' + cy + ' L ' + bx + ' ' + by;
  }

  // ---------- 舵机皮带（4×4 旋转格） ----------
  Art.beltsHTML = function (state) {
    var RL = root.RL;
    var rots = state.belts || RL.BELTS_INIT;
    var solved = !!state.flags.helmOn;
    var T = 88, half = 44, GX = 64, GY = 46, r, c, o = '';
    var inY = GY + 2 * T + half; // 入口在 (2,0) → 第 2 行
    var outY = GY + half;        // 出口在 (0,3) → 第 0 行
    var bodyS = solved ? '#f0c060' : '#9a6b3c', hiS = solved ? '#fff2c8' : '#d9a45c';
    function lead(path) {
      return '<path d="' + path + '" fill="none" stroke="#0b0d10" stroke-width="24"/><path d="' + path + '" fill="none" stroke="' + bodyS + '" stroke-width="13"/><path d="' + path + '" fill="none" stroke="' + hiS + '" stroke-width="3.5" opacity=".75"/>';
    }
    o += lead('M 0 ' + inY + ' L ' + GX + ' ' + inY);
    o += lead('M ' + (GX + 4 * T) + ' ' + outY + ' L ' + (GX + 4 * T + 54) + ' ' + outY);
    // 舵轮（左）
    o += '<rect x="4" y="' + (inY - 38) + '" width="52" height="76" rx="8" fill="#2c3a44" stroke="#0b0d10" stroke-width="4.5"/>' +
      '<circle cx="30" cy="' + (inY - 4) + '" r="17" fill="none" stroke="#e0b568" stroke-width="5.5"/>' +
      '<circle cx="30" cy="' + (inY - 4) + '" r="4.5" fill="#e0b568"/>' +
      '<path d="M 30 ' + (inY - 25) + ' L 30 ' + (inY + 17) + ' M 9 ' + (inY - 4) + ' L 51 ' + (inY - 4) + ' M 15 ' + (inY - 19) + ' L 45 ' + (inY + 11) + ' M 45 ' + (inY - 19) + ' L 15 ' + (inY + 11) + '" stroke="#e0b568" stroke-width="4"/>' +
      '<text x="30" y="' + (inY + 34) + '" text-anchor="middle" font-size="11" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#c9b891">舵轮</text>';
    // 舵轴（右）
    var bx = GX + 4 * T + 42, by = outY;
    if (solved) o += '<circle cx="' + (bx + 28) + '" cy="' + (by - 4) + '" r="46" fill="#f5b455" opacity=".28" filter="url(#blur16)"/>';
    o += '<rect x="' + bx + '" y="' + (by - 38) + '" width="56" height="76" rx="9" fill="#2c3a44" stroke="#0b0d10" stroke-width="4.5"/>' +
      '<circle cx="' + (bx + 28) + '" cy="' + (by - 6) + '" r="15" fill="none" stroke="#e0b568" stroke-width="5"/>' +
      '<circle cx="' + (bx + 28) + '" cy="' + (by - 6) + '" r="4" fill="#e0b568"/>' +
      '<text x="' + (bx + 28) + '" y="' + (by + 34) + '" text-anchor="middle" font-size="11" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#c9b891">舵轴</text>';
    // 底板
    o += '<rect x="' + (GX - 10) + '" y="' + (GY - 10) + '" width="' + (4 * T + 20) + '" height="' + (4 * T + 20) + '" rx="14" fill="#0e161b" stroke="#070b0e" stroke-width="4"/>';
    for (r = 0; r < 4; r++) for (c = 0; c < 4; c++) {
      var idx = r * 4 + c, cx = GX + c * T + half, cy = GY + r * T + half;
      var mask = RL.gridMask(RL.BELTS_DEF, idx, rots);
      var pd = tilePath(mask, cx, cy, half);
      o += '<g class="pz-tile" data-belt="' + idx + '">' +
        '<rect class="pz-bg" x="' + (cx - 43) + '" y="' + (cy - 43) + '" width="86" height="86" rx="9" fill="#1d272f" stroke="#3a4854" stroke-width="2.5"/>' +
        '<circle cx="' + (cx - 34) + '" cy="' + (cy - 34) + '" r="3" fill="#44525e"/><circle cx="' + (cx + 34) + '" cy="' + (cy - 34) + '" r="3" fill="#44525e"/>' +
        '<circle cx="' + (cx - 34) + '" cy="' + (cy + 34) + '" r="3" fill="#44525e"/><circle cx="' + (cx + 34) + '" cy="' + (cy + 34) + '" r="3" fill="#44525e"/>';
      if (pd) {
        o += '<path d="' + pd + '" fill="none" stroke="#0b0d10" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="' + pd + '" fill="none" stroke="' + bodyS + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="' + pd + '" fill="none" stroke="' + hiS + '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>';
        var dirs = [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]];
        for (var k = 0; k < 4; k++) if (mask & dirs[k][0]) {
          var px = cx + dirs[k][1] * half, py = cy + dirs[k][2] * half;
          o += '<circle cx="' + px + '" cy="' + py + '" r="10" fill="' + (solved ? '#fff2c8' : '#c9974a') + '" stroke="#0b0d10" stroke-width="2.5"/>' +
            '<circle cx="' + px + '" cy="' + py + '" r="3" fill="#2a1c10"/>';
        }
      }
      o += '<rect x="' + (cx - 43) + '" y="' + (cy - 43) + '" width="86" height="86" fill="rgba(0,0,0,0)" pointer-events="all"/></g>';
    }
    var tip = solved
      ? '<div class="modal-msg ok">皮带接好了！舵轮的动力顺着皮带传到了舵轴。</div>'
      : '<div class="modal-msg">点击方块旋转皮带，把左边舵轮的动力接到右上角的舵轴。</div>';
    return '<div class="pz-wrap" data-pz="belts">' +
      '<svg viewBox="0 0 520 430" class="pz-svg pz-belts' + (solved ? ' solved' : '') + '">' + o + '</svg>' + tip +
      (solved ? '<button class="btn btn-primary" data-close-modal>离开</button>' : '') + '</div>';
  };

  // ---------- 压舱配重（7×7 推箱子） ----------
  Art.cratesHTML = function (state) {
    var RL = root.RL;
    var solved = !!state.flags.ballastOk;
    var sok = state.sok || { p: RL.SOK_P0, crates: RL.SOK_C0.slice(), moves: 0 };
    var CS = 62, GX = 43, GY = 22, W = RL.SOK_W, H = RL.SOK_H, r, c, o = '';
    // 底板
    o += '<rect x="' + (GX - 10) + '" y="' + (GY - 10) + '" width="' + (W * CS + 20) + '" height="' + (H * CS + 20) + '" rx="14" fill="#0b1217" stroke="#070b0e" stroke-width="4"/>';
    for (r = 0; r < H; r++) for (c = 0; c < W; c++) {
      var idx = r * W + c, x = GX + c * CS, y = GY + r * CS, wall = RL.sokWall(idx);
      if (wall) {
        o += '<rect x="' + x + '" y="' + y + '" width="' + CS + '" height="' + CS + '" fill="#26333c" stroke="#0a1014" stroke-width="3"/>' +
          '<rect x="' + (x + 6) + '" y="' + (y + 6) + '" width="' + (CS - 12) + '" height="' + (CS - 12) + '" rx="4" fill="none" stroke="#3d4f5c" stroke-width="2.5"/>';
      } else {
        o += '<rect x="' + x + '" y="' + y + '" width="' + CS + '" height="' + CS + '" fill="#18222a" stroke="#0e151a" stroke-width="2.5"/>';
      }
    }
    // 圆标
    RL.SOK_TARGETS.forEach(function (t) {
      if (sok.crates.indexOf(t) !== -1) return;
      var cx = GX + (t % W) * CS + CS / 2, cy = GY + Math.floor(t / W) * CS + CS / 2;
      o += '<circle cx="' + cx + '" cy="' + cy + '" r="17" fill="none" stroke="#0b0d10" stroke-width="10"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="17" fill="none" stroke="#c9974a" stroke-width="5"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="#c9974a" stroke="#0b0d10" stroke-width="2"/>';
    });
    // 木箱
    sok.crates.forEach(function (cr) {
      var x = GX + (cr % W) * CS, y = GY + Math.floor(cr / W) * CS;
      var onT = RL.SOK_TARGETS.indexOf(cr) !== -1;
      if (onT) o += '<circle cx="' + (x + CS / 2) + '" cy="' + (y + CS / 2) + '" r="27" fill="#f5b455" opacity=".22" filter="url(#blur6)"/>';
      o += '<rect x="' + (x + 5) + '" y="' + (y + 5) + '" width="' + (CS - 10) + '" height="' + (CS - 10) + '" rx="4" fill="#6a4a2c" stroke="#0b0d10" stroke-width="4.5"/>' +
        '<path d="M ' + (x + 9) + ' ' + (y + 9) + ' L ' + (x + CS - 9) + ' ' + (y + CS - 9) + ' M ' + (x + CS - 9) + ' ' + (y + 9) + ' L ' + (x + 9) + ' ' + (y + CS - 9) + '" stroke="#3a2818" stroke-width="4.5" opacity=".85"/>' +
        '<rect x="' + (x + 7) + '" y="' + (y + 7) + '" width="' + (CS - 14) + '" height="' + (CS - 14) + '" rx="3" fill="none" stroke="#9a7448" stroke-width="2" opacity=".7"/>';
      if (onT) o += '<circle cx="' + (x + CS / 2) + '" cy="' + (y + CS / 2) + '" r="6" fill="#ffe08a" opacity=".85"/>';
    });
    // 玩家（小摆渡人）
    var px = GX + (sok.p % W) * CS, py = GY + Math.floor(sok.p / W) * CS;
    o += '<g><ellipse cx="' + (px + CS / 2) + '" cy="' + (py + CS - 10) + '" rx="17" ry="5" fill="#000" opacity=".45"/>' +
      '<rect x="' + (px + 17) + '" y="' + (py + 26) + '" width="28" height="28" rx="10" fill="#2b3d4c" stroke="#0b0d10" stroke-width="3.5"/>' +
      '<circle cx="' + (px + CS / 2) + '" cy="' + (py + 22) + '" r="10" fill="#cfc4a8" stroke="#0b0d10" stroke-width="3"/>' +
      '<path d="M ' + (px + 13) + ' ' + (py + 16) + ' Q ' + (px + CS / 2) + ' ' + (py + 6) + ' ' + (px + CS - 13) + ' ' + (py + 16) + ' Z" fill="#1a242b" stroke="#0b0d10" stroke-width="2.5"/>' +
      '<circle cx="' + (px + CS / 2 - 4) + '" cy="' + (py + 23) + '" r="1.8" fill="#0b0d10"/><circle cx="' + (px + CS / 2 + 4) + '" cy="' + (py + 23) + '" r="1.8" fill="#0b0d10"/></g>';
    var tip = solved
      ? '<div class="modal-msg ok">三只压舱箱都归位了！船身放平了。</div>'
      : '<div class="modal-msg">用下方按钮或键盘方向键推箱子：把三只木箱推到三个圆标上（箱子只能推，不能拉）。</div>';
    var pad = solved ? '' :
      '<div class="sok-pad">' +
      '<span></span><button class="btn" data-sok="0" aria-label="上">▲</button><span></span>' +
      '<button class="btn" data-sok="3" aria-label="左">◀</button><button class="btn" data-sok="2" aria-label="下">▼</button><button class="btn" data-sok="1" aria-label="右">▶</button>' +
      '</div>';
    var foot = '<div class="sok-foot">' +
      (solved ? '<button class="btn btn-primary" data-close-modal>离开</button>' :
        '<button class="btn btn-small" data-sok-reset>重置箱子</button>') + '</div>';
    return '<div class="pz-wrap" data-pz="crates">' +
      '<svg viewBox="0 0 520 470" class="pz-svg pz-crates' + (solved ? ' solved' : '') + '">' + o + '</svg>' + tip + pad + foot + '</div>';
  };

  // ---------- 罗盘三环 ----------
  Art.ringsHTML = function (state) {
    var RL = root.RL;
    var rots = state.rings || RL.RING_INIT;
    var solved = !!state.flags.courseSet;
    var cx = 260, cy = 258, o = '';
    var labels = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    // 外圈方位字
    for (var i = 0; i < 8; i++) {
      var a = i * 45 * Math.PI / 180;
      var lx = cx + Math.sin(a) * 228, ly = cy - Math.cos(a) * 228 + 7;
      o += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" font-size="21" font-weight="bold" font-family="Georgia,serif" fill="' + (i % 2 === 0 ? '#d8c69c' : '#9a8f76') + '">' + labels[i] + '</text>';
    }
    // 固定外框
    o += '<circle cx="' + cx + '" cy="' + cy + '" r="207" fill="none" stroke="#0b0d10" stroke-width="10"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="207" fill="none" stroke="#3a4c58" stroke-width="4"/>';
    // 三只圆环（外→内）
    var rings = [
      { rIn: 152, rOut: 198, band: '#16222b' },
      { rIn: 100, rOut: 146, band: '#1a2a33' },
      { rIn: 48, rOut: 94, band: '#16222b' }
    ];
    for (var k = 0; k < 3; k++) {
      var g = rings[k], mid = (g.rIn + g.rOut) / 2, bw = g.rOut - g.rIn, ang = rots[k] * 45;
      o += '<g class="pz-tile" data-ring="' + k + '">' +
        '<circle class="ring-band" cx="' + cx + '" cy="' + cy + '" r="' + mid + '" fill="none" stroke="' + g.band + '" stroke-width="' + bw + '"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + g.rOut + '" fill="none" stroke="#0b0d10" stroke-width="5"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + g.rIn + '" fill="none" stroke="#0b0d10" stroke-width="5"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + (g.rOut - 4) + '" fill="none" stroke="#3f5563" stroke-width="1.8" opacity=".7"/>' +
        '<g transform="rotate(' + ang + ' ' + cx + ' ' + cy + ')">';
      for (var t = 0; t < 12; t++) {
        var ta = t * 30 * Math.PI / 180;
        var r1 = g.rIn + 5, r2 = g.rIn + (t % 3 === 0 ? 17 : 11);
        o += '<line x1="' + (cx + Math.sin(ta) * r1).toFixed(1) + '" y1="' + (cy - Math.cos(ta) * r1).toFixed(1) + '" x2="' + (cx + Math.sin(ta) * r2).toFixed(1) + '" y2="' + (cy - Math.cos(ta) * r2).toFixed(1) + '" stroke="#6e8794" stroke-width="' + (t % 3 === 0 ? 3.5 : 2) + '" opacity=".8"/>';
      }
      if (k === 0) {
        // 红针：基准指向正上（北）
        o += '<polygon points="' + cx + ',' + (cy - 163) + ' ' + (cx - 14) + ',' + (cy - 188) + ' ' + (cx + 14) + ',' + (cy - 188) + '" fill="#d8503a" stroke="#0b0d10" stroke-width="3.5"/>' +
          '<circle cx="' + cx + '" cy="' + (cy - 180) + '" r="4.5" fill="#ffd0c0"/>';
      } else if (k === 1) {
        // 金锚：基准指向东北（45°）
        var ax = cx + Math.sin(Math.PI / 4) * mid, ay = cy - Math.cos(Math.PI / 4) * mid;
        o += '<g transform="translate(' + ax.toFixed(1) + ' ' + ay.toFixed(1) + ') rotate(45)">' +
          '<path d="M 0 -17 L 0 13 M -9 -8 L 9 -8 M -14 2 Q -14 16 0 16 Q 14 16 14 2" stroke="#0b0d10" stroke-width="9" fill="none" stroke-linecap="round"/>' +
          '<path d="M 0 -17 L 0 13 M -9 -8 L 9 -8 M -14 2 Q -14 16 0 16 Q 14 16 14 2" stroke="#f0c069" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
          '<circle cx="0" cy="-16" r="4.5" fill="none" stroke="#f0c069" stroke-width="3.5"/></g>';
      } else {
        // 白星：基准指向正西（270°）
        var sx = cx - mid, sy = cy;
        var pts = [];
        for (var v = 0; v < 10; v++) {
          var va = v * 36 * Math.PI / 180, vr = v % 2 === 0 ? 15 : 6.5;
          pts.push((sx + Math.sin(va) * vr).toFixed(1) + ',' + (sy - Math.cos(va) * vr).toFixed(1));
        }
        o += '<polygon points="' + pts.join(' ') + '" fill="#eef4f6" stroke="#0b0d10" stroke-width="3"/>';
      }
      o += '</g>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + mid + '" fill="none" stroke="rgba(0,0,0,0)" stroke-width="' + (bw - 4) + '" pointer-events="stroke"/>' +
        '</g>';
    }
    // 中心轴
    o += '<circle cx="' + cx + '" cy="' + cy + '" r="38" fill="url(#brassG)" stroke="#0b0d10" stroke-width="5"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="16" fill="#10202a" stroke="#0b0d10" stroke-width="3.5"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#c9974a"/>';
    if (solved) o += '<circle cx="' + cx + '" cy="' + cy + '" r="210" fill="none" stroke="#ffe08a" stroke-width="6" opacity=".3" filter="url(#blur6)"/>';
    var tip = solved
      ? '<div class="modal-msg ok">三枚标记归位！罗盘台下面弹开了一格暗屉。</div>'
      : '<div class="modal-msg">点击圆环旋转（每次 45°）。按海图上的批注，把红针、金锚、白星转到它们该指的方位。</div>';
    return '<div class="pz-wrap" data-pz="rings">' +
      '<svg viewBox="0 0 520 520" class="pz-svg pz-rings' + (solved ? ' solved' : '') + '">' + o + '</svg>' + tip +
      (solved ? '<button class="btn btn-primary" data-close-modal>离开</button>' : '') + '</div>';
  };

  Art.pzHTML = function (id, state) {
    if (id === 'belts') return Art.beltsHTML(state);
    if (id === 'crates') return Art.cratesHTML(state);
    if (id === 'rings') return Art.ringsHTML(state);
    return '';
  };

  // ---------- 船长木箱（三位数字锁） ----------
  Art.chestHTML = function () {
    function d(i) {
      return '<div class="dial">' +
        '<button class="dial-btn" data-chest-up="' + i + '" aria-label="加一">▲</button>' +
        '<div class="dial-num" id="chest-d' + i + '">0</div>' +
        '<button class="dial-btn" data-chest-down="' + i + '" aria-label="减一">▼</button>' +
        '</div>';
    }
    return '<div class="ward-wrap">' +
      '<div class="ward-plate">' +
      '<div class="ward-hint">船长的旧木箱 · 三位铜轮</div>' +
      '<div class="ward-lock">' + d(0) + d(1) + d(2) + '</div>' +
      '<div class="ward-engrave">锁扣上刻着：<b>灯语所指</b></div>' +
      '</div>' +
      '<div class="modal-msg" id="modal-msg"></div>' +
      '<button class="btn btn-primary" data-chest-confirm>转动铜轮</button>' +
      '</div>';
  };

  // ---------- 海图 ----------
  Art.chartHTML = function () {
    return '<div class="diary">' +
      '<div class="diary-head">黑水渡口 · 海图</div>' +
      '<p>一张描了又描的老海图：渡口在左，灯在右，中间是一大片没有名字的水。</p>' +
      '<p>边角有一行铅笔批注：</p>' +
      '<p class="mark">「红针指北（N），金锚指东北（NE），白星指西（W）。——船头朝上。」</p>' +
      '<p class="small">航线：自渡口出，向灯而去。</p>' +
      '</div>';
  };
})(typeof window !== 'undefined' ? window : globalThis);
