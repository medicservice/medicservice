/*
 * Medic Service – Mod natalizia del sito (v2, dicembre 2026)
 * Un solo file, nessuna libreria esterna, nessun cookie, nessun dato raccolto.
 * Installazione: <script src="/natale.js" defer></script> prima di </body>.
 * Si accende e si spegne da sola con le date qui sotto.
 * Anteprima prima della data: aggiungere ?natale=1 all'indirizzo.
 * Resta accesa anche cambiando pagina, fino alla chiusura della scheda.
 */
(function () {
  'use strict';

  /* ===== IMPOSTAZIONI ===== */
  var CONFIG = {
    dal: '2026-12-05',          // primo giorno attivo (compreso)
    al: '2027-01-07',           // ultimo giorno attivo (compreso)
    passaggiBabbo: 2,           // quante volte passa Babbo Natale per visita
    primoPassaggioSec: 5,       // dopo quanti secondi passa la prima volta
    intervalloSec: 90,          // ogni quanti secondi ripassa
    fiocchi: 16,                // fiocchi di neve (0 = niente nevicata); metà su telefono
    scia: false,                 // scia di neve dietro al mouse (solo computer)
    neveSulMenu: true,          // bordo di neve sotto il menu in alto
    menu: '.nav, header',       // dove mettere la neve
    cappelli: '.btn--primary',   // bottoni con il cappello
    barraInBasso: '.mobilebar', // barra fissa in basso su telefono (regali e pulsante si appoggiano sopra)
    messaggio: 'Buon Natale da Medic Service!',
    sottotitolo: 'Regala salute a chi ami: prenota il buono regalo, lo ritiri in reception.',
    whatsapp: '393891255173',   // numero WhatsApp della reception (vuoto = niente pulsante)
    testoWhatsapp: 'Prenota su WhatsApp',
    messaggioWhatsapp: 'Ciao, vorrei un buono regalo Medic Service 🎁',
    link: '',                   // es. pagina buoni regalo; vuoto = nessun link
    testoLink: 'Scopri i buoni regalo'
  };

  /* ===== QUANDO ACCENDERSI ===== */
  var inUrl = /[?&]natale=1/.test(location.search);
  try { if (inUrl) sessionStorage.setItem('ms-natale-preview', '1'); } catch (e) {}
  var forza = inUrl || window.NATALE_FORZA;
  try { if (!forza && sessionStorage.getItem('ms-natale-preview') === '1') forza = true; } catch (e) {}
  var d = new Date();
  var oggi = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  if (!forza && (oggi < CONFIG.dal || oggi > CONFIG.al)) return;
  var spento = false;
  try { spento = localStorage.getItem('ms-natale-off') === '1'; } catch (e) {}

  var mm = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var fermo = mm('(prefers-reduced-motion: reduce)');
  var mouse = mm('(pointer: fine)');
  var piccolo = innerWidth < 700;

  /* ===== DISEGNI (SVG originali) ===== */
  var FLAKE = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g stroke="#fff" stroke-width="1.5" stroke-linecap="round" fill="none">' +
    [0, 60, 120].map(function (r) {
      return '<g transform="rotate(' + r + ' 12 12)"><path d="M12 1.5v21M12 5.5 9.6 3.2M12 5.5l2.4-2.3M12 18.5l-2.4 2.3M12 18.5l2.4 2.3"/></g>';
    }).join('') + '</g><circle cx="12" cy="12" r="1.6" fill="#fff"/></svg>');

  var WAVE = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 14"><path d="M0 0H120V4C112 4 110 11 101 11C93 11 92 5 84 5C76 5 74 13 64 13C54 13 53 4 44 4C36 4 34 10 26 10C18 10 14 4 0 4Z" fill="#fff"/><path d="M0 4C14 4 18 10 26 10C34 10 36 4 44 4" stroke="#dbe9f4" stroke-width="1" fill="none"/></svg>');

  var HAT = '<svg viewBox="0 0 64 56" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><linearGradient id="msnHat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ef5350"/><stop offset="1" stop-color="#a51515"/></linearGradient>' +
    '<radialGradient id="msnFur" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe7ee"/></radialGradient></defs>' +
    '<path d="M9 42C12 22 26 7 44 7C53 7 59 13 57 21C55 27 50 26 49 21C46 29 46 36 50 42Z" fill="url(#msnHat)"/>' +
    '<path d="M13 34C17 20 28 10 44 9" stroke="#fff" stroke-opacity=".28" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M4 40q4-5 8 0q4-5 8 0q4-5 8 0q4-5 8 0q4-5 8 0q4-5 8 0q3 4 0 8q-4 5-8 0q-4 5-8 0q-4 5-8 0q-4 5-8 0q-4 5-8 0q-4 5-8 0q-3-4 0-8Z" fill="url(#msnFur)"/>' +
    '<circle cx="54" cy="25" r="7" fill="url(#msnFur)"/></svg>';

  var WA_ICON = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2.2A9.7 9.7 0 0 0 3.6 16.8L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2z" fill="#fff"/><path d="M8.6 7.1c-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.2 1.3 3.4c.2.2 2.3 3.6 5.6 4.9 2.8 1.1 3.3.9 3.9.8.6-.1 2-.8 2.2-1.6.3-.8.3-1.4.2-1.6-.1-.1-.3-.2-.6-.4l-2-1c-.3-.1-.5-.2-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.3z" fill="#25D366"/></svg>';
  var GIFT_COLORS = [['#e53935', '#ffca28'], ['#2D99DA', '#ffffff'], ['#2e7d32', '#ffca28'], ['#f4f6f8', '#e53935'], ['#ffb300', '#c62828'], ['#7b1fa2', '#ffca28']];
  function giftSvg(i) {
    var c = GIFT_COLORS[i % GIFT_COLORS.length], b = c[0], r = c[1];
    return '<svg viewBox="0 0 48 50" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="7" y="20" width="34" height="28" rx="3" fill="' + b + '"/>' +
      '<rect x="28" y="20" width="13" height="28" rx="3" fill="#000" opacity=".14"/>' +
      '<rect x="4" y="14" width="40" height="9" rx="2.5" fill="' + b + '"/>' +
      '<rect x="4" y="20" width="40" height="3" fill="#000" opacity=".18"/>' +
      '<rect x="6" y="15" width="30" height="2.4" rx="1.2" fill="#fff" opacity=".35"/>' +
      '<rect x="21" y="14" width="6" height="34" fill="' + r + '"/>' +
      '<rect x="25" y="14" width="2" height="34" fill="#000" opacity=".12"/>' +
      '<path d="M24 14C16 1 5 5 9 12C11 16 18 15 24 14Z" fill="' + r + '"/>' +
      '<path d="M24 14C32 1 43 5 39 12C37 16 30 15 24 14Z" fill="' + r + '"/>' +
      '<path d="M23 13C18 7 13 7 12 10M25 13C30 7 35 7 36 10" stroke="#000" stroke-opacity=".22" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="24" cy="14" r="3.2" fill="' + r + '"/><circle cx="23" cy="13" r="1.1" fill="#fff" opacity=".5"/></svg>';
  }

  function zampa(x, y, cls, col) {
    return '<g transform="translate(' + x + ',' + y + ')"><g class="msn-leg ' + cls + '">' +
      '<path d="M0 0C2 8 3 13 1 19L0 28" stroke="' + col + '" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      '<path d="M-3 29h6" stroke="#2b1a12" stroke-width="4" stroke-linecap="round"/></g></g>';
  }
  function renna(x, y, rossa) {
    var naso = rossa
      ? '<circle class="msn-glow" cx="128" cy="20" r="8" fill="#ff5252" opacity=".35"/><circle cx="128" cy="20" r="3.6" fill="#e53935"/><circle cx="127" cy="19" r="1.2" fill="#fff" opacity=".7"/>'
      : '<circle cx="128" cy="20" r="3" fill="#2b1a12"/>';
    return '<g transform="translate(' + x + ',' + y + ')">' +
      zampa(34, 56, 'b', '#5a341d') + zampa(80, 56, '', '#5a341d') +
      '<g class="msn-bob">' +
      '<path d="M21 47Q12 38 16 32Q20 40 25 43Z" fill="#efe0c8"/>' +
      '<path d="M20 50C20 36 40 32 62 34C80 35 92 40 92 52C92 62 80 66 60 66C40 66 20 64 20 50Z" fill="url(#msnDeer)"/>' +
      '<ellipse cx="58" cy="61" rx="24" ry="4.5" fill="#e3c39d" opacity=".55"/>' +
      '<path d="M82 44C88 31 92 22 98 15L109 20C105 28 99 38 93 50Z" fill="url(#msnDeer)"/>' +
      '<path d="M96 10C102 3 114 5 120 11C126 13 131 17 129 22C125 26 115 24 108 24C101 24 96 18 96 10Z" fill="url(#msnDeer)"/>' +
      '<path d="M100 9l-10-5l11 1z" fill="#7a4a2c"/>' +
      '<g stroke="#d9b38c" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M102 6C99-4 103-12 110-16M103-3l-8-6M106-10l6-6"/><path d="M109 6C111-2 117-8 124-10M113-2l8-2M118-7l4-6"/></g>' +
      '<circle cx="108" cy="12" r="2" fill="#1a1a1a"/><circle cx="108.7" cy="11.3" r=".7" fill="#fff"/>' + naso +
      '<path d="M86 40C90 47 97 47 101 40" stroke="#c62828" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="89" cy="46" r="2.6" fill="#ffca28"/><circle cx="94" cy="47.5" r="2.6" fill="#ffca28"/><circle cx="99" cy="45" r="2.6" fill="#ffca28"/>' +
      '</g>' +
      zampa(28, 58, 'b', '#7a4a2c') + zampa(86, 58, '', '#7a4a2c') +
      '</g>';
  }

  var SLEIGH = '<svg viewBox="0 0 450 172" xmlns="http://www.w3.org/2000/svg"><defs>' +
    '<linearGradient id="msnRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef4b47"/><stop offset="1" stop-color="#8e1414"/></linearGradient>' +
    '<linearGradient id="msnGold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe082"/><stop offset=".5" stop-color="#ffb300"/><stop offset="1" stop-color="#ffe082"/></linearGradient>' +
    '<linearGradient id="msnDeer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b07247"/><stop offset="1" stop-color="#734326"/></linearGradient>' +
    '<linearGradient id="msnSack" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9a27e"/><stop offset="1" stop-color="#8a6446"/></linearGradient>' +
    '<radialGradient id="msnSkin" cx=".4" cy=".4" r=".7"><stop offset="0" stop-color="#ffe0cc"/><stop offset="1" stop-color="#f4b89a"/></radialGradient></defs>' +
    renna(300, 58, true) + renna(176, 70, false) +
    '<g transform="translate(0,24)">' +
    // sacco con regali
    '<rect x="26" y="8" width="14" height="12" rx="2" fill="#2e7d32" transform="rotate(-14 33 14)"/><rect x="31" y="6" width="3" height="14" fill="#ffca28" transform="rotate(-14 33 14)"/>' +
    '<rect x="42" y="6" width="12" height="13" rx="2" fill="#2D99DA" transform="rotate(10 48 12)"/><rect x="46.5" y="5" width="3" height="15" fill="#fff" transform="rotate(10 48 12)"/>' +
    '<path d="M22 60C12 40 20 20 40 20C58 20 68 38 62 60Z" fill="url(#msnSack)"/><path d="M30 22q8-8 16 0" stroke="#6d4c33" stroke-width="3" fill="none"/>' +
    // Babbo Natale
    '<path d="M84 40C90 50 100 52 108 49" stroke="#c62828" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="109" cy="49" r="4.5" fill="#2e7d32"/>' +
    '<path d="M78 64C76 40 86 30 100 30C114 30 122 40 121 64Z" fill="url(#msnRed)"/>' +
    '<path d="M99 33V64" stroke="#fff" stroke-width="5"/>' +
    '<rect x="77" y="51" width="45" height="6" fill="#212121"/><rect x="94" y="49.5" width="11" height="9" rx="1.5" fill="none" stroke="url(#msnGold)" stroke-width="2.2"/>' +
    '<g transform="translate(116,40)"><g class="msn-arm"><path d="M0 0C7-5 12-12 14-21" stroke="#d32f2f" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M10-19h8" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="15" cy="-25" r="4.6" fill="#2e7d32"/></g></g>' +
    '<circle cx="100" cy="21" r="11" fill="url(#msnSkin)"/>' +
    '<circle cx="93.5" cy="24" r="2.6" fill="#ff8a80" opacity=".55"/><circle cx="106.5" cy="24" r="2.6" fill="#ff8a80" opacity=".55"/>' +
    '<path d="M95 19.5q1.5-1.6 3 0M102 19.5q1.5-1.6 3 0" stroke="#3e2723" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
    '<path d="M88 22C87 39 95 47 100 47C105 47 113 39 112 22C108 30 92 30 88 22Z" fill="#fff"/><path d="M92 34C95 42 100 45 104 43" stroke="#dbe5ee" stroke-width="2" fill="none"/>' +
    '<path d="M93 27q7 4 7-1q0 5 7 1q-3 4-7 2q-4 2-7-2z" fill="#f4f7fa"/><circle cx="100" cy="24.5" r="2" fill="#f4a08a"/>' +
    '<path d="M88 16C90 4 103-2 115 2C121 4 125 10 127 17L121 18C119 12 113 8 107 10C103 12 101 14 100 16Z" fill="url(#msnRed)"/>' +
    '<rect x="86" y="12.5" width="29" height="6.5" rx="3.2" fill="#fff"/><circle cx="126" cy="19" r="4.3" fill="#fff"/>' +
    // slitta
    '<path d="M14 76C2 56 10 34 30 38C22 44 22 50 26 56L14 76Z" fill="#9e1b1b"/>' +
    '<path d="M14 70C14 60 20 56 30 56H128C140 56 146 62 150 72L158 92C162 104 152 118 136 118H40C24 118 14 104 14 90Z" fill="url(#msnRed)"/>' +
    '<path d="M22 62H140" stroke="url(#msnGold)" stroke-width="3.5" stroke-linecap="round"/>' +
    '<path d="M30 70H116" stroke="#fff" stroke-opacity=".22" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M27 76H137L145 95C147 103 141 109 133 109H43C33 109 27 101 27 91Z" stroke="url(#msnGold)" stroke-width="1.6" fill="none" opacity=".75"/>' +
    // agrifoglio sulla fiancata
    '<path d="M86 92C78 81 66 84 61 91C68 92 72 98 86 92Z" fill="#2e7d32"/><path d="M86 92C94 81 106 84 111 91C104 92 100 98 86 92Z" fill="#43a047"/>' +
    '<path d="M86 92C80 87 72 87 66 90M86 92C92 87 100 87 106 90" stroke="#1b5e20" stroke-width="1" fill="none"/>' +
    '<circle cx="81.5" cy="95" r="3.6" fill="#e53935"/><circle cx="90.5" cy="95" r="3.6" fill="#e53935"/><circle cx="86" cy="89.5" r="3.6" fill="#ef5350"/>' +
    '<circle cx="80.5" cy="94" r="1" fill="#fff" opacity=".7"/><circle cx="89.5" cy="94" r="1" fill="#fff" opacity=".7"/><circle cx="85" cy="88.5" r="1" fill="#fff" opacity=".7"/>' +
    '<path d="M42 118v14M124 118v14" stroke="url(#msnGold)" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M8 132H150C170 132 178 118 170 108C166 99 156 101 158 108" stroke="url(#msnGold)" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '</g>' +
    // redini
    '<path d="M108 73Q190 92 266 112M108 73Q250 70 390 100" stroke="#ffca28" stroke-width="1.6" fill="none"/>' +
    '</svg>';

  /* ===== STILI ===== */
  var css = '' +
    '.msn-layer{position:fixed;inset:0;pointer-events:none;z-index:2147483000;overflow:hidden}' +
    '.msn-hat{position:absolute;width:40px;height:35px;left:-15px;top:-20px;transform:rotate(-20deg);pointer-events:none;z-index:2;filter:drop-shadow(0 2px 2px rgba(0,0,0,.25));transition:transform .3s}' +
    '.msn-hat svg{width:100%;height:100%;display:block}' +
    '.msn-hat-host{position:relative;overflow:visible!important}' +
    '.msn-hat-host:hover .msn-hat{transform:rotate(-30deg) translateY(-3px)}' +
    '.nav .msn-hat{top:-9px;left:-17px}' +
    '.msn-cap{position:absolute;left:0;right:0;bottom:-11px;height:13px;background:url("' + WAVE + '") repeat-x;background-size:120px 13px;pointer-events:none;z-index:5;filter:drop-shadow(0 2px 2px rgba(16,38,58,.18))}' +
    '.msn-sleigh{position:absolute;top:0;left:0;will-change:transform;opacity:.95;filter:drop-shadow(0 4px 6px rgba(16,38,58,.18))}' +
    '.msn-sleigh svg{width:100%;height:100%;display:block;overflow:visible}' +
    '.msn-leg{transform-box:fill-box;transform-origin:50% 0;animation:msnGallop .4s ease-in-out infinite alternate}' +
    '.msn-leg.b{animation-delay:-.2s}' +
    '.msn-bob{animation:msnBob .4s ease-in-out infinite alternate}' +
    '.msn-arm{transform-box:fill-box;transform-origin:0 100%;animation:msnWave .55s ease-in-out infinite alternate}' +
    '.msn-glow{animation:msnGlow 1s ease-in-out infinite alternate}' +
    '@keyframes msnGallop{from{transform:rotate(30deg)}to{transform:rotate(-26deg)}}' +
    '@keyframes msnBob{from{transform:translateY(0)}to{transform:translateY(-2.5px)}}' +
    '@keyframes msnWave{from{transform:rotate(-12deg)}to{transform:rotate(28deg)}}' +
    '@keyframes msnGlow{from{opacity:.2}to{opacity:.6}}' +
    '.msn-gift{position:absolute;width:34.65px;height:36.96px;pointer-events:auto;cursor:pointer;will-change:transform;filter:drop-shadow(0 3px 3px rgba(0,0,0,.25))}' +
    '.msn-gift svg{width:100%;height:100%;display:block}' +
    '.msn-flake{position:absolute;top:0;left:0;background:url("' + FLAKE + '") center/contain no-repeat;will-change:transform;filter:drop-shadow(0 0 2px rgba(45,153,218,.55))}' +
    '.msn-flake.far{filter:blur(1px)}' +
    '.msn-spark{position:absolute;top:0;left:0;color:#ffd54f;text-shadow:0 0 4px rgba(255,202,40,.7);font-size:10px;line-height:1;will-change:transform}' +
    '.msn-toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,24px) scale(.96);opacity:0;transition:.4s cubic-bezier(.2,.9,.3,1.2);background:#fff;color:#10263a;border-radius:18px;box-shadow:0 18px 40px rgba(16,38,58,.28);padding:22px 20px 16px 18px;font:500 15px/1.45 Montserrat,system-ui,sans-serif;z-index:2147483001;width:min(92vw,430px);display:flex;gap:14px;align-items:flex-start;pointer-events:auto;overflow:hidden}' +
    '.msn-toast:before{content:"";position:absolute;left:0;right:0;top:0;height:7px;background:repeating-linear-gradient(-45deg,#c62828 0 9px,#fff 9px 18px)}' +
    '.msn-toast.on{opacity:1;transform:translate(-50%,0) scale(1)}' +
    '.msn-toast .msn-ico{width:46px;height:48px;flex:none}' +
    '.msn-toast b{display:block;font-weight:800;color:#c62828;font-size:16px;margin-bottom:2px}' +
    '.msn-toast a{color:#2D99DA;font-weight:700;text-decoration:none}' +
    '.msn-toast a.msn-wa{display:inline-flex;align-items:center;gap:8px;margin-top:10px;background:#25D366;color:#fff;border-radius:999px;padding:9px 16px 9px 12px;font-weight:700;font-size:14px;box-shadow:0 4px 12px rgba(37,211,102,.35);transition:transform .2s}' +
    '.msn-toast a.msn-wa:hover{transform:translateY(-1px)}' +
    '.msn-toast a.msn-wa svg{width:20px;height:20px;flex:none}' +
    '.msn-toast .msn-x{position:absolute;right:10px;top:12px;border:0;background:none;font-size:22px;line-height:1;cursor:pointer;color:#10263a;opacity:.45}' +
    '.msn-switch{position:fixed;left:12px;bottom:12px;z-index:2147483001;border:0;border-radius:20px;background:rgba(16,38,58,.72);color:#fff;font:600 12px Montserrat,system-ui,sans-serif;padding:7px 13px;cursor:pointer;opacity:.75;backdrop-filter:blur(4px)}' +
    '.msn-switch:hover{opacity:1}';

  function aggiungiStile() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
  }

  function altezzaBarra() {
    var b = CONFIG.barraInBasso && document.querySelector(CONFIG.barraInBasso);
    if (!b || getComputedStyle(b).display === 'none') return 0;
    var r = b.getBoundingClientRect();
    return r.bottom >= innerHeight - 2 ? r.height : 0;
  }

  /* ===== INTERRUTTORE ===== */
  function interruttore(giaSpento) {
    var b = document.createElement('button');
    b.className = 'msn-switch';
    b.type = 'button';
    b.textContent = giaSpento ? '❄ Accendi effetti di Natale' : '❄ Spegni effetti di Natale';
    b.addEventListener('click', function () {
      try { localStorage.setItem('ms-natale-off', giaSpento ? '0' : '1'); } catch (e) {}
      location.reload();
    });
    document.body.appendChild(b);
    var sposta = function () { b.style.bottom = (12 + altezzaBarra()) + 'px'; };
    sposta();
    addEventListener('resize', sposta);
  }

  /* ===== CAPPELLI E NEVE SUL MENU ===== */
  function mettiCappelli() {
    var bottoni = document.querySelectorAll(CONFIG.cappelli);
    for (var i = 0; i < bottoni.length; i++) {
      var b = bottoni[i];
      if (b.querySelector('.msn-hat') || !b.offsetWidth) continue;
      b.classList.add('msn-hat-host');
      var h = document.createElement('span');
      h.className = 'msn-hat';
      h.setAttribute('aria-hidden', 'true');
      h.innerHTML = HAT;
      b.appendChild(h);
    }
  }
  function neveSulMenu() {
    if (!CONFIG.neveSulMenu) return;
    var m = document.querySelector(CONFIG.menu);
    if (!m || m.querySelector('.msn-cap')) return;
    if (getComputedStyle(m).position === 'static') m.style.position = 'relative';
    var c = document.createElement('div');
    c.className = 'msn-cap';
    c.setAttribute('aria-hidden', 'true');
    m.appendChild(c);
  }

  /* ===== EFFETTI ANIMATI ===== */
  var layer, fiocchi = [], scia = [], scintille = [], slitte = [], regali = [];
  var passaggi = 0, nRegalo = 0;

  function creaNevicata() {
    var n = piccolo ? Math.round(CONFIG.fiocchi / 2) : CONFIG.fiocchi;
    for (var i = 0; i < n; i++) {
      var strato = i % 2; // 0 lontano, 1 medio
      var size = [5, 9, 15][strato] + Math.random() * [3, 5, 7][strato];
      var f = document.createElement('span');
      f.className = 'msn-flake' + (strato === 0 ? ' far' : '');
      f.style.width = f.style.height = size + 'px';
      f.style.opacity = ([0.35, 0.55, 0.7][strato] * (0.8 + Math.random() * 0.2)).toFixed(2);
      layer.appendChild(f);
      fiocchi.push({ el: f, x: Math.random() * innerWidth, y: Math.random() * innerHeight, v: [14, 26, 42][strato] + Math.random() * 10, a: Math.random() * 6.28, s: 0.6 + Math.random(), amp: [10, 18, 26][strato], rot: Math.random() * 360, vr: (Math.random() - 0.5) * 60 });
    }
  }

  var ultimo = 0;
  function onMove(e) {
    var t = performance.now();
    if (t - ultimo < 28) return;
    ultimo = t;
    var f = document.createElement('span');
    f.className = 'msn-flake';
    var size = 6 + Math.random() * 8;
    f.style.width = f.style.height = size + 'px';
    layer.appendChild(f);
    scia.push({ el: f, x: e.clientX - size / 2, y: e.clientY - size / 2, vx: (Math.random() - 0.5) * 40, vy: 20 + Math.random() * 40, vita: 1, rot: Math.random() * 360 });
    if (scia.length > 50) scia.shift().el.remove();
  }

  function scintilla(x, y) {
    var s = document.createElement('span');
    s.className = 'msn-spark';
    s.textContent = Math.random() < 0.7 ? '✦' : '•';
    s.style.fontSize = (7 + Math.random() * 9) + 'px';
    layer.appendChild(s);
    scintille.push({ el: s, x: x, y: y, vx: -20 - Math.random() * 30, vy: 10 + Math.random() * 30, vita: 1 });
  }

  function passaBabbo() {
    if (passaggi >= CONFIG.passaggiBabbo || document.hidden) return;
    passaggi++;
    var w = piccolo ? 200 : 300;
    var el = document.createElement('div');
    el.className = 'msn-sleigh';
    el.style.width = w + 'px';
    el.style.height = (w * 172 / 450) + 'px';
    el.innerHTML = SLEIGH;
    layer.appendChild(el);
    var lanci = [], n = piccolo ? 1 : 2;
    for (var i = 0; i < n; i++) lanci.push(0.3 + (0.45 / n) * i + Math.random() * 0.06);
    slitte.push({ el: el, w: w, x: -w - 30, y: 70 + Math.random() * Math.min(140, innerHeight * 0.18), v: (innerWidth + w) / (piccolo ? 6 : 8), t: 0, lanci: lanci, sc: 0 });
  }

  function lanciaRegalo(x, y) {
    var g = document.createElement('div');
    g.className = 'msn-gift';
    g.innerHTML = giftSvg(nRegalo++);
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', 'Apri il regalo');
    g.addEventListener('click', function () { apriToast(); for (var i = 0; i < regali.length; i++) if (regali[i].el === g) regali[i].vita = 0; });
    layer.appendChild(g);
    regali.push({ el: g, x: x, y: y, vx: 50 + Math.random() * 80, vy: -60 - Math.random() * 60, r: (Math.random() - 0.5) * 30, vr: (Math.random() - 0.5) * 300, terra: false, vita: 8, sq: 0 });
  }

  var toast = null, toastTimer = null;
  function apriToast() {
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'msn-toast';
      toast.setAttribute('role', 'status');
      var html = '<span class="msn-ico">' + giftSvg(0) + '</span><span><b>' + CONFIG.messaggio + '</b>' + CONFIG.sottotitolo;
      if (CONFIG.link) html += '<br><a href="' + CONFIG.link + '">' + CONFIG.testoLink + ' →</a>';
      if (CONFIG.whatsapp) html += '<br><a class="msn-wa" target="_blank" rel="noopener" href="https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(CONFIG.messaggioWhatsapp) + '">' + WA_ICON + CONFIG.testoWhatsapp + '</a>';
      html += '</span><button class="msn-x" type="button" aria-label="Chiudi">×</button>';
      toast.innerHTML = html;
      toast.querySelector('.msn-x').addEventListener('click', function () { toast.classList.remove('on'); });
      document.body.appendChild(toast);
    }
    toast.style.bottom = (16 + altezzaBarra()) + 'px';
    requestAnimationFrame(function () { toast.classList.add('on'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('on'); }, 12000);
  }

  function tr(el, x, y, extra) { el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)' + (extra || ''); }

  var barra = 0, barraT = 0;
  function step(dt) {
    var W = innerWidth, H = innerHeight, i;
    barraT -= dt;
    if (barraT <= 0) { barra = altezzaBarra(); barraT = 1; }
    for (i = 0; i < fiocchi.length; i++) {
      var f = fiocchi[i];
      f.y += f.v * dt; f.a += dt * f.s; f.rot += f.vr * dt;
      if (f.y > H + 20) { f.y = -20; f.x = Math.random() * W; }
      tr(f.el, f.x + Math.sin(f.a) * f.amp, f.y, ' rotate(' + f.rot.toFixed(0) + 'deg)');
    }
    for (i = scia.length - 1; i >= 0; i--) {
      var s = scia[i];
      s.vita -= dt * 1.2; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += 90 * dt;
      if (s.vita <= 0) { s.el.remove(); scia.splice(i, 1); continue; }
      s.el.style.opacity = s.vita.toFixed(2);
      tr(s.el, s.x, s.y, ' rotate(' + s.rot.toFixed(0) + 'deg) scale(' + (0.5 + s.vita * 0.6).toFixed(2) + ')');
    }
    for (i = scintille.length - 1; i >= 0; i--) {
      var p = scintille[i];
      p.vita -= dt * 1.1; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.vita <= 0) { p.el.remove(); scintille.splice(i, 1); continue; }
      p.el.style.opacity = p.vita.toFixed(2);
      tr(p.el, p.x, p.y, ' scale(' + (0.4 + p.vita).toFixed(2) + ')');
    }
    for (i = slitte.length - 1; i >= 0; i--) {
      var sl = slitte[i];
      sl.t += dt; sl.x += sl.v * dt;
      var y = sl.y + Math.sin(sl.t * 2.2) * 12 - sl.t * 5;
      var prog = (sl.x + sl.w) / (W + sl.w);
      while (sl.lanci.length && prog > sl.lanci[0]) { sl.lanci.shift(); lanciaRegalo(sl.x + sl.w * 0.08, y + sl.w * 0.12); }
      sl.sc += dt;
      while (sl.sc > 0.09) { sl.sc -= 0.09; scintilla(sl.x + sl.w * 0.03 + Math.random() * 10, y + sl.w * 0.34 + Math.random() * 8); }
      tr(sl.el, sl.x, y, ' rotate(' + (Math.cos(sl.t * 2.2) * -2.5).toFixed(2) + 'deg)');
      if (sl.x > W + 40) { sl.el.remove(); slitte.splice(i, 1); }
    }
    for (i = regali.length - 1; i >= 0; i--) {
      var g = regali[i];
      var fondo = H - 34 - barra;
      if (!g.terra) {
        g.vy += 980 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.r += g.vr * dt;
        if (g.y >= fondo) {
          g.y = fondo; g.sq = 1;
          if (Math.abs(g.vy) > 160) { g.vy *= -0.42; g.vx *= 0.55; g.vr *= 0.4; }
          else { g.terra = true; g.r = (Math.random() - 0.5) * 14; }
        }
      } else { g.vita -= dt; g.x += g.vx * dt * 0.1; g.vx *= 0.9; }
      g.sq = Math.max(0, g.sq - dt * 5);
      if (g.vita <= 0 || g.x > W + 40) {
        g.el.style.transition = 'opacity .45s, transform .45s';
        g.el.style.opacity = '0';
        (function (el) { setTimeout(function () { el.remove(); }, 500); })(g.el);
        regali.splice(i, 1);
        continue;
      }
      var schiacciaX = 1 + 0.22 * g.sq;
      var schiacciaY = 1 - 0.22 * g.sq;
      var zoom = 1;
      if (g.terra && g.vita > 4) {
        zoom = 1 + 0.13 * Math.pow(Math.max(0, Math.sin((8 - g.vita) * Math.PI * 2.2)), 2);
      }
      var sx = schiacciaX * zoom;
      var sy = schiacciaY * zoom;
      tr(g.el, g.x, g.y + 38 * (1 - schiacciaY) - (zoom - 1) * 18.48, ' rotate(' + g.r.toFixed(0) + 'deg) scale(' + sx.toFixed(2) + ',' + sy.toFixed(2) + ')');
    }
  }

  var prima = 0;
  function loop(t) {
    var dt = prima ? Math.min(0.05, (t - prima) / 1000) : 0.016;
    prima = t;
    step(dt);
    requestAnimationFrame(loop);
  }

  /* I link interni tengono ?natale=1, così l'anteprima non si perde nel menu. */
  function tieniAnteprimaNeiLink() {
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href');
      if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) continue;
      var url;
      try { url = new URL(href, location.href); } catch (e) { continue; }
      if (url.origin !== location.origin || url.searchParams.get('natale') === '1') continue;
      url.searchParams.set('natale', '1');
      links[i].setAttribute('href', url.pathname + url.search + url.hash);
    }
  }

  /* ===== AVVIO ===== */
  function avvia() {
    aggiungiStile();
    tieniAnteprimaNeiLink();
    if (spento) { interruttore(true); return; }
    mettiCappelli();
    neveSulMenu();
    interruttore(false);
    if (fermo) return; // "riduci movimento": solo cappelli e neve sul menu
    layer = document.createElement('div');
    layer.className = 'msn-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    if (CONFIG.fiocchi > 0) creaNevicata();
    if (CONFIG.scia && mouse) addEventListener('mousemove', onMove, { passive: true });
    setTimeout(passaBabbo, CONFIG.primoPassaggioSec * 1000);
    setInterval(passaBabbo, CONFIG.intervalloSec * 1000);
    addEventListener('resize', function () { piccolo = innerWidth < 700; });
    if (window.NATALE_DEBUG) window.__msn = { passa: function () { passaggi = 0; passaBabbo(); }, step: step, toast: apriToast };
    requestAnimationFrame(loop);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia); else avvia();
})();
