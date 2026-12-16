/* 多视角美术 2/2：船头 / 货舱·压舱货位 / 货舱·轮机舱 + 场景组装入口 */
(function (root) {
  'use strict';
  var Art = root.Art = root.Art || {};
  var H = Art._, P = Art.P, hs = H.hs, hit = H.hit, hitPoly = H.hitPoly;
  Art._scenes = Art._scenes || {};

  // ============================ 夜枭号 · 船头 ============================
  Art._scenes['deck.bow'] = function (s) {
    var f = s.flags, o = '', i;
    o += '<defs>' +
      '<linearGradient id="bowDeck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f2d1e"/><stop offset="1" stop-color="#22160e"/></linearGradient>' +
      '</defs>';
    // 夜空与海
    o += '<rect width="1280" height="720" fill="url(#skyG)"/>';
    var rnd = H.rng(53);
    for (i = 0; i < 30; i++) {
      var sx = 20 + rnd() * 1240, sy = 8 + rnd() * 250, sr = 0.6 + rnd() * 1.4;
      o += '<circle cx="' + sx.toFixed(0) + '" cy="' + sy.toFixed(0) + '" r="' + sr.toFixed(1) + '" fill="#d7dccf" opacity="' + (0.12 + rnd() * 0.4).toFixed(2) + '"/>';
    }
    o += '<circle cx="640" cy="132" r="100" fill="#cfd6c8" opacity=".08" filter="url(#blur16)"/><circle cx="640" cy="132" r="40" fill="#cfd2b8" opacity=".5"/>' +
      '<g fill="none" stroke="#16283a" stroke-linecap="round" opacity=".65"><path d="M 500 168 Q 580 154 640 164 T 800 156" stroke-width="9"/><path d="M 180 110 Q 260 98 340 108" stroke-width="6" opacity=".6"/></g>';
    o += '<rect x="0" y="300" width="1280" height="420" fill="url(#seaG)"/>' +
      '<rect x="0" y="250" width="1280" height="110" fill="url(#fogB)"/>';
    // 远处两盏灯
    o += '<circle cx="246" cy="322" r="4.5" fill="#ffd98a" opacity=".85" class="flicker-soft"/><circle cx="246" cy="322" r="16" fill="#f2b45a" opacity=".26" filter="url(#blur6)"/>' +
      '<circle cx="1006" cy="312" r="4.5" fill="#ffe9a8" opacity=".85"/><circle cx="1006" cy="312" r="18" fill="#f2b45a" opacity=".26" filter="url(#blur6)"/>' +
      '<polygon points="1006,312 880,288 880,336" fill="#ffe9a8" opacity=".12"/>';
    // 船头甲板（透视梯形）
    o += '<polygon points="0,720 1280,720 752,336 528,336" fill="url(#bowDeck)" stroke="#0b0d10" stroke-width="5"/>';
    for (i = 0; i <= 8; i++) {
      var bx = i * 160, tx = 640 + (bx - 640) * 0.2;
      o += '<line x1="' + bx + '" y1="720" x2="' + tx.toFixed(0) + '" y2="340" stroke="#1c120c" stroke-width="2.5" opacity=".6"/>';
    }
    [400, 470, 548, 626].forEach(function (y) {
      var half = (y - 336) / (720 - 336) * 640 + 112;
      o += '<path d="M ' + (640 - half).toFixed(0) + ' ' + y + ' L ' + (640 + half).toFixed(0) + ' ' + y + '" stroke="#1c120c" stroke-width="2.5" opacity=".5"/>';
    });
    // 船舷栏杆（沿甲板边缘）
    o += '<g class="rough">' +
      '<line x1="0" y1="452" x2="544" y2="314" stroke="#0b0d10" stroke-width="14" stroke-linecap="round"/>' +
      '<line x1="0" y1="452" x2="544" y2="314" stroke="#5a6a76" stroke-width="7" stroke-linecap="round"/>' +
      '<line x1="736" y1="314" x2="1280" y2="452" stroke="#0b0d10" stroke-width="14" stroke-linecap="round"/>' +
      '<line x1="736" y1="314" x2="1280" y2="452" stroke="#5a6a76" stroke-width="7" stroke-linecap="round"/>' +
      '<line x1="0" y1="508" x2="532" y2="356" stroke="#3a4854" stroke-width="5" opacity=".8"/>' +
      '<line x1="748" y1="356" x2="1280" y2="508" stroke="#3a4854" stroke-width="5" opacity=".8"/>' +
      '<path d="M 80 430 L 80 592 M 250 385 L 250 512 M 420 340 L 420 432" stroke="#0b0d10" stroke-width="11"/>' +
      '<path d="M 80 430 L 80 592 M 250 385 L 250 512 M 420 340 L 420 432" stroke="#4a5a68" stroke-width="5"/>' +
      '<path d="M 1200 430 L 1200 592 M 1030 385 L 1030 512 M 860 340 L 860 432" stroke="#0b0d10" stroke-width="11"/>' +
      '<path d="M 1200 430 L 1200 592 M 1030 385 L 1030 512 M 860 340 L 860 432" stroke="#4a5a68" stroke-width="5"/>' +
      '</g>';
    // 桅杆
    o += '<g class="rough"><rect x="629" y="40" width="22" height="300" fill="#3a2a1c" stroke="#0b0d10" stroke-width="5"/>' +
      '<line x1="556" y1="112" x2="724" y2="112" stroke="#0b0d10" stroke-width="12" stroke-linecap="round"/><line x1="556" y1="112" x2="724" y2="112" stroke="#c9974a" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M 640 52 L 540 318 M 640 52 L 740 318" stroke="#1a2230" stroke-width="2.5" fill="none" opacity=".7"/>' +
      // 汽笛
      '<rect x="626" y="198" width="28" height="82" rx="6" fill="url(#brassG)" stroke="#0b0d10" stroke-width="5"/>' +
      '<path d="M 624 198 Q 640 176 656 198 Z" fill="#8a6330" stroke="#0b0d10" stroke-width="4.5"/>' +
      '<path d="M 628 224 L 652 224 M 628 252 L 652 252" stroke="#6e5026" stroke-width="3.5"/>' +
      '<line x1="654" y1="246" x2="702" y2="252" stroke="#0b0d10" stroke-width="9" stroke-linecap="round"/>' +
      '<line x1="654" y1="246" x2="702" y2="252" stroke="#c9974a" stroke-width="4.5" stroke-linecap="round"/>';
    if (f.hornReady) {
      o += '<rect x="692" y="238" width="12" height="34" rx="5" fill="url(#brassG)" stroke="#0b0d10" stroke-width="3.5" transform="rotate(12 698 255)"/>' +
        '<circle cx="706" cy="272" r="9" fill="url(#brassG)" stroke="#0b0d10" stroke-width="3.5"/>' +
        '<path d="M 702 279 L 710 279 L 712 318 L 700 318 Z" fill="#c9974a" stroke="#0b0d10" stroke-width="3.5"/>' +
        '<circle cx="701" cy="300" r="2.6" fill="#1c140a"/><circle cx="712" cy="300" r="2.6" fill="#1c140a"/>';
    } else {
      o += '<circle cx="702" cy="252" r="6" fill="#0b0d10"/>';
    }
    o += '</g>';
    if (f.hornBlown) {
      o += '<g fill="#cfd6d0" filter="url(#blur6)">' +
        '<circle cx="640" cy="160" r="22" opacity=".3" class="steam"/>' +
        '<circle cx="682" cy="128" r="18" opacity=".24" class="steam" style="animation-delay:1.1s"/>' +
        '<circle cx="600" cy="120" r="16" opacity=".22" class="steam" style="animation-delay:2s"/></g>';
    }
    // 系缆桩 + 缆绳（左甲板）
    o += '<g class="rough"><ellipse cx="250" cy="600" rx="52" ry="12" fill="#1c2830" stroke="#0b0d10" stroke-width="4.5"/>' +
      '<rect x="226" y="524" width="48" height="76" rx="7" fill="#2f3d47" stroke="#0b0d10" stroke-width="5"/>' +
      '<ellipse cx="250" cy="520" rx="32" ry="10" fill="#46545f" stroke="#0b0d10" stroke-width="4.5"/>';
    if (!f.ropeOff) {
      o += '<path d="M 186 584 Q 250 564 314 584" fill="none" stroke="#0b0d10" stroke-width="17" stroke-linecap="round"/><path d="M 186 584 Q 250 564 314 584" fill="none" stroke="#b08a4a" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M 192 566 Q 250 548 308 566" fill="none" stroke="#0b0d10" stroke-width="17" stroke-linecap="round"/><path d="M 192 566 Q 250 548 308 566" fill="none" stroke="#b08a4a" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M 198 548 Q 250 534 302 548" fill="none" stroke="#0b0d10" stroke-width="17" stroke-linecap="round"/><path d="M 198 548 Q 250 534 302 548" fill="none" stroke="#b08a4a" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M 198 578 Q 120 590 40 640" fill="none" stroke="#0b0d10" stroke-width="17" stroke-linecap="round"/><path d="M 198 578 Q 120 590 40 640" fill="none" stroke="#b08a4a" stroke-width="10" stroke-linecap="round"/>';
    } else {
      o += '<path d="M 160 606 Q 220 580 300 600 Q 330 608 300 618 Q 220 630 170 620" fill="none" stroke="#0b0d10" stroke-width="16" stroke-linecap="round"/><path d="M 160 606 Q 220 580 300 600 Q 330 608 300 618 Q 220 630 170 620" fill="none" stroke="#b08a4a" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M 310 606 Q 380 612 460 636" fill="none" stroke="#0b0d10" stroke-width="16" stroke-linecap="round"/><path d="M 310 606 Q 380 612 460 636" fill="none" stroke="#b08a4a" stroke-width="9" stroke-linecap="round"/>';
    }
    o += '</g>';
    // 近景船首浪
    o += '<path d="M 0 690 Q 60 680 120 690 M 1160 686 Q 1220 678 1280 686" stroke="#3f6670" stroke-width="3" opacity=".35" stroke-linecap="round"/>';

    // ---------- 热点 ----------
    o += hs('bow_sea', hitPoly('0,330 492,330 0,680'));
    o += hs('bow_sea', hit(774, 330, 500, 280));
    o += hs('bow_horn', hit(596, 170, 140, 120));
    o += hs('bow_rope', hit(178, 496, 148, 122));
    return o;
  };

  // ============================ 货舱 · 压舱货位 ============================
  Art._scenes['hold.cargo'] = function (s) {
    var o = '', i;
    o += '<defs>' +
      '<linearGradient id="cgWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151d22"/><stop offset=".5" stop-color="#232e36"/><stop offset="1" stop-color="#1a2329"/></linearGradient>' +
      '<linearGradient id="cgFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2018"/><stop offset="1" stop-color="#120d09"/></linearGradient>' +
      '<radialGradient id="poolL" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f6b95c" stop-opacity=".3"/><stop offset="1" stop-color="#f6b95c" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    // 舱壁与肋骨
    o += '<rect width="1280" height="720" fill="url(#cgWall)"/>';
    for (i = 0; i < 10; i++) o += '<line x1="' + (30 + i * 138) + '" y1="40" x2="' + (30 + i * 138) + '" y2="612" stroke="#0d1418" stroke-width="3.5" opacity=".7"/>';
    for (i = 0; i < 4; i++) {
      var rx = 140 + i * 330;
      o += '<path d="M ' + (rx - 70) + ' 612 Q ' + (rx - 56) + ' 60 ' + rx + ' 30 Q ' + (rx + 56) + ' 60 ' + (rx + 70) + ' 612" fill="none" stroke="#0b1115" stroke-width="18" opacity=".85"/>' +
        '<path d="M ' + (rx - 70) + ' 612 Q ' + (rx - 56) + ' 60 ' + rx + ' 30 Q ' + (rx + 56) + ' 60 ' + (rx + 70) + ' 612" fill="none" stroke="#2a3742" stroke-width="9" opacity=".9"/>';
    }
    // 地板
    o += '<rect x="0" y="612" width="1280" height="108" fill="url(#cgFloor)"/>' +
      '<path d="M 0 612 L 1280 612" stroke="#060403" stroke-width="5"/>';
    for (i = 0; i < 15; i++) o += '<line x1="' + (i * 88 + 12) + '" y1="612" x2="' + (i * 92 - 24) + '" y2="720" stroke="#0c0806" stroke-width="2.5" opacity=".7"/>';

    // 吊灯
    o += '<line x1="704" y1="34" x2="704" y2="84" stroke="#0b0d10" stroke-width="4"/>' +
      '<path d="M 676 84 L 732 84 L 744 104 L 664 104 Z" fill="#3d3122" stroke="#0b0d10" stroke-width="4"/>' +
      '<ellipse cx="704" cy="112" rx="10" ry="12" fill="#ffe3a0" stroke="#0b0d10" stroke-width="3"/>' +
      '<circle cx="704" cy="128" r="190" fill="url(#poolL)"/>';

    // 回客舱的梯子（左）
    o += '<g class="rough"><rect x="58" y="66" width="104" height="52" rx="4" fill="#0a1014" stroke="#3a4854" stroke-width="5"/>' +
      '<path d="M 84 118 L 84 606 M 136 118 L 136 606" stroke="#0b0d10" stroke-width="15"/>' +
      '<path d="M 84 118 L 84 606 M 136 118 L 136 606" stroke="#8a6330" stroke-width="8"/>';
    for (i = 0; i < 9; i++) o += '<path d="M 84 ' + (150 + i * 52) + ' L 136 ' + (150 + i * 52) + '" stroke="#0b0d10" stroke-width="12"/><path d="M 84 ' + (150 + i * 52) + ' L 136 ' + (150 + i * 52) + '" stroke="#c9974a" stroke-width="6"/>';
    o += '<rect x="166" y="112" width="100" height="28" rx="4" fill="#22303a" stroke="#0b0d10" stroke-width="4"/>' +
      '<text x="216" y="132" text-anchor="middle" font-size="16" letter-spacing="2" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#d8b06a">客舱 ↑</text></g>';

    // 压舱货位（中央地板）
    o += '<g class="rough"><polygon points="392,474 884,466 934,600 352,606" fill="#16212a" stroke="#0b0d10" stroke-width="5"/>' +
      '<polygon points="414,486 864,480 900,584 384,590" fill="none" stroke="#2f4a56" stroke-width="3" opacity=".8"/>' +
      '<path d="M 436 538 L 856 530 M 470 500 L 500 580 M 628 494 L 650 586 M 792 490 L 816 584" stroke="#2f4a56" stroke-width="2.5" opacity=".7"/>';
    [[474, 540], [642, 532], [810, 524]].forEach(function (c) {
      o += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="23" fill="none" stroke="#0b0d10" stroke-width="11"/>' +
        '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="23" fill="none" stroke="#c9974a" stroke-width="6"/>' +
        '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="6" fill="#c9974a" stroke="#0b0d10" stroke-width="2.5"/>';
    });
    o += '<rect x="566" y="430" width="150" height="28" rx="4" fill="#22303a" stroke="#0b0d10" stroke-width="4"/>' +
      '<text x="641" y="450" text-anchor="middle" font-size="15" letter-spacing="3" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#d8b06a">压舱货位</text></g>';

    // 右侧堆着的货物（装饰）
    o += '<g class="rough">' +
      '<rect x="988" y="470" width="134" height="142" rx="3" fill="url(#woodG)" stroke="#0b0d10" stroke-width="5"/>' +
      '<path d="M 992 476 L 1116 604 M 1116 476 L 992 604" stroke="#1c110b" stroke-width="6" opacity=".7"/>' +
      '<rect x="1108" y="524" width="128" height="88" rx="3" fill="url(#woodG)" stroke="#0b0d10" stroke-width="5"/>' +
      '<path d="M 1112 528 L 1232 606 M 1232 528 L 1112 606" stroke="#1c110b" stroke-width="5" opacity=".7"/>' +
      '<rect x="1128" y="424" width="70" height="100" rx="14" fill="#3a4a56" stroke="#0b0d10" stroke-width="5"/>' +
      '<path d="M 1128 456 L 1198 456 M 1128 492 L 1198 492" stroke="#1c262e" stroke-width="6"/>' +
      '</g>';
    if (s.oldTickets.indexOf('cargo') === -1) o += H.oldTicket(1006, 448, -12, 0.82);

    // 左边木桶（装饰）
    o += '<g class="rough"><ellipse cx="300" cy="604" rx="42" ry="9" fill="#1c2830" stroke="#0b0d10" stroke-width="4"/>' +
      '<rect x="258" y="478" width="86" height="126" rx="26" fill="#3a4a56" stroke="#0b0d10" stroke-width="5"/>' +
      '<path d="M 258 512 L 344 512 M 258 570 L 344 570" stroke="#1c262e" stroke-width="6"/>' +
      '<ellipse cx="301" cy="478" rx="43" ry="9" fill="#46545f" stroke="#0b0d10" stroke-width="4.5"/></g>';

    // ---------- 热点 ----------
    o += hs('cargo_up', hit(40, 56, 150, 556));
    o += hs('cargo_deck', hit(356, 424, 584, 186));
    if (s.oldTickets.indexOf('cargo') === -1) o += hs('ticket_cargo', hit(972, 422, 70, 52));
    return o;
  };

  // ============================ 货舱 · 轮机舱 ============================
  Art._scenes['hold.engine'] = function (s) {
    var f = s.flags, o = '', i;
    o += '<defs>' +
      '<linearGradient id="enWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#131c22"/><stop offset=".5" stop-color="#26343e"/><stop offset="1" stop-color="#1a252c"/></linearGradient>' +
      '<linearGradient id="enFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262019"/><stop offset="1" stop-color="#110d0a"/></linearGradient>' +
      '<linearGradient id="millG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c4048"/><stop offset="1" stop-color="#152228"/></linearGradient>' +
      '<radialGradient id="poolE" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f6b95c" stop-opacity=".26"/><stop offset="1" stop-color="#f6b95c" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    o += '<rect width="1280" height="720" fill="url(#enWall)"/>';
    for (i = 0; i < 9; i++) o += '<line x1="' + (24 + i * 156) + '" y1="34" x2="' + (24 + i * 156) + '" y2="612" stroke="#0c1317" stroke-width="3.5" opacity=".7"/>' +
      '<line x1="' + (24 + i * 156) + '" y1="190" x2="' + (150 + i * 156) + '" y2="190" stroke="#0c1317" stroke-width="3" opacity=".5"/>';
    o += '<rect x="0" y="0" width="1280" height="34" fill="#0c1216"/>';
    // 工作灯
    o += '<line x1="960" y1="34" x2="960" y2="70" stroke="#0b0d10" stroke-width="4"/>' +
      '<path d="M 932 70 L 988 70 L 998 90 L 922 90 Z" fill="#3d3122" stroke="#0b0d10" stroke-width="4"/>' +
      '<ellipse cx="960" cy="98" rx="10" ry="12" fill="#ffe3a0" stroke="#0b0d10" stroke-width="3"/>' +
      '<circle cx="960" cy="112" r="170" fill="url(#poolE)"/>';
    // 地板
    o += '<rect x="0" y="612" width="1280" height="108" fill="url(#enFloor)"/>' +
      '<path d="M 0 612 L 1280 612" stroke="#060403" stroke-width="5"/>';
    for (i = 0; i < 15; i++) o += '<line x1="' + (i * 88 + 12) + '" y1="612" x2="' + (i * 92 - 24) + '" y2="720" stroke="#0c0806" stroke-width="2.5" opacity=".7"/>';

    // 工具板（左）
    o += '<g class="rough"><rect x="96" y="208" width="204" height="168" rx="6" fill="#2c3a44" stroke="#0b0d10" stroke-width="5.5"/>' +
      '<rect x="108" y="220" width="180" height="144" rx="3" fill="none" stroke="#1b242b" stroke-width="3"/>' +
      // 锤子剪影
      '<path d="M 128 250 L 152 250 L 152 262 L 146 262 L 146 330 L 134 330 L 134 262 L 128 262 Z" fill="#1a242b"/>' +
      // 扳手剪影
      '<path d="M 254 246 Q 240 250 242 264 L 250 272 L 250 330 L 262 330 L 262 272 L 270 264 Q 272 250 258 246 Z" fill="#1a242b"/>' +
      '<circle cx="196" cy="262" r="5" fill="#5a6a76" stroke="#0b0d10" stroke-width="2.5"/>';
    if (!f.crankTaken) {
      o += '<line x1="182" y1="268" x2="210" y2="268" stroke="#0b0d10" stroke-width="12" stroke-linecap="round"/><line x1="182" y1="268" x2="210" y2="268" stroke="#c9974a" stroke-width="6" stroke-linecap="round"/>' +
        '<line x1="183" y1="268" x2="183" y2="312" stroke="#0b0d10" stroke-width="12" stroke-linecap="round"/><line x1="183" y1="268" x2="183" y2="312" stroke="#c9974a" stroke-width="6" stroke-linecap="round"/>' +
        '<rect x="204" y="258" width="14" height="28" rx="6" fill="#6b4a2b" stroke="#0b0d10" stroke-width="3.5"/>';
    }
    o += '<rect x="124" y="392" width="148" height="24" rx="3" fill="#22303a" stroke="#0b0d10" stroke-width="3"/>' +
      '<text x="198" y="409" text-anchor="middle" font-size="14" letter-spacing="2" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#d8b06a">工 具 板</text></g>';

    // 主机（中右）
    o += '<g class="rough">' +
      '<rect x="430" y="330" width="336" height="282" rx="9" fill="url(#millG)" stroke="#0b0d10" stroke-width="6"/>' +
      '<rect x="444" y="344" width="308" height="120" rx="5" fill="none" stroke="#0b161b" stroke-width="3.5"/>' +
      '<circle cx="462" cy="360" r="5" fill="#5c6e7a"/><circle cx="734" cy="360" r="5" fill="#5c6e7a"/><circle cx="462" cy="590" r="5" fill="#5c6e7a"/><circle cx="734" cy="590" r="5" fill="#5c6e7a"/>' +
      // 气缸
      '<rect x="466" y="212" width="126" height="122" rx="7" fill="#2e424c" stroke="#0b0d10" stroke-width="5.5"/>' +
      '<path d="M 470 246 L 588 246 M 470 292 L 588 292" stroke="#132126" stroke-width="5"/>' +
      '<rect x="512" y="160" width="34" height="56" rx="4" fill="#3a4c58" stroke="#0b0d10" stroke-width="4.5"/>' +
      '<rect x="502" y="152" width="54" height="14" rx="3" fill="#2a3a44" stroke="#0b0d10" stroke-width="4"/>' +
      // 压力表
      '<circle cx="620" cy="270" r="30" fill="#3a4854" stroke="#0b0d10" stroke-width="5"/>' +
      '<circle cx="620" cy="270" r="20" fill="#d5c8a4" stroke="#0b0d10" stroke-width="3"/>' +
      '<line x1="620" y1="270" x2="628" y2="256" stroke="#0b0d10" stroke-width="3.5" stroke-linecap="round"/><circle cx="620" cy="270" r="3.5" fill="#6e5026"/>' +
      // 铭牌
      '<rect x="470" y="486" width="86" height="24" rx="3" fill="#8a6330" stroke="#0b0d10" stroke-width="3"/>' +
      '<text x="513" y="503" text-anchor="middle" font-size="14" letter-spacing="3" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#f0dca8">主 机</text>' +
      // 飞轮
      '<circle cx="790" cy="432" r="104" fill="none" stroke="#0b0d10" stroke-width="26"/>' +
      '<circle cx="790" cy="432" r="104" fill="none" stroke="#b3874a" stroke-width="16"/>' +
      '<circle cx="790" cy="432" r="104" fill="none" stroke="#6e5026" stroke-width="3" opacity=".7"/>';
    for (i = 0; i < 6; i++) {
      var a = i * 60 * Math.PI / 180;
      o += '<line x1="790" y1="432" x2="' + (790 + Math.cos(a) * 96).toFixed(1) + '" y2="' + (432 + Math.sin(a) * 96).toFixed(1) + '" stroke="#0b0d10" stroke-width="13"/><line x1="790" y1="432" x2="' + (790 + Math.cos(a) * 96).toFixed(1) + '" y2="' + (432 + Math.sin(a) * 96).toFixed(1) + '" stroke="#8a6330" stroke-width="6"/>';
    }
    o += '<circle cx="790" cy="432" r="26" fill="url(#brassG)" stroke="#0b0d10" stroke-width="4.5"/><circle cx="790" cy="432" r="8" fill="#2a1c10"/>' +
      // 管线
      '<path d="M 600 330 L 600 170 L 1010 170 L 1010 460" fill="none" stroke="#0b0d10" stroke-width="20" stroke-linejoin="round"/>' +
      '<path d="M 600 330 L 600 170 L 1010 170 L 1010 460" fill="none" stroke="#3f505c" stroke-width="12" stroke-linejoin="round"/>' +
      '<path d="M 600 326 L 600 166 L 1010 166" fill="none" stroke="#7c8f9c" stroke-width="3" opacity=".5"/>' +
      '</g>';

    // 右侧架子 + 油罐（装饰）+ 旧船票
    o += '<g class="rough"><rect x="1000" y="486" width="216" height="14" rx="3" fill="#2f3d47" stroke="#0b0d10" stroke-width="4"/>' +
      '<path d="M 1020 500 L 1020 606 M 1196 500 L 1196 606" stroke="#1a242b" stroke-width="8"/>' +
      '<rect x="1030" y="428" width="44" height="58" rx="6" fill="#3f505c" stroke="#0b0d10" stroke-width="4"/><rect x="1040" y="418" width="24" height="12" rx="2" fill="#2a3842" stroke="#0b0d10" stroke-width="3"/>' +
      '<rect x="1108" y="440" width="52" height="46" rx="5" fill="#4a3a2a" stroke="#0b0d10" stroke-width="4"/>' +
      '<rect x="1168" y="300" width="26" height="110" rx="10" fill="#c9974a" stroke="#0b0d10" stroke-width="4"/>' +
      '<ellipse cx="1181" cy="300" rx="13" ry="5" fill="#e0b568" stroke="#0b0d10" stroke-width="3"/></g>';
    if (s.oldTickets.indexOf('engine') === -1) o += H.oldTicket(1100, 420, 8, 0.82);

    // ---------- 热点 ----------
    o += hs('engine_crank', hit(128, 222, 140, 134));
    o += hs('engine_mill', hit(426, 144, 336, 472));
    if (s.oldTickets.indexOf('engine') === -1) o += hs('ticket_engine', hit(1068, 396, 70, 54));
    return o;
  };

  // ============================ 组装入口 ============================
  Art.scene = function (viewKey, state) {
    var fn = Art._scenes[viewKey];
    if (!fn) return '';
    return '<svg class="scene-svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' +
      H.defs('') + fn(state) + H.grain() + '</svg>';
  };
})(typeof window !== 'undefined' ? window : globalThis);
