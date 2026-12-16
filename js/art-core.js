/* 《黑水渡口》美术核心：调色板 / 公共 defs / 热点工具 / 道具图标 / 旧船票 / 标题画面 */
(function (root) {
  'use strict';
  var Art = root.Art = root.Art || {};

  var P = {
    ink: '#0b0d10',
    night1: '#040a12', night2: '#0a1926', night3: '#143040',
    moon: '#d8d2b4',
    sea1: '#1b454f', sea2: '#0e2831', sea3: '#06151b',
    wood1: '#221710', wood2: '#36261a', wood3: '#4c3624', wood4: '#65492f', wood5: '#7a5a38',
    brass: '#c9974a', brassD: '#8a6330', brassL: '#e8c377', amber: '#f2b45a', flame: '#ffe9a8',
    rust: '#9b4d2a', rustD: '#6c3420',
    moss: '#3a4a3c', slate: '#39464e', slateD: '#232e35', hull: '#22323c',
    paper: '#d9c59c', paperD: '#b29a72', bone: '#e8dec4',
    iron1: '#121519', iron2: '#1f252b', iron3: '#2f3841', iron4: '#46525d'
  };
  Art.P = P;

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function defs(extra) {
    return '<defs>' +
      '<filter id="rough" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter>' +
      '<filter id="rough2" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2" xChannelSelector="R" yChannelSelector="G"/></filter>' +
      '<filter id="blur6" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>' +
      '<filter id="blur16" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="16"/></filter>' +
      '<filter id="glowS" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="glowM" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="grainF" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" result="t"/><feColorMatrix in="t" type="saturate" values="0"/></filter>' +
      '<radialGradient id="vig" cx="50%" cy="46%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#04060a" stop-opacity=".72"/></radialGradient>' +
      '<linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03070d"/><stop offset=".55" stop-color="#0a1926"/><stop offset="1" stop-color="#173442"/></linearGradient>' +
      '<linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c4650"/><stop offset=".4" stop-color="#0f2a34"/><stop offset="1" stop-color="#05131a"/></linearGradient>' +
      '<linearGradient id="fogB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa6a8" stop-opacity="0"/><stop offset=".5" stop-color="#8fa6a8" stop-opacity=".2"/><stop offset="1" stop-color="#8fa6a8" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="lampG"><stop offset="0" stop-color="#fff6d2"/><stop offset=".5" stop-color="#f8c765"/><stop offset="1" stop-color="#c97a2e"/></radialGradient>' +
      '<radialGradient id="fireG" cx="50%" cy="78%" r="80%"><stop offset="0" stop-color="#ffe08a"/><stop offset=".4" stop-color="#f08a2e"/><stop offset=".8" stop-color="#a4341a"/><stop offset="1" stop-color="#3a0f08"/></radialGradient>' +
      '<radialGradient id="brassG" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#e0b568"/><stop offset=".55" stop-color="#a97c3e"/><stop offset="1" stop-color="#5e4420"/></radialGradient>' +
      '<linearGradient id="steelG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#46545f"/><stop offset=".5" stop-color="#2c3841"/><stop offset="1" stop-color="#1a232a"/></linearGradient>' +
      '<linearGradient id="woodG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c3422"/><stop offset="1" stop-color="#2a1b11"/></linearGradient>' +
      (extra || '') + '</defs>';
  }
  function grain() {
    return '<rect width="1280" height="720" filter="url(#grainF)" opacity=".10" style="mix-blend-mode:overlay" pointer-events="none"/>' +
      '<rect width="1280" height="720" fill="url(#vig)" pointer-events="none"/>';
  }

  function hs(id, inner) {
    var label = (root.RL && root.RL.HOTSPOT_NAMES) ? root.RL.HOTSPOT_NAMES[id] : undefined;
    var dl = label ? ' data-label="' + label + '"' : '';
    return '<g class="hs" data-hs="' + id + '"' + dl + '>' + inner + '</g>';
  }
  function hit(x, y, w, h) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="rgba(0,0,0,0)" pointer-events="all"/>';
  }
  function hitPoly(pts) {
    return '<polygon points="' + pts + '" fill="rgba(0,0,0,0)" pointer-events="all"/>';
  }

  // 旧船票（隐藏收集品）
  function oldTicket(x, y, rot, sc, op) {
    rot = rot || 0; sc = sc || 1; op = (op === undefined) ? 1 : op;
    return '<g transform="translate(' + x + ',' + y + ') rotate(' + rot + ') scale(' + sc + ')" opacity="' + op + '">' +
      '<rect x="-15" y="-9" width="30" height="18" rx="1.5" fill="#d8c69c" stroke="#0b0d10" stroke-width="2"/>' +
      '<path d="M -4 -9 L -4 9" stroke="#8a744a" stroke-width="1.4" stroke-dasharray="2 2"/>' +
      '<circle cx="6" cy="0" r="3.6" fill="none" stroke="#9b3a26" stroke-width="1.8"/>' +
      '<path d="M -12 -4 L -7 -4 M -12 0 L -8 0" stroke="#6b5a40" stroke-width="1.5"/></g>';
  }

  Art._ = { rng: rng, defs: defs, grain: grain, hs: hs, hit: hit, hitPoly: hitPoly, oldTicket: oldTicket };

  // ================= 道具图标（64x64） =================
  Art.itemIcon = function (id) {
    var sw = 'stroke="#120d0a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
    var s = '';
    switch (id) {
      case 'crank':
        s = '<g transform="rotate(-18 32 32)">' +
          '<rect x="28" y="26" width="8" height="30" rx="3" fill="#c9974a" ' + sw + '/>' +
          '<rect x="28" y="20" width="8" height="10" rx="2" fill="#8a6330" ' + sw + '/>' +
          '<path d="M 32 26 L 52 26 L 52 38" fill="none" stroke="#120d0a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M 32 26 L 52 26 L 52 38" fill="none" stroke="#c9974a" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<rect x="46" y="36" width="12" height="18" rx="5" fill="#6b4a2b" ' + sw + '/></g>';
        break;
      case 'horn_handle':
        s = '<g transform="rotate(-10 32 32)">' +
          '<rect x="29" y="16" width="6" height="36" rx="3" fill="#c9974a" ' + sw + '/>' +
          '<rect x="14" y="14" width="36" height="12" rx="6" fill="url(#brassG)" ' + sw + '/>' +
          '<circle cx="22" cy="20" r="4" fill="#1c140a"/><circle cx="42" cy="20" r="4" fill="#1c140a"/>' +
          '<circle cx="22" cy="20" r="1.6" fill="#e8c377"/><circle cx="42" cy="20" r="1.6" fill="#e8c377"/>' +
          '<path d="M 32 30 L 32 52" stroke="#8a6330" stroke-width="2.5"/></g>';
        break;
      case 'ticket_1':
      case 'ticket_2':
      case 'ticket_3': {
        var num = { ticket_1: '壹', ticket_2: '贰', ticket_3: '叁' }[id];
        var rot = { ticket_1: -9, ticket_2: 3, ticket_3: 12 }[id];
        s = '<g transform="rotate(' + rot + ' 32 32)">' +
          '<rect x="11" y="16" width="42" height="32" rx="2" fill="#d8c69c" ' + sw + '/>' +
          '<path d="M 22 16 L 22 48" stroke="#8a744a" stroke-width="2.2" stroke-dasharray="3 3"/>' +
          '<path d="M 15 25 L 20 25 M 15 32 L 20 32 M 15 39 L 20 39" stroke="#6b5a40" stroke-width="2"/>' +
          '<text x="38" y="39" text-anchor="middle" font-size="20" font-weight="bold" font-family="\'KaiTi\',\'STKaiti\',serif" fill="#8a2a1c">' + num + '</text>' +
          '<circle cx="46" cy="23" r="3.6" fill="none" stroke="#9b3a26" stroke-width="1.8"/></g>';
        break;
      }
      default:
        s = '<circle cx="32" cy="32" r="18" fill="#3a2a1c" ' + sw + '/>';
    }
    return '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" class="icon-svg">' + defs('') + s + '</svg>';
  };

  // ================= 标题画面背景（三部曲收束：左岸旅馆 · 右岸灯塔 · 中间夜枭号） =================
  Art.titleBG = function () {
    var rnd = rng(313), o = '';
    o += '<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" class="title-bg-svg">';
    o += defs('<linearGradient id="tSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02060c"/><stop offset=".55" stop-color="#0a1824"/><stop offset="1" stop-color="#15303c"/></linearGradient>' +
      '<radialGradient id="moonHalo"><stop offset="0" stop-color="#d8d2b4" stop-opacity=".28"/><stop offset="1" stop-color="#d8d2b4" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="beamG" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff3c9" stop-opacity=".42"/><stop offset="1" stop-color="#fff3c9" stop-opacity="0"/></linearGradient>');
    o += '<rect width="1280" height="720" fill="url(#tSky)"/>';
    for (var i = 0; i < 64; i++) {
      o += '<circle cx="' + (rnd() * 1280).toFixed(0) + '" cy="' + (rnd() * 380).toFixed(0) + '" r="' + (0.5 + rnd() * 1.3).toFixed(1) + '" fill="#d7dccf" opacity="' + (0.12 + rnd() * 0.45).toFixed(2) + '"/>';
    }
    o += '<circle cx="640" cy="150" r="210" fill="url(#moonHalo)"/>' +
      '<circle cx="640" cy="150" r="80" fill="#d3ccab"/><circle cx="614" cy="132" r="14" fill="#b6ad8c" opacity=".7"/><circle cx="668" cy="170" r="20" fill="#bcb392" opacity=".65"/><circle cx="658" cy="120" r="8" fill="#aba281" opacity=".7"/>' +
      '<path d="M 470 190 Q 560 170 650 178 T 840 162" stroke="#0e1e2a" stroke-width="12" fill="none" opacity=".6" stroke-linecap="round"/>' +
      '<path d="M 720 100 Q 800 88 880 96" stroke="#0e1e2a" stroke-width="7" fill="none" opacity=".5" stroke-linecap="round"/>';
    // 海
    o += '<rect x="0" y="440" width="1280" height="280" fill="url(#seaG)"/>';
    for (var j = 0; j < 7; j++) {
      var w = 130 - j * 14;
      o += '<rect x="' + (640 - w / 2 + (rnd() - .5) * 20).toFixed(0) + '" y="' + (462 + j * 24) + '" width="' + w + '" height="5" rx="2.5" fill="#c9c69b" opacity="' + (0.34 - j * 0.035).toFixed(2) + '" class="shimmer" style="animation-delay:' + (j * 0.6).toFixed(1) + 's"/>';
    }
    // 左岸：旅馆剪影（一盏亮窗）
    o += '<g class="title-inn">' +
      '<path d="M 0 470 L 60 452 L 150 446 L 250 458 L 330 486 L 380 522 L 396 600 L 0 600 Z" fill="#070d12" stroke="#030608" stroke-width="5"/>' +
      '<path d="M 70 470 L 96 380 L 124 396 L 142 330 L 236 310 L 300 366 L 322 420 L 350 474 Z" fill="#0a1116" stroke="#04080b" stroke-width="5"/>' +
      '<rect x="150" y="386" width="42" height="54" fill="#0c151b" stroke="#04080b" stroke-width="3"/>' +
      '<rect x="157" y="393" width="28" height="40" fill="url(#lampG)"/>' +
      '<circle cx="171" cy="413" r="60" fill="#f2b45a" opacity=".2" filter="url(#blur16)"/>' +
      '<rect x="252" y="396" width="34" height="44" fill="#0b1319" stroke="#04080b" stroke-width="3"/>' +
      '<path d="M 100 336 L 142 300 L 146 318 L 104 352 Z" fill="#05090c"/>' +
      '</g>';
    // 右岸：灯塔剪影（一束光）
    o += '<g class="title-inn">' +
      '<polygon points="1150,208 880,150 880,214" fill="url(#beamG)" opacity=".7" class="beam-sweep"/>' +
      '<path d="M 1040 610 L 1064 380 L 1088 300 L 1122 300 L 1146 380 L 1170 610 Z" fill="#0a1218" stroke="#04080c" stroke-width="5"/>' +
      '<rect x="1080" y="268" width="50" height="34" rx="4" fill="#0c141a" stroke="#04080c" stroke-width="4"/>' +
      '<circle cx="1105" cy="285" r="14" fill="url(#lampG)" class="flicker-soft"/>' +
      '<circle cx="1105" cy="285" r="42" fill="#f2b45a" opacity=".28" filter="url(#blur16)"/>' +
      '<path d="M 1076 268 L 1105 242 L 1134 268 Z" fill="#0a1218" stroke="#04080c" stroke-width="4"/>' +
      '<path d="M 980 610 L 1020 570 L 1100 556 L 1210 566 L 1280 590 L 1280 720 L 960 720 Z" fill="#070d11" stroke="#030608" stroke-width="5"/>' +
      '</g>';
    // 中央：夜枭号剪影
    o += '<g class="bob">' +
      '<path d="M 470 560 L 520 640 L 800 640 L 850 560 Z" fill="#0b141a" stroke="#04080b" stroke-width="5"/>' +
      '<rect x="516" y="520" width="288" height="34" rx="3" fill="#0d171e" stroke="#04080b" stroke-width="4"/>' +
      '<rect x="660" y="452" width="112" height="70" rx="3" fill="#0c161d" stroke="#04080b" stroke-width="4"/>' +
      '<rect x="674" y="466" width="28" height="26" fill="#f2b45a" opacity=".75"/>' +
      '<rect x="712" y="466" width="28" height="26" fill="#1a2e3a"/>' +
      '<rect x="676" y="410" width="18" height="44" fill="#0c151b" stroke="#04080b" stroke-width="4"/>' +
      '<rect x="596" y="300" width="10" height="222" fill="#0b1319"/>' +
      '<path d="M 560 330 L 642 330" stroke="#0b1319" stroke-width="6"/>' +
      '<circle cx="601" cy="296" r="10" fill="url(#lampG)" class="sig-lamp"/>' +
      '<circle cx="601" cy="296" r="30" fill="#f2b45a" opacity=".3" filter="url(#blur16)"/>' +
      '<rect x="498" y="596" width="274" height="6" rx="3" fill="#c9974a" opacity=".25"/>' +
      '</g>';
    // 倒影与雾
    o += '<path d="M 540 660 L 780 660 M 580 680 L 740 680 M 610 700 L 710 700" stroke="#c9c69b" stroke-width="4" opacity=".16" stroke-linecap="round"/>' +
      '<rect x="0" y="400" width="1280" height="150" fill="url(#fogB)" class="fog-drift"/>' +
      '<rect x="0" y="540" width="1280" height="150" fill="url(#fogB)" opacity=".7" class="fog-drift2"/>';
    o += grain() + '</svg>';
    return o;
  };
})(typeof window !== 'undefined' ? window : globalThis);
