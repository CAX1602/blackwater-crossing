/* 多视角美术 1/2：候船区 / 泊位 / 驾驶室 / 客舱 */
(function (root) {
  'use strict';
  var Art = root.Art = root.Art || {};
  var H = Art._, P = Art.P, hs = H.hs, hit = H.hit, hitPoly = H.hitPoly;
  Art._scenes = Art._scenes || {};

  // ============================ 黑水渡口 · 候船区 ============================
  Art._scenes['pier.wait'] = function (s) {
    var f = s.flags, o = '', i;
    o += '<defs>' +
      '<linearGradient id="shWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#221b16"/><stop offset="1" stop-color="#33271d"/></linearGradient>' +
      '<linearGradient id="shFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2118"/><stop offset="1" stop-color="#120d09"/></linearGradient>' +
      '<radialGradient id="poolW" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f6b95c" stop-opacity=".3"/><stop offset="1" stop-color="#f6b95c" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    // 夜空与海
    o += '<rect width="1280" height="720" fill="url(#skyG)"/>';
    var rnd = H.rng(31);
    for (i = 0; i < 26; i++) {
      var sx = 700 + rnd() * 560, sy = 10 + rnd() * 260, sr = 0.6 + rnd() * 1.3;
      o += '<circle cx="' + sx.toFixed(0) + '" cy="' + sy.toFixed(0) + '" r="' + sr.toFixed(1) + '" fill="#d7dccf" opacity="' + (0.12 + rnd() * 0.4).toFixed(2) + '"/>';
    }
    o += '<rect x="0" y="340" width="1280" height="380" fill="url(#seaG)"/>' +
      '<rect x="0" y="300" width="1280" height="120" fill="url(#fogB)"/>';
    // 雾中两盏灯（旅馆 / 灯塔）
    o += '<circle cx="828" cy="360" r="4" fill="#ffd98a" opacity=".85" class="flicker-soft"/><circle cx="828" cy="360" r="14" fill="#f2b45a" opacity=".28" filter="url(#blur6)"/>' +
      '<circle cx="1236" cy="344" r="4" fill="#ffe9a8" opacity=".8" class="flicker-soft"/><circle cx="1236" cy="344" r="16" fill="#f2b45a" opacity=".26" filter="url(#blur6)"/>' +
      '<path d="M 1236 344 L 1160 330 L 1160 356 Z" fill="#ffe9a8" opacity=".14"/>';
    // 水面波纹
    var rr = H.rng(7);
    for (i = 0; i < 7; i++) {
      var lx = 760 + rr() * 480, ly = 400 + rr() * 160, lw = 26 + rr() * 40;
      o += '<path d="M ' + lx.toFixed(0) + ' ' + ly.toFixed(0) + ' q ' + (lw / 2).toFixed(0) + ' -4 ' + lw.toFixed(0) + ' 0" stroke="#3f6670" stroke-width="2.5" fill="none" opacity=".45" stroke-linecap="round"/>';
    }

    // 候船棚木墙
    o += '<rect x="0" y="84" width="734" height="528" fill="url(#shWall)" stroke="#0b0d10" stroke-width="5"/>';
    for (i = 0; i < 13; i++) o += '<line x1="' + (14 + i * 58) + '" y1="90" x2="' + (14 + i * 58) + '" y2="606" stroke="#15100c" stroke-width="2.5" opacity=".55"/>';
    o += '<rect x="0" y="60" width="760" height="30" fill="#17110d" stroke="#0b0d10" stroke-width="5"/>' +
      '<path d="M 0 90 L 760 90" stroke="#0b0d10" stroke-width="3" opacity=".6"/><path d="M 648 90 L 648 612" stroke="#0b0d10" stroke-width="5" opacity=".7"/>';
    // 地板
    o += '<rect x="0" y="612" width="1280" height="108" fill="url(#shFloor)"/>' +
      '<path d="M 0 612 L 1280 612" stroke="#070504" stroke-width="5"/>';
    for (i = 0; i < 15; i++) o += '<line x1="' + (i * 88 + 12) + '" y1="612" x2="' + (i * 92 - 24) + '" y2="720" stroke="#0c0806" stroke-width="2.5" opacity=".7"/>';

    // 黑板（灯语表）
    o += '<g class="rough"><rect x="112" y="146" width="300" height="214" rx="5" fill="#3a2a1c" stroke="#0b0d10" stroke-width="6"/>' +
      '<rect x="126" y="160" width="272" height="186" rx="3" fill="#1c2a2a" stroke="#0b0d10" stroke-width="4"/>' +
      '<text x="262" y="200" text-anchor="middle" font-size="24" letter-spacing="8" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#d7ddc8" opacity=".9">灯 语 表</text>' +
      '<path d="M 182 212 L 342 212" stroke="#cfd6c8" stroke-width="2" opacity=".45"/>' +
      '<text x="262" y="252" text-anchor="middle" font-size="18" letter-spacing="1" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#cfd6c8" opacity=".82">短×1 = 2　短×2 = 5　短×3 = 8</text>' +
      '<text x="262" y="288" text-anchor="middle" font-size="18" letter-spacing="1" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#cfd6c8" opacity=".82">长×1 = 3　长×2 = 6　长×3 = 9</text>' +
      '<path d="M 152 320 L 214 320 M 232 320 L 288 320 M 306 320 L 372 320" stroke="#cfd6c8" stroke-width="2" opacity=".3"/></g>';

    // 售票亭窗口
    o += '<g class="rough"><rect x="464" y="246" width="228" height="316" rx="5" fill="#3a2a1c" stroke="#0b0d10" stroke-width="6"/>' +
      '<rect x="482" y="266" width="192" height="124" rx="3" fill="#0d151a" stroke="#0b0d10" stroke-width="4"/>' +
      '<path d="M 510 268 L 510 388 M 542 268 L 542 388 M 574 268 L 574 388 M 606 268 L 606 388 M 638 268 L 638 388" stroke="#5a4630" stroke-width="4" opacity=".85"/>' +
      '<rect x="452" y="388" width="252" height="18" rx="3" fill="#4c3624" stroke="#0b0d10" stroke-width="5"/>' +
      '<rect x="520" y="204" width="116" height="36" rx="4" fill="#22303a" stroke="#0b0d10" stroke-width="4"/>' +
      '<text x="578" y="230" text-anchor="middle" font-size="20" letter-spacing="6" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#d8b06a">售票</text>' +
      '<rect x="548" y="448" width="64" height="10" rx="4" fill="#0b0d10"/></g>';

    // 长椅（左）
    o += '<g class="rough"><rect x="52" y="486" width="264" height="52" rx="4" fill="#46305a" stroke="none" opacity="0"/>' +
      '<rect x="56" y="498" width="256" height="16" rx="3" fill="#52361f" stroke="#0b0d10" stroke-width="4.5"/>' +
      '<rect x="56" y="446" width="256" height="14" rx="3" fill="#4a3220" stroke="#0b0d10" stroke-width="4"/>' +
      '<path d="M 92 460 L 92 500 M 276 460 L 276 500" stroke="#2a1b11" stroke-width="8"/>' +
      '<rect x="72" y="514" width="14" height="98" fill="#2e1e12" stroke="#0b0d10" stroke-width="4"/>' +
      '<rect x="282" y="514" width="14" height="98" fill="#2e1e12" stroke="#0b0d10" stroke-width="4"/></g>';
    if (s.oldTickets.indexOf('wait') === -1) o += H.oldTicket(348, 556, -14, 0.82);

    // 抱相框的女人
    o += '<g class="rough">' +
      '<path d="M 736 612 L 744 474 Q 748 424 776 418 L 800 418 Q 826 424 830 474 L 838 612 Z" fill="#232a36" stroke="#0b0d10" stroke-width="5.5"/>' +
      '<circle cx="787" cy="396" r="21" fill="#17161a" stroke="#0b0d10" stroke-width="4"/>' +
      '<ellipse cx="787" cy="399" rx="13.5" ry="16.5" fill="#cfc0aa" stroke="#0b0d10" stroke-width="3"/>' +
      '<circle cx="782" cy="397" r="2" fill="#0b0d10"/><circle cx="792" cy="397" r="2" fill="#0b0d10"/>' +
      '<path d="M 776 406 Q 787 410 798 406" stroke="#7a6a58" stroke-width="2" fill="none"/>' +
      '<path d="M 752 470 Q 760 490 752 520 M 822 470 Q 814 490 822 520" stroke="#12161d" stroke-width="3" fill="none" opacity=".7"/>' +
      '<rect x="763" y="456" width="48" height="62" rx="2" fill="#6e5026" stroke="#0b0d10" stroke-width="4"/>' +
      '<rect x="770" y="463" width="34" height="48" fill="#16242c" stroke="#0b0d10" stroke-width="2.5"/>' +
      '<ellipse cx="787" cy="484" rx="9" ry="12" fill="#9fb0b0" opacity=".5"/><path d="M 780 490 Q 787 494 794 490" stroke="#5c6e70" stroke-width="2" fill="none" opacity=".8"/></g>';

    // 老摆渡人
    o += '<g class="rough">' +
      '<path d="M 888 612 L 900 424 Q 908 340 952 330 Q 996 340 1004 424 L 1018 612 Z" fill="#1b2a31" stroke="#0b0d10" stroke-width="6"/>' +
      '<path d="M 906 500 L 908 606 M 998 500 L 996 606" stroke="#0e171c" stroke-width="3" opacity=".8"/>' +
      '<ellipse cx="952" cy="300" rx="46" ry="11" fill="#141c22" stroke="#0b0d10" stroke-width="4"/>' +
      '<path d="M 916 300 Q 920 258 952 256 Q 984 258 988 300 Z" fill="#1a242b" stroke="#0b0d10" stroke-width="4.5"/>' +
      '<ellipse cx="952" cy="318" rx="16" ry="19" fill="#cfc4a8" stroke="#0b0d10" stroke-width="3"/>' +
      '<circle cx="946" cy="316" r="2.2" fill="#0b0d10"/><circle cx="958" cy="316" r="2.2" fill="#0b0d10"/>' +
      '<path d="M 932 372 Q 912 416 878 448" fill="none" stroke="#0b0d10" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M 932 372 Q 912 416 878 448" fill="none" stroke="#22333c" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="874" cy="452" r="8" fill="#cfc4a8" stroke="#0b0d10" stroke-width="3"/>' +
      '<line x1="874" y1="459" x2="874" y2="474" stroke="#0b0d10" stroke-width="3"/>' +
      '<path d="M 856 474 L 892 474 L 897 486 L 851 486 Z" fill="#1d262d" stroke="#0b0d10" stroke-width="3.5"/>' +
      '<rect x="855" y="486" width="38" height="46" rx="3" fill="#12191f" stroke="#0b0d10" stroke-width="3.5"/>' +
      '<path d="M 866 487 L 866 531 M 882 487 L 882 531" stroke="#0b0d10" stroke-width="1.8" opacity=".6"/>' +
      '<rect x="851" y="532" width="46" height="10" rx="2" fill="#1d262d" stroke="#0b0d10" stroke-width="3.5"/>' +
      '<ellipse cx="874" cy="508" rx="4" ry="7" fill="#6b5a48" opacity=".7"/></g>';

    // 路灯（右）
    o += '<circle cx="1120" cy="246" r="150" fill="url(#poolW)"/>' +
      '<circle cx="1120" cy="246" r="60" fill="#f5b455" opacity=".3" filter="url(#blur16)"/>' +
      '<line x1="1120" y1="270" x2="1120" y2="612" stroke="#0b0d10" stroke-width="13"/><line x1="1120" y1="270" x2="1120" y2="612" stroke="#2c3a44" stroke-width="6"/>' +
      '<rect x="1100" y="596" width="40" height="16" rx="3" fill="#22303a" stroke="#0b0d10" stroke-width="4"/>' +
      '<path d="M 1096 246 Q 1120 206 1144 246 Z" fill="#1d262d" stroke="#0b0d10" stroke-width="4"/>' +
      '<rect x="1100" y="246" width="40" height="44" rx="4" fill="url(#lampG)" stroke="#0b0d10" stroke-width="4"/>' +
      '<ellipse cx="1120" cy="268" rx="5" ry="10" fill="#fff2c0" class="flicker"/><rect x="1094" y="290" width="52" height="10" rx="2" fill="#1d262d" stroke="#0b0d10" stroke-width="3.5"/>' +
      '<path d="M 1098 246 L 1120 226 L 1142 246 Z" fill="#1d262d" stroke="#0b0d10" stroke-width="4"/>';

    // ---------- 热点 ----------
    o += hs('wait_board', hit(106, 140, 312, 226));
    o += hs('wait_booth', hit(452, 200, 244, 240));
    if (s.oldTickets.indexOf('wait') === -1) o += hs('ticket_wait', hit(318, 532, 66, 48));
    o += hs('wait_woman', hit(726, 366, 122, 250));
    o += hs('wait_ferryman', hit(846, 250, 200, 364));
    return o;
  };

  // ============================ 黑水渡口 · 泊位 ============================
  Art._scenes['pier.boat'] = function (s) {
    var o = '', i;
    o += '<defs>' +
      '<linearGradient id="hullG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3f4b"/><stop offset="1" stop-color="#16232b"/></linearGradient>' +
      '</defs>';
    // 夜空 & 海
    o += '<rect width="1280" height="720" fill="url(#skyG)"/>';
    var rnd = H.rng(43);
    for (i = 0; i < 30; i++) {
      var sx = 20 + rnd() * 1240, sy = 8 + rnd() * 290, sr = 0.6 + rnd() * 1.4;
      o += '<circle cx="' + sx.toFixed(0) + '" cy="' + sy.toFixed(0) + '" r="' + sr.toFixed(1) + '" fill="#d7dccf" opacity="' + (0.12 + rnd() * 0.4).toFixed(2) + '"/>';
    }
    o += '<circle cx="980" cy="120" r="110" fill="#cfd6c8" opacity=".08" filter="url(#blur16)"/><circle cx="980" cy="120" r="42" fill="#cfd2b8" opacity=".55"/><circle cx="962" cy="106" r="8" fill="#a9ad96" opacity=".5"/>' +
      '<g fill="none" stroke="#16283a" stroke-linecap="round" opacity=".7"><path d="M 820 140 Q 900 126 960 136 T 1130 128" stroke-width="10"/><path d="M 240 96 Q 320 84 400 94 T 560 88" stroke-width="7" opacity=".6"/></g>';
    o += '<rect x="0" y="300" width="1280" height="420" fill="url(#seaG)"/>' +
      '<rect x="0" y="266" width="1280" height="96" fill="url(#fogB)"/>';
    var gl = [[980, 322, 40, .36], [972, 340, 52, .26], [988, 360, 32, .26]];
    for (i = 0; i < gl.length; i++) {
      var g = gl[i];
      o += '<rect x="' + (g[0] - g[2] / 2) + '" y="' + g[1] + '" width="' + g[2] + '" height="4" rx="2" fill="#c9c69b" opacity="' + g[3] + '" class="shimmer" style="animation-delay:' + (i * 0.7).toFixed(1) + 's"/>';
    }
    var rr = H.rng(5);
    for (i = 0; i < 11; i++) {
      var lx = 30 + rr() * 1200, ly = 560 + rr() * 130, lw = 24 + rr() * 54;
      o += '<path d="M ' + lx.toFixed(0) + ' ' + ly.toFixed(0) + ' q ' + (lw / 2).toFixed(0) + ' -5 ' + lw.toFixed(0) + ' 0" stroke="#3f6670" stroke-width="3" fill="none" opacity="' + (0.18 + rr() * 0.2).toFixed(2) + '" stroke-linecap="round"/>';
    }

    // 渡船「夜枭号」
    o += '<g class="rough">' +
      // 船身
      '<path d="M 356 466 L 428 610 L 1064 606 L 1116 466 Z" fill="url(#hullG)" stroke="#0b0d10" stroke-width="6"/>' +
      '<path d="M 380 528 L 1096 522" stroke="#c9974a" stroke-width="4" opacity=".55"/>' +
      '<path d="M 400 562 L 1086 556" stroke="#0b0d10" stroke-width="3" opacity=".6"/>' +
      // 船头猫头鹰眼
      '<circle cx="452" cy="500" r="24" fill="#0d161c" stroke="#c9974a" stroke-width="4"/><circle cx="452" cy="500" r="9" fill="#c9974a"/><circle cx="452" cy="500" r="3.5" fill="#0b0d10"/>' +
      // 甲板
      '<rect x="376" y="438" width="716" height="28" rx="4" fill="#4c3624" stroke="#0b0d10" stroke-width="5"/>' +
      // 舷窗
      '<circle cx="560" cy="556" r="14" fill="#0d171d" stroke="#c9974a" stroke-width="4"/><circle cx="650" cy="554" r="14" fill="#0d171d" stroke="#c9974a" stroke-width="4"/><circle cx="740" cy="552" r="14" fill="#0d171d" stroke="#c9974a" stroke-width="4"/><circle cx="830" cy="550" r="14" fill="#0d171d" stroke="#c9974a" stroke-width="4"/>' +
      // 驾驶室
      '<rect x="872" y="308" width="196" height="132" rx="4" fill="#3a4c58" stroke="#0b0d10" stroke-width="5"/>' +
      '<rect x="886" y="324" width="52" height="42" fill="#12303e" stroke="#0b0d10" stroke-width="3.5"/><rect x="950" y="324" width="52" height="42" fill="#12303e" stroke="#0b0d10" stroke-width="3.5"/><rect x="1014" y="324" width="42" height="42" fill="#12303e" stroke="#0b0d10" stroke-width="3.5"/>' +
      '<rect x="856" y="294" width="228" height="18" rx="3" fill="#2a3a46" stroke="#0b0d10" stroke-width="4.5"/>' +
      // 烟囱
      '<rect x="908" y="192" width="36" height="104" fill="#2a333a" stroke="#0b0d10" stroke-width="5"/>' +
      '<rect x="900" y="180" width="52" height="14" rx="3" fill="#1d262d" stroke="#0b0d10" stroke-width="3.5"/>' +
      '<path d="M 910 214 L 942 214" stroke="#c9974a" stroke-width="4" opacity=".6"/>' +
      // 桅杆与信号灯
      '<rect x="632" y="66" width="12" height="376" fill="#3a2a1c" stroke="#0b0d10" stroke-width="4"/>' +
      '<line x1="570" y1="176" x2="704" y2="176" stroke="#0b0d10" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M 638 80 L 420 452 M 638 80 L 880 300 M 638 196 L 700 452" stroke="#1a2230" stroke-width="2.5" fill="none" opacity=".7"/>' +
      '<rect x="616" y="84" width="44" height="32" rx="7" fill="#2a333a" stroke="#0b0d10" stroke-width="4"/>' +
      '<circle cx="638" cy="100" r="12" fill="#c9974a" stroke="#0b0d10" stroke-width="3"/>' +
      '<circle class="sig-lamp" cx="638" cy="100" r="9" fill="#fff2c0"/>' +
      '<circle class="sig-lamp" cx="638" cy="100" r="30" fill="#f2b45a" opacity=".35" filter="url(#blur6)"/>' +
      '</g>';
    // 烟囱的烟
    o += '<g fill="none" stroke="#8b9a98" stroke-linecap="round" filter="url(#blur6)" class="smoke" opacity=".3"><path d="M 926 176 C 912 156 940 144 926 122" stroke-width="8"/></g>';

    // 栈桥与跳板（左）
    o += '<g class="rough">' +
      '<polygon points="0,566 306,540 360,564 0,660" fill="#4c3624" stroke="#0b0d10" stroke-width="5"/>' +
      '<polygon points="0,660 360,564 360,592 0,694" fill="#2a1c12" stroke="#0b0d10" stroke-width="5"/>' +
      '<rect x="196" y="556" width="34" height="64" rx="4" fill="#2a2f33" stroke="#0b0d10" stroke-width="4.5"/>' +
      '<ellipse cx="213" cy="556" rx="22" ry="7" fill="#3a4348" stroke="#0b0d10" stroke-width="4"/>' +
      // 跳板
      '<polygon points="256,560 432,470 462,488 276,590" fill="#5c4128" stroke="#0b0d10" stroke-width="5"/>' +
      '<path d="M 286 558 L 458 474 M 300 570 L 448 492" stroke="#2e1f12" stroke-width="2.5" opacity=".8"/>' +
      '<path d="M 262 540 L 430 452 M 284 574 L 470 484" stroke="#b09a6a" stroke-width="3" fill="none" opacity=".65"/>' +
      // 缆绳
      '<path d="M 232 566 Q 300 520 388 468" stroke="#b09a6a" stroke-width="4.5" fill="none"/></g>';
    if (s.oldTickets.indexOf('boat') === -1) o += H.oldTicket(224, 578, 18, 0.8);

    // 近景水波
    o += '<path d="M 80 700 L 240 692 M 1000 690 L 1200 682 M 320 712 L 520 706" stroke="#3f6670" stroke-width="3" opacity=".35" stroke-linecap="round"/>';

    // ---------- 热点 ----------
    o += hs('pier_water', hitPoly('0,640 268,592 280,612 0,700'));
    o += hs('pier_water', hit(1120, 570, 160, 150));
    o += hs('pier_boat', hit(440, 430, 660, 164));
    o += hs('gangplank', hit(240, 448, 232, 152));
    o += hs('pier_mastlamp', hit(596, 60, 86, 80));
    if (s.oldTickets.indexOf('boat') === -1) o += hs('ticket_boat', hit(192, 552, 66, 52));
    return o;
  };

  // ============================ 夜枭号 · 驾驶室 ============================
  Art._scenes['deck.wheel'] = function (s) {
    var f = s.flags, o = '', i;
    o += '<defs>' +
      '<linearGradient id="whWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a252d"/><stop offset=".45" stop-color="#2c3c47"/><stop offset="1" stop-color="#222f38"/></linearGradient>' +
      '<linearGradient id="whFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c1f15"/><stop offset="1" stop-color="#130d09"/></linearGradient>' +
      '<linearGradient id="whWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061019"/><stop offset=".6" stop-color="#12303e"/><stop offset="1" stop-color="#0b1c24"/></linearGradient>' +
      '<radialGradient id="poolC" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f6b95c" stop-opacity=".26"/><stop offset="1" stop-color="#f6b95c" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    // 墙
    o += '<rect width="1280" height="720" fill="url(#whWall)"/>';
    for (i = 0; i < 11; i++) o += '<line x1="' + (40 + i * 124) + '" y1="34" x2="' + (40 + i * 124) + '" y2="612" stroke="#0d151b" stroke-width="3.5" opacity=".6"/>';
    // 前窗（3 格，雾夜）
    o += '<g class="rough"><rect x="250" y="86" width="660" height="204" rx="6" fill="url(#whWin)" stroke="#0b0d10" stroke-width="7"/>' +
      '<circle cx="820" cy="140" r="18" fill="#d5cfae" opacity=".55"/><circle cx="826" cy="134" r="5" fill="#a9a88c" opacity=".5"/>' +
      '<ellipse cx="520" cy="222" rx="250" ry="24" fill="#9fb3ae" opacity=".16"/><ellipse cx="760" cy="252" rx="220" ry="20" fill="#9fb3ae" opacity=".12"/>' +
      '<rect x="250" y="252" width="660" height="38" fill="#0e2833" opacity=".8"/>' +
      '<path d="M 470 86 L 470 290 M 690 86 L 690 290" stroke="#0b0d10" stroke-width="10"/>' +
      '<path d="M 250 290 L 910 290" stroke="#0b0d10" stroke-width="8"/>' +
      '<rect x="236" y="88" width="14" height="204" fill="#3a2a1c" opacity=".8"/><rect x="910" y="88" width="14" height="204" fill="#3a2a1c" opacity=".8"/></g>';
    // 舱顶灯
    o += '<rect x="0" y="0" width="1280" height="34" fill="#0d151b"/>' +
      '<path d="M 360 34 L 360 60" stroke="#0b0d10" stroke-width="4"/>' +
      '<path d="M 332 60 L 388 60 L 398 78 L 322 78 Z" fill="#2c3a44" stroke="#0b0d10" stroke-width="4"/>' +
      '<ellipse cx="360" cy="84" rx="9" ry="10" fill="#ffe3a0" stroke="#0b0d10" stroke-width="2.5"/>' +
      '<circle cx="360" cy="86" r="110" fill="#f2b45a" opacity=".12" filter="url(#blur16)"/>';
    // 地板
    o += '<rect x="0" y="612" width="1280" height="108" fill="url(#whFloor)"/>' +
      '<path d="M 0 612 L 1280 612" stroke="#060403" stroke-width="5"/>';
    for (i = 0; i < 15; i++) o += '<line x1="' + (i * 88 + 12) + '" y1="612" x2="' + (i * 92 - 24) + '" y2="720" stroke="#0c0806" stroke-width="2.5" opacity=".7"/>';

    // 海图（左墙）
    o += '<g class="rough2" transform="rotate(-1.5 132 234)"><rect x="48" y="158" width="168" height="152" fill="#cfc09a" stroke="#0b0d10" stroke-width="4.5"/>' +
      '<path d="M 62 200 Q 92 176 122 196 T 186 188 M 70 262 Q 104 284 150 264 T 204 256" stroke="#7a8068" stroke-width="2.5" fill="none" opacity=".8"/>' +
      '<circle cx="172" cy="206" r="18" fill="none" stroke="#8a744a" stroke-width="2"/><path d="M 172 184 L 172 228 M 150 206 L 194 206 M 158 192 L 186 220 M 186 192 L 158 220" stroke="#8a744a" stroke-width="1.8"/>' +
      '<path d="M 82 232 L 124 250 L 148 240" stroke="#9b3a26" stroke-width="2.5" fill="none" stroke-dasharray="5 4"/>' +
      '<text x="96" y="182" font-size="13" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#4a3a26">黑水渡口</text>' +
      '<circle cx="60" cy="170" r="3" fill="#8a6330"/><circle cx="204" cy="168" r="3" fill="#8a6330"/></g>';
    if (s.oldTickets.indexOf('wheel') === -1) o += H.oldTicket(62, 330, 22, 0.8);

    // 舵轮
    var wheelS = '<g transform="rotate(' + (f.helmOn ? 0 : 24) + ' 360 400)">' +
      '<circle cx="360" cy="400" r="90" fill="none" stroke="#0b0d10" stroke-width="22"/>' +
      '<circle cx="360" cy="400" r="90" fill="none" stroke="#b3874a" stroke-width="14"/>' +
      '<circle cx="360" cy="400" r="90" fill="none" stroke="#6e5026" stroke-width="3" opacity=".7"/>';
    for (i = 0; i < 8; i++) {
      var a = i * 45 * Math.PI / 180;
      var x1 = 360 + Math.cos(a) * 20, y1 = 400 + Math.sin(a) * 20, x2 = 360 + Math.cos(a) * 118, y2 = 400 + Math.sin(a) * 118;
      wheelS += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#0b0d10" stroke-width="13" stroke-linecap="round"/>' +
        '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + (x2 - Math.cos(a) * 22).toFixed(1) + '" y2="' + (y2 - Math.sin(a) * 22).toFixed(1) + '" stroke="#c9974a" stroke-width="6.5" stroke-linecap="round"/>' +
        '<circle cx="' + x2.toFixed(1) + '" cy="' + y2.toFixed(1) + '" r="7" fill="#e0b568" stroke="#0b0d10" stroke-width="3"/>';
    }
    wheelS += '<circle cx="360" cy="400" r="22" fill="url(#brassG)" stroke="#0b0d10" stroke-width="4.5"/><circle cx="360" cy="400" r="7" fill="#2a1c10"/></g>';
    o += '<g class="rough">' + wheelS +
      '<rect x="338" y="492" width="44" height="122" fill="#3a2a1c" stroke="#0b0d10" stroke-width="5"/>' +
      '<rect x="312" y="602" width="96" height="14" rx="3" fill="#2a1c12" stroke="#0b0d10" stroke-width="4"/></g>';

    // 舵机箱（皮带谜题入口）
    o += '<g class="rough"><rect x="500" y="330" width="224" height="232" rx="9" fill="url(#steelG)" stroke="#0b0d10" stroke-width="6"/>' +
      '<rect x="514" y="344" width="196" height="176" rx="5" fill="#0d151b" stroke="#1b242b" stroke-width="3.5"/>' +
      '<circle cx="556" cy="398" r="24" fill="url(#brassG)" stroke="#0b0d10" stroke-width="4"/><circle cx="556" cy="398" r="7" fill="#2a1c10"/>' +
      '<circle cx="668" cy="398" r="24" fill="url(#brassG)" stroke="#0b0d10" stroke-width="4"/><circle cx="668" cy="398" r="7" fill="#2a1c10"/>';
    if (f.helmOn) {
      o += '<path d="M 556 374 L 668 374" stroke="#0b0d10" stroke-width="9"/><path d="M 556 374 L 668 374" stroke="#8a5a2c" stroke-width="4.5"/>' +
        '<path d="M 556 422 L 668 422" stroke="#0b0d10" stroke-width="9"/><path d="M 556 422 L 668 422" stroke="#8a5a2c" stroke-width="4.5"/>' +
        '<circle cx="612" cy="462" r="6" fill="#ffd978" class="flicker-soft"/>';
    } else {
      o += '<path d="M 556 420 Q 590 470 636 452 Q 664 438 668 420" fill="none" stroke="#0b0d10" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M 556 420 Q 590 470 636 452 Q 664 438 668 420" fill="none" stroke="#8a5a2c" stroke-width="4.5" stroke-linecap="round"/>';
    }
    o += '<rect x="548" y="484" width="128" height="24" rx="3" fill="#8a6330" stroke="#0b0d10" stroke-width="3"/>' +
      '<text x="612" y="501" text-anchor="middle" font-size="14" letter-spacing="2" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#f0dca8">舵机 · 皮带</text></g>';

    // 车钟（右中）
    var leverAng = f.telegraphOk ? 26 : -26;
    o += '<g class="rough"><rect x="742" y="560" width="86" height="52" rx="4" fill="#3a2a1c" stroke="#0b0d10" stroke-width="5"/>' +
      '<rect x="768" y="478" width="34" height="86" fill="#8a6330" stroke="#0b0d10" stroke-width="4.5"/>' +
      '<circle cx="785" cy="440" r="46" fill="url(#brassG)" stroke="#0b0d10" stroke-width="5.5"/>' +
      '<circle cx="785" cy="440" r="33" fill="#d5c8a4" stroke="#0b0d10" stroke-width="3.5"/>' +
      '<path d="M 785 440 L 785 414 M 785 440 L 806 452" stroke="#2a1c10" stroke-width="3.5" stroke-linecap="round"/>' +
      '<g transform="rotate(' + leverAng + ' 785 440)"><line x1="785" y1="440" x2="785" y2="412" stroke="#0b0d10" stroke-width="6" stroke-linecap="round"/><circle cx="785" cy="410" r="7" fill="#9b3a26" stroke="#0b0d10" stroke-width="3"/></g>' +
      '<circle cx="785" cy="440" r="6" fill="#6e5026" stroke="#0b0d10" stroke-width="2.5"/>' +
      (f.telegraphOk ? '<rect x="838" y="452" width="22" height="22" rx="4" fill="#c9974a" stroke="#0b0d10" stroke-width="3"/>' : '<rect x="838" y="452" width="22" height="22" rx="4" fill="#0f171c" stroke="#0b0d10" stroke-width="3"/><path d="M 843 457 L 855 469 M 855 457 L 843 469" stroke="#5a4630" stroke-width="2.5"/>') +
      '</g>';

    // 罗盘台（右）
    o += '<g class="rough"><rect x="886" y="500" width="92" height="112" fill="#3a2a1c" stroke="#0b0d10" stroke-width="5"/>' +
      '<path d="M 886 500 L 978 500 L 962 478 L 902 478 Z" fill="#52361f" stroke="#0b0d10" stroke-width="4"/>' +
      '<circle cx="932" cy="384" r="76" fill="url(#brassG)" stroke="#0b0d10" stroke-width="6"/>' +
      '<circle cx="932" cy="384" r="56" fill="#10222c" stroke="#0b0d10" stroke-width="4.5"/>' +
      '<circle cx="932" cy="384" r="42" fill="none" stroke="#3f8a96" stroke-width="2.5" opacity=".55"/>' +
      '<circle cx="932" cy="384" r="26" fill="none" stroke="#3f8a96" stroke-width="2.5" opacity=".45"/>' +
      '<path d="M 932 336 L 940 384 L 932 432 L 924 384 Z" fill="#c94a32" opacity="' + (f.courseSet ? '1' : '.45') + '"/>' +
      '<circle cx="932" cy="384" r="5.5" fill="#e8c377" stroke="#0b0d10" stroke-width="2"/>' +
      '<path d="M 906 418 Q 932 430 958 418" stroke="#c9974a" stroke-width="4" fill="none"/></g>';

    // ---------- 热点 ----------
    o += hs('wheel_chart', hit(38, 142, 192, 180));
    if (s.oldTickets.indexOf('wheel') === -1) o += hs('ticket_wheel', hit(40, 316, 70, 54));
    o += hs('wheel_helm', hit(232, 272, 494, 300));
    o += hs('wheel_telegraph', hit(726, 388, 132, 208));
    o += hs('wheel_compass', hit(850, 296, 166, 320));
    return o;
  };

  // ============================ 夜枭号 · 客舱 ============================
  Art._scenes['deck.cabin'] = function (s) {
    var f = s.flags, o = '', i;
    o += '<defs>' +
      '<linearGradient id="cbWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#231d17"/><stop offset=".45" stop-color="#3e3225"/><stop offset="1" stop-color="#2e251b"/></linearGradient>' +
      '<linearGradient id="cbFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c1f15"/><stop offset="1" stop-color="#130d09"/></linearGradient>' +
      '<linearGradient id="doorNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1822"/><stop offset=".7" stop-color="#143240"/><stop offset="1" stop-color="#0c1e26"/></linearGradient>' +
      '</defs>';
    // 墙
    o += '<rect width="1280" height="720" fill="url(#cbWall)"/>';
    for (i = 0; i < 16; i++) o += '<line x1="' + (i * 84 + 22) + '" y1="34" x2="' + (i * 84 + 22) + '" y2="612" stroke="#15100b" stroke-width="2.5" opacity=".55"/>';
    o += '<rect x="0" y="0" width="1280" height="34" fill="#150f0a"/>' +
      '<rect x="0" y="580" width="1280" height="32" fill="#1e1610" stroke="#0b0806" stroke-width="4"/>' +
      '<rect x="0" y="612" width="1280" height="108" fill="url(#cbFloor)"/>' +
      '<path d="M 0 612 L 1280 612" stroke="#070504" stroke-width="5"/>';
    for (i = 0; i < 15; i++) o += '<line x1="' + (i * 88 + 12) + '" y1="612" x2="' + (i * 92 - 24) + '" y2="720" stroke="#0c0806" stroke-width="2.5" opacity=".7"/>';
    // 顶灯暖光
    o += '<line x1="640" y1="34" x2="640" y2="62" stroke="#0b0d10" stroke-width="4"/>' +
      '<path d="M 610 62 L 670 62 L 682 82 L 598 82 Z" fill="#3d3122" stroke="#0b0d10" stroke-width="4"/>' +
      '<ellipse cx="640" cy="90" rx="10" ry="12" fill="#ffe3a0" stroke="#0b0d10" stroke-width="3"/>' +
      '<circle cx="640" cy="94" r="170" fill="#f2b45a" opacity=".12" filter="url(#blur16)"/>';

    // 舷窗（左装饰 + 右热点）
    function porthole(cx, cy, r, hotspot) {
      var g = '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 10) + '" fill="url(#brassG)" stroke="#0b0d10" stroke-width="5.5"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#0b1c26" stroke="#0b0d10" stroke-width="4"/>' +
        '<path d="M ' + (cx - r * 0.5) + ' ' + (cy + r * 0.3) + ' Q ' + cx + ' ' + (cy + r * 0.45) + ' ' + (cx + r * 0.5) + ' ' + (cy + r * 0.3) + '" stroke="#3f6670" stroke-width="3" fill="none" opacity=".6"/>';
      if (hotspot) {
        g += '<circle cx="' + (cx + 16) + '" cy="' + (cy - 14) + '" r="3.5" fill="#ffd98a" opacity=".85" class="flicker-soft"/><circle cx="' + (cx + 16) + '" cy="' + (cy - 14) + '" r="12" fill="#f2b45a" opacity=".3" filter="url(#blur6)"/>' +
          '<circle cx="' + (cx - 14) + '" cy="' + (cy - 6) + '" r="3" fill="#ffe9a8" opacity=".7" class="flicker-soft"/>';
      }
      for (var k = 0; k < 8; k++) {
        var a = k * 45 * Math.PI / 180;
        g += '<circle cx="' + (cx + Math.cos(a) * (r + 2)).toFixed(1) + '" cy="' + (cy + Math.sin(a) * (r + 2)).toFixed(1) + '" r="4" fill="#6e5026" stroke="#0b0d10" stroke-width="2"/>';
      }
      return g;
    }
    o += '<g class="rough">' + porthole(122, 200, 46, false) + porthole(1100, 226, 52, true) + '</g>';

    // 长椅 + 鸦先生
    o += '<g class="rough"><rect x="56" y="496" width="252" height="18" rx="3" fill="#52361f" stroke="#0b0d10" stroke-width="4.5"/>' +
      '<rect x="56" y="440" width="252" height="14" rx="3" fill="#4a3220" stroke="#0b0d10" stroke-width="4"/>' +
      '<rect x="76" y="514" width="14" height="98" fill="#2e1e12" stroke="#0b0d10" stroke-width="4"/><rect x="276" y="514" width="14" height="98" fill="#2e1e12" stroke="#0b0d10" stroke-width="4"/></g>';
    o += '<g class="rough">' +
      '<path d="M 132 512 C 134 442 156 410 186 404 C 216 410 238 442 240 512 Z" fill="#1c1714" stroke="#0a0706" stroke-width="5"/>' +
      '<path d="M 170 412 L 202 412 L 186 452 Z" fill="#d8cdb4" stroke="#0a0706" stroke-width="3"/>' +
      '<path d="M 180 424 L 192 424 L 186 450 Z" fill="#2a1a12"/>' +
      '<g class="crow-head">' +
      '<path d="M 170 302 L 177 284 L 183 300 Z M 191 300 L 198 280 L 205 302 Z" fill="#15100d" stroke="#070504" stroke-width="3"/>' +
      '<circle cx="186" cy="340" r="40" fill="#17120f" stroke="#070504" stroke-width="5"/>' +
      '<g class="crow-eyes">' +
      '<circle cx="170" cy="332" r="16" fill="#e9e2d0" stroke="#0a0706" stroke-width="3.5"/><circle cx="204" cy="332" r="16" fill="#e9e2d0" stroke="#0a0706" stroke-width="3.5"/>' +
      '<circle cx="174" cy="335" r="5.5" fill="#0d0a08"/><circle cx="200" cy="335" r="5.5" fill="#0d0a08"/>' +
      '<circle cx="176" cy="333" r="1.8" fill="#fff"/><circle cx="202" cy="333" r="1.8" fill="#fff"/></g>' +
      '<path d="M 176 349 L 196 349 L 186 384 Z" fill="#4a4944" stroke="#0a0706" stroke-width="3.5"/>' +
      '</g>' +
      // 膝上的空碗
      '<path d="M 148 470 Q 152 502 186 502 Q 220 502 224 470 Z" fill="#cfc4a8" stroke="#0b0d10" stroke-width="4.5"/>' +
      '<ellipse cx="186" cy="470" rx="38" ry="9" fill="#3a342c" stroke="#0b0d10" stroke-width="3.5"/>' +
      '<path d="M 158 476 Q 170 482 184 480" stroke="#8a8072" stroke-width="2.5" fill="none" opacity=".7"/>' +
      '</g>';

    // 货舱口（地板舱门）
    o += '<g class="rough"><rect x="334" y="548" width="132" height="56" rx="5" fill="#0a1014" stroke="#3a4854" stroke-width="5"/>' +
      '<path d="M 360 556 L 360 600 M 440 556 L 440 600 M 360 572 L 440 572 M 360 588 L 440 588" stroke="#7c8b97" stroke-width="5"/>' +
      '<rect x="356" y="512" width="88" height="26" rx="4" fill="#22303a" stroke="#0b0d10" stroke-width="4"/>' +
      '<text x="400" y="531" text-anchor="middle" font-size="15" letter-spacing="2" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#d8b06a">货舱口</text></g>';

    // 守夜人
    o += '<g class="rough">' +
      '<path d="M 498 612 L 504 436 Q 508 396 560 388 Q 612 396 616 436 L 622 612 Z" fill="#232c31" stroke="#0b0d10" stroke-width="5.5"/>' +
      '<ellipse cx="560" cy="390" rx="44" ry="12" fill="#6e5026" stroke="#0b0d10" stroke-width="4"/>' +
      '<g class="helm-bob">' +
      '<circle cx="560" cy="330" r="52" fill="url(#brassG)" stroke="#0b0d10" stroke-width="6"/>';
    for (i = 0; i < 8; i++) {
      var ha = i * 45 * Math.PI / 180;
      o += '<circle cx="' + (560 + Math.cos(ha) * 43).toFixed(1) + '" cy="' + (330 + Math.sin(ha) * 43).toFixed(1) + '" r="4" fill="#6e5026"/>';
    }
    o += '<rect x="550" y="264" width="20" height="14" rx="3" fill="#8a6330" stroke="#0b0d10" stroke-width="3"/>' +
      '<circle cx="560" cy="334" r="30" fill="#2a2018" stroke="#0b0d10" stroke-width="4.5"/>' +
      '<circle cx="560" cy="334" r="23" fill="#0c1c24" stroke="#0b0d10" stroke-width="3"/>' +
      '<path d="M 545 325 Q 551 315 562 313" stroke="#9fc0cc" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>' +
      '<circle cx="560" cy="334" r="18" fill="#f5b455" opacity=".18" filter="url(#blur6)"/>' +
      '<circle cx="560" cy="334" r="5.5" fill="#ffd27a" opacity=".85" class="flicker-soft"/>' +
      '<line x1="516" y1="392" x2="516" y2="596" stroke="#0e171c" stroke-width="12" stroke-linecap="round"/>' +
      '</g></g>';

    // 船长木箱
    o += '<g class="rough">';
    if (!f.chestOpened) {
      o += '<rect x="744" y="516" width="250" height="90" rx="4" fill="url(#woodG)" stroke="#0b0d10" stroke-width="6"/>' +
        '<path d="M 752 516 Q 752 462 806 456 L 932 456 Q 986 462 986 516 Z" fill="#4a3220" stroke="#0b0d10" stroke-width="6"/>' +
        '<path d="M 768 458 L 768 604 M 970 458 L 970 604" stroke="#8a6330" stroke-width="10" opacity=".85"/>' +
        '<path d="M 752 520 L 986 520" stroke="#0b0d10" stroke-width="4" opacity=".7"/>' +
        '<rect x="842" y="498" width="54" height="42" rx="5" fill="url(#brassG)" stroke="#0b0d10" stroke-width="4"/>' +
        '<circle cx="855" cy="514" r="6.5" fill="#1c140a" stroke="#6e5026" stroke-width="2"/><circle cx="869" cy="514" r="6.5" fill="#1c140a" stroke="#6e5026" stroke-width="2"/><circle cx="883" cy="514" r="6.5" fill="#1c140a" stroke="#6e5026" stroke-width="2"/>' +
        '<text x="869" y="534" text-anchor="middle" font-size="10" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#2a1c0c">灯语所指</text>' +
        '<rect x="752" y="596" width="26" height="14" fill="#2a1c12" stroke="#0b0d10" stroke-width="3"/><rect x="960" y="596" width="26" height="14" fill="#2a1c12" stroke="#0b0d10" stroke-width="3"/>';
    } else {
      o += '<path d="M 752 516 Q 752 408 870 402 Q 988 408 988 516 Z" fill="#3f2a1a" stroke="#0b0d10" stroke-width="6"/>' +
        '<path d="M 770 510 Q 776 438 870 432 Q 964 438 970 510 Z" fill="#0c0908" stroke="#0b0d10" stroke-width="4"/>' +
        '<rect x="744" y="516" width="250" height="90" rx="4" fill="url(#woodG)" stroke="#0b0d10" stroke-width="6"/>' +
        '<path d="M 752 520 L 986 520" stroke="#0b0d10" stroke-width="4" opacity=".7"/>' +
        '<path d="M 768 520 L 768 604 M 970 520 L 970 604" stroke="#8a6330" stroke-width="10" opacity=".85"/>' +
        '<rect x="752" y="596" width="26" height="14" fill="#2a1c12" stroke="#0b0d10" stroke-width="3"/><rect x="960" y="596" width="26" height="14" fill="#2a1c12" stroke="#0b0d10" stroke-width="3"/>';
    }
    o += '</g>';

    // 下船的跳板（右门）
    o += '<g class="rough"><rect x="1038" y="292" width="204" height="320" rx="5" fill="#1a130e" stroke="#0b0d10" stroke-width="6"/>' +
      '<rect x="1052" y="306" width="176" height="300" fill="url(#doorNight)" stroke="#0b0d10" stroke-width="4"/>' +
      '<circle cx="1206" cy="356" r="5" fill="#ffd98a" opacity=".85" class="flicker-soft"/><circle cx="1206" cy="356" r="18" fill="#f2b45a" opacity=".3" filter="url(#blur6)"/>' +
      '<path d="M 1052 520 L 1228 520 M 1052 556 L 1228 556 M 1052 592 L 1228 592" stroke="#22303a" stroke-width="4" opacity=".8"/>' +
      '<path d="M 1100 600 L 1180 600" stroke="#5a4630" stroke-width="6"/></g>';

    // ---------- 热点 ----------
    o += hs('cabin_crow', hit(124, 286, 130, 276));
    o += hs('cabin_hatch', hit(340, 506, 122, 102));
    o += hs('cabin_keeper', hit(494, 258, 134, 352));
    o += hs('cabin_chest', hit(732, 438, 268, 172));
    o += hs('cabin_window', hit(1034, 162, 132, 128));
    o += hs('cabin_gangway', hit(1028, 256, 222, 358));
    return o;
  };
})(typeof window !== 'undefined' ? window : globalThis);
