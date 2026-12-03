(function () {
'use strict';
var store = window.RA_STORE;
var HOME_ORDER = ['robervania', 'rosilene'];
var WEEK = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
var WK3 = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], WK1 = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
var MON = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
var MONL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
var ST = { novo: 'Aguardando', confirmado: 'Confirmado', concluido: 'Concluído' };

/* ---------- ícones (traço fino, herdam a cor do texto) ---------- */
function ico(d, extra) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
var IC = {
  cal: ico('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  sc: ico('<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8.2 8.4 20 18M8.2 15.6 20 6"/>'),
  clk: ico('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  set: ico('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  out: ico('<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10"/>'),
  back: ico('<path d="M15 5l-7 7 7 7"/>'),
  next: ico('<path d="M9 5l7 7-7 7"/>'),
  plus: ico('<path d="M12 5v14M5 12h14"/>'),
  chk: ico('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  cal2: ico('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4"/>'),
  copy: ico('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  site: ico('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17"/>'),
  lock: ico('<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>')
};
var WA = '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>';

/* ---------- utilidades ---------- */
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function brl(n) { return Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
function brl0(n) { n = Number(n || 0); return n % 1 ? brl(n) : 'R$ ' + n.toLocaleString('pt-BR'); }
function pad(n) { return String(n).padStart(2, '0'); }
function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function pd(s) { var p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
function addDays(s, n) { var d = pd(s); d.setDate(d.getDate() + n); return ymd(d); }
function tmin(t) { var p = String(t || '0:0').split(':').map(Number); return (p[0] || 0) * 60 + (p[1] || 0); }
function hhmm(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function dlong(s) { var d = pd(s); return WEEK[d.getDay()] + ', ' + d.getDate() + ' de ' + MONL[d.getMonth()]; }
function dmed(s) { var d = pd(s); return WK3[d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()]; }
function dshort(s) { var d = pd(s); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1); }
function dur(m) { m = Number(m) || 0; if (m < 60) return m + ' min'; var h = Math.floor(m / 60), r = m % 60; return h + 'h' + (r ? pad(r) : ''); }
function dig(s) { return String(s || '').replace(/\D/g, ''); }
function fphone(s) { var d = dig(s).slice(0, 11); if (d.length <= 2) return d.length ? '(' + d : ''; if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2); if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6); return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7); }
function fwhats(s) { var d = dig(s); if (d.indexOf('55') === 0 && d.length > 11) d = d.slice(2); return fphone(d); }
function wanum(s) { var d = dig(s); return d.length <= 11 ? '55' + d : d; }
function first(n) { return String(n || '').trim().split(/\s+/)[0] || ''; }
function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
function today() { return ymd(new Date()); }
function nowMin() { var n = new Date(); return n.getHours() * 60 + n.getMinutes(); }
var toastT; function toast(t) { var o = document.querySelector('.toast'); if (o) o.remove(); var d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.innerHTML = IC.chk + '<span></span>'; d.lastChild.textContent = t; document.body.appendChild(d); clearTimeout(toastT); toastT = setTimeout(function () { d.classList.add('out'); setTimeout(function () { d.remove(); }, 250); }, 2600); }
function tap() { try { navigator.vibrate && navigator.vibrate(10); } catch (e) {} }
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

/* ---------- dados ---------- */
var CFG = { pros: [], payments: [] }, TAKEN = {}, ready = false, loadErr = '';
function tkey(p, d, t) { return p + '|' + d + '|' + t; }
function allSlots(p) { var o = [], s = tmin(p.start), e = tmin(p.end), st = Math.max(15, +p.step || 60); for (var t = s; t + st <= e; t += st) o.push(hhmm(t)); return o; }
function freeSlots(p, date) {
  if ((p.closed || []).indexOf(date) >= 0) return [];
  var td = today(), nm = nowMin();
  return allSlots(p).filter(function (t) { return !TAKEN[tkey(p.id, date, t)] && !(date === td && tmin(t) <= nm + 30); });
}
function upcoming(p, n, only) { var o = [], d = new Date(); d.setHours(0, 0, 0, 0); for (var i = 0; i < 120 && o.length < n; i++) { var x = new Date(d); x.setDate(d.getDate() + i); var s = ymd(x); if ((p.days || []).indexOf(x.getDay()) >= 0 && (!only || freeSlots(p, s).length)) o.push(s); } return o; }
function minPrice(p) { var v = p.services.map(function (s) { return s.price; }); return v.length ? Math.min.apply(null, v) : 0; }
function nextFree(p) { var d = upcoming(p, 1, true)[0]; return d ? { date: d, time: freeSlots(p, d)[0] } : null; }
function loadTaken() { return store.taken().then(function (l) { var m = {}; l.forEach(function (x) { m[tkey(x.proId, x.date, x.time)] = 1; }); TAKEN = m; }); }
function loadAll() { return Promise.all([store.config().then(function (c) { CFG = c; }), loadTaken()]).then(function () { ready = true; loadErr = ''; }, function () { loadErr = 'Não consegui carregar a agenda. Verifique a internet e tente de novo.'; ready = true; }); }
function limitDay() { var l = new Date(); l.setDate(l.getDate() + 120); return ymd(l); }
function works(p, ds) { return (p.days || []).indexOf(pd(ds).getDay()) >= 0 && ds >= today() && ds <= limitDay(); }

/* agrupa horários em manhã / tarde / noite */
function grouped(times, cell) {
  var g = [['Manhã', []], ['Tarde', []], ['Noite', []]];
  times.forEach(function (t) { var m = tmin(t); g[m < 720 ? 0 : m < 1080 ? 1 : 2][1].push(t); });
  return g.filter(function (x) { return x[1].length; }).map(function (x) { return '<div class="tg"><span class="tg-l">' + x[0] + '</span><div class="slots">' + x[1].map(cell).join('') + '</div></div>'; }).join('');
}

/* ---------- calendário ---------- */
function mkey(d) { return d.slice(0, 7); }
function monthShift(k, n) { var p = k.split('-').map(Number), d = new Date(p[0], p[1] - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
function dayCell(p, ds, sel, kind, act, label) {
  var td = today(), open = works(p, ds), closed = (p.closed || []).indexOf(ds) >= 0, cls = 'cd', ok, extra = '';
  ok = kind === 'client' ? open && !closed && freeSlots(p, ds).length > 0 : open;
  if (ds === sel) cls += ' on'; if (ds === td) cls += ' today'; if (!ok) cls += ' dis'; if (kind !== 'client' && open && closed) cls += ' shut';
  if (kind === 'agenda' && ok) {
    var n = A.book.filter(function (b) { return b.date === ds && b.status === 'novo'; }).length;
    var c = A.book.filter(function (b) { return b.date === ds && (b.status === 'confirmado' || b.status === 'concluido'); }).length;
    extra = n ? '<i class="bd">' + n + '</i>' : c ? '<i class="dt"></i>' : '';
  } else if (kind === 'client' && ok) extra = '<i class="dt"></i>';
  return '<button class="' + cls + '"' + (ok ? ' data-a="' + act + '" data-d="' + ds + '"' : ' disabled') + ' aria-label="' + dlong(ds) + '">' + (label || '') + '<b>' + pd(ds).getDate() + '</b>' + extra + '</button>';
}
function monthGrid(p, sel, month, kind, act) {
  var y = +month.slice(0, 4), m = +month.slice(5) - 1, first = new Date(y, m, 1).getDay(), total = new Date(y, m + 1, 0).getDate(), cells = '';
  for (var i = 0; i < first; i++) cells += '<span></span>';
  for (var d = 1; d <= total; d++) cells += dayCell(p, y + '-' + pad(m + 1) + '-' + pad(d), sel, kind, act);
  return '<div class="cal-w">' + WK1.map(function (l, i) { return '<span title="' + WK3[i] + '">' + l + '</span>'; }).join('') + '</div><div class="cal-g">' + cells + '</div>';
}
function navBtns(act, k, canPrev, canNext) {
  return '<div class="navs"><button class="ib" data-a="' + act + '" data-k="' + k + '" data-n="-1"' + (canPrev ? '' : ' disabled') + ' aria-label="Anterior">' + IC.back + '</button><button class="ib" data-a="' + act + '" data-k="' + k + '" data-n="1"' + (canNext ? '' : ' disabled') + ' aria-label="Próximo">' + IC.next + '</button></div>';
}
function calMonth(p, sel, month, kind, act) {
  var cur = today().slice(0, 7);
  return '<div class="cal"><div class="cal-h"><b>' + cap(MONL[+month.slice(5) - 1]) + ' <span>' + month.slice(0, 4) + '</span></b>' + navBtns('mnav', kind, month > cur, month < monthShift(cur, 4)) + '</div>' + monthGrid(p, sel, month, kind, act) + '</div>';
}

/* ---------- estado ---------- */
var S = { view: 'home', pro: null, svc: null, date: null, month: null, time: null, name: '', phone: '', pay: '', err: {}, copied: false, lost: '', busy: false };
try { var sc = JSON.parse(ls('ra-cliente') || '{}'); S.name = sc.name || ''; S.phone = sc.phone || ''; } catch (e) {}
var UI = { month: false, pend: true };
try { Object.assign(UI, JSON.parse(ls('ra-ui3') || '{}')); } catch (e) {}
var A = { me: null, tab: 'agenda', date: null, month: null, wstart: null, book: [], add: null, unsub: null, confirm: null, formSvc: null, busy: false };
var PW = { on: !!store.authType, kind: store.authType, busy: false, err: '' };
function isAdm() { return location.hash === '#adm' || (!!store.authErr && !A.me); }
var app = $('app');

/* ================= CLIENTE ================= */
function bar(title, step, back) {
  return '<header class="bar"><div class="wrap bar-in"><button class="ib" data-a="' + back + '" aria-label="Voltar">' + IC.back + '</button><h2>' + esc(title) + '</h2>' +
    (step ? '<span class="steps" aria-label="Passo ' + step + ' de 3">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= step ? 'on' : '') + '"></i>'; }).join('') + '</span>' : '<span></span>') + '</div></header>';
}
function demoBanner() { return store.demo ? '<div class="demo">Modo demonstração · dados só neste aparelho</div>' : ''; }
function lockup() { return '<div class="lockup"><span class="mono" role="img" aria-label="Studio R.A"><b>R</b><i>A</i></span><span class="word">STUDIO R.A</span><span class="script">salão de beleza</span></div>'; }
function avatar(p, cls) { return '<span class="ava' + (cls ? ' ' + cls : '') + '">' + esc(p.initials) + '</span>'; }
function vHome() {
  var cards = HOME_ORDER.map(function (id) {
    var p = byId(CFG.pros, id); if (!p) return '';
    var n = p.services.length, nf = nextFree(p);
    return '<button class="pro" data-a="pro" data-id="' + esc(p.id) + '">' + avatar(p) +
      '<span class="pro-b"><span class="eyebrow">Agenda</span><strong>' + esc(p.name) + '</strong><span class="muted">' + esc(p.role) + '</span>' +
      '<span class="pro-m">' + (n ? '<span>a partir de <b>' + brl0(minPrice(p)) + '</b></span>' : '<span>Serviços em breve</span>') + (nf ? '<span class="live"><i></i>' + (nf.date === today() ? 'Hoje' : WK3[pd(nf.date).getDay()] + ' ' + dshort(nf.date)) + ' · ' + nf.time + '</span>' : '') + '</span></span>' +
      '<span class="go">' + IC.next + '</span></button>';
  }).join('');
  return demoBanner() + '<header class="hero"><div class="wrap"><h1 class="sr">Studio R.A · Salão de Beleza</h1>' + lockup() + '<p class="lead">Escolha sua profissional e reserve seu horário em menos de um minuto. Sem cadastro.</p></div></header>' +
    '<main class="wrap view"><h2 class="sh">Agendar com</h2>' + (loadErr ? '<div class="note">' + esc(loadErr) + '</div>' : '<div class="stack">' + cards + '</div>') +
    '<ol class="how"><li><b>1</b>Serviço</li><li><b>2</b>Dia e horário</li><li><b>3</b>Seus dados</li></ol></main>' +
    '<footer class="foot wrap"><span>Studio R.A · Robervania Porto &amp; Rosilene Leal</span><a href="#adm">' + IC.lock + 'Área das profissionais</a></footer>';
}
function proOrder() { return CFG.pros.slice().sort(function (a, b) { return (a.id === 'rosilene' ? 0 : 1) - (b.id === 'rosilene' ? 0 : 1); }); }
function vServices() {
  var p = byId(CFG.pros, S.pro) || proOrder()[0]; if (!p) return vHome(); S.pro = p.id;
  var sw = '<div class="seg seg-pro" role="tablist" aria-label="Profissional">' + proOrder().map(function (x) { return '<button role="tab" aria-selected="' + (x.id === p.id) + '" class="' + (x.id === p.id ? 'on' : '') + '" data-a="pro" data-id="' + esc(x.id) + '">' + esc(first(x.name)) + '</button>'; }).join('') + '</div>';
  var list = p.services.length ? p.services.map(function (s) { return '<button class="row svc" data-a="svc" data-p="' + esc(p.id) + '" data-s="' + esc(s.id) + '"><span class="row-b"><b>' + esc(s.name) + '</b><small>' + dur(s.dur) + '</small></span><span class="price">' + brl(s.price) + '</span></button>'; }).join('') : '<div class="empty">' + esc(first(p.name)) + ' ainda está montando a lista de serviços.</div>';
  return bar('Escolha o serviço', 1, 'home') + '<main class="wrap view gap">' + sw + '<section class="panel" id="sec-' + esc(p.id) + '"><div class="panel-h">' + avatar(p, 'sm') + '<div><h3>' + esc(p.name) + '</h3><small class="muted">' + esc(p.role) + '</small></div></div><div class="rows">' + list + '</div></section><div class="end"></div></main>';
}
function pickHead(p, s) {
  return '<div class="pick">' + avatar(p, 'sm') + '<div class="pick-b"><b>' + esc(s.name) + '</b><small>com ' + esc(first(p.name)) + ' · ' + dur(s.dur) + '</small></div><span class="price">' + brl(s.price) + '</span></div>';
}
function vTime() {
  var p = byId(CFG.pros, S.pro), s = p && byId(p.services, S.svc); if (!p || !s) { S.view = 'services'; return vServices(); }
  var days = upcoming(p, 200, true);
  if (!S.date || days.indexOf(S.date) < 0) { S.date = days[0] || null; S.time = null; }
  if (S.date && !S.month) S.month = mkey(S.date);
  if (S.time && S.date && freeSlots(p, S.date).indexOf(S.time) < 0) { S.time = null; S.lost = 'Esse horário acabou de ser ocupado. Escolha outro.'; }
  var body;
  if (!days.length) body = '<div class="empty">Sem horários livres agora. Fale direto no WhatsApp: <b>' + esc(fwhats(p.whats)) + '</b></div>';
  else {
    var free = freeSlots(p, S.date), inMonth = days.some(function (d) { return mkey(d) === S.month; });
    var shown = allSlots(p).filter(function (t) { return !(S.date === today() && tmin(t) <= nowMin() + 30); });
    body = (S.lost ? '<div class="note">' + esc(S.lost) + '</div>' : '') +
      '<section><h2 class="sh">Dia</h2>' + calMonth(p, S.date, S.month, 'client', 'day') + (inMonth ? '' : '<p class="hint">Sem horários neste mês. Toque na seta para ver o próximo.</p>') + '</section>' +
      '<section><h2 class="sh">Horário <span>' + esc(dmed(S.date)) + ' · ' + free.length + (free.length === 1 ? ' livre' : ' livres') + '</span></h2>' +
      grouped(shown, function (t) { return free.indexOf(t) >= 0 ? '<button class="slot' + (t === S.time ? ' on' : '') + '" data-a="time" data-t="' + t + '">' + t + '</button>' : '<span class="slot busy" aria-label="' + t + ' ocupado">' + t + '</span>'; }) + '</section>';
    S.lost = '';
  }
  return bar('Dia e horário', 2, 'services') + '<main class="wrap view gap">' + pickHead(p, s) + body + '<div class="end cta-pad"></div></main>' +
    '<div class="cta"><div class="wrap"><button class="btn gold" data-a="form"' + (S.time ? '' : ' disabled') + '>' + (S.time ? 'Continuar · ' + esc(dmed(S.date)) + ' às ' + S.time : 'Escolha um horário') + '</button></div></div>';
}
function summary(p, s) {
  return '<div class="panel sum">' + pickHead(p, s) + '<div class="sum-when">' + IC.cal + '<span><b>' + esc(cap(dlong(S.date))) + '</b> às <b>' + S.time + '</b></span></div></div>';
}
function vForm() {
  var p = byId(CFG.pros, S.pro), s = p && byId(p.services, S.svc); if (!p || !s) { S.view = 'services'; return vServices(); }
  var e = S.err;
  return bar('Seus dados', 3, 'time') + '<main class="wrap view gap">' + summary(p, s) +
    '<form id="bk" class="panel form" novalidate>' +
    '<div class="field"><label for="f-name">Seu nome</label><input class="input" id="f-name" autocomplete="name" placeholder="Como podemos te chamar?" value="' + esc(S.name) + '"><span class="err">' + (e.name || '') + '</span></div>' +
    '<div class="field"><label for="f-phone">WhatsApp</label><input class="input" id="f-phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="(11) 90000-0000" value="' + esc(S.phone) + '"><span class="err">' + (e.phone || '') + '</span></div>' +
    '<div class="field"><span class="lbl" id="l-pay">Forma de pagamento</span><div class="chips2" role="group" aria-labelledby="l-pay">' + CFG.payments.map(function (x) { return '<button type="button" class="pay' + (S.pay === x ? ' on' : '') + '" data-a="pay" data-v="' + esc(x) + '" aria-pressed="' + (S.pay === x) + '">' + esc(x) + '</button>'; }).join('') + '</div><span class="err">' + (e.pay || '') + '</span></div></form>' +
    '<p class="hint center">Sem cadastro. Seus dados servem só para esta reserva.</p><div class="end cta-pad"></div></main>' +
    '<div class="cta"><div class="wrap"><button class="btn gold" data-a="confirm"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'Reservando…' : 'Confirmar agendamento') + '</button></div></div>';
}
function msg(p, s) { return 'Olá, ' + first(p.name) + '! Quero confirmar meu agendamento no Studio R.A.\n\n*Serviço:* ' + s.name + ' (' + brl(s.price) + ')\n*Data:* ' + dlong(S.date) + ' às ' + S.time + '\n*Nome:* ' + S.name.trim() + '\n*Telefone:* ' + fphone(S.phone) + '\n*Pagamento:* ' + S.pay; }
function ics(p, s) {
  var d = S.date.replace(/-/g, ''), t = S.time.replace(':', '') + '00', e = hhmm(tmin(S.time) + (s.dur || 60)).replace(':', '') + '00';
  var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Studio R.A//PT', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@studio-ra', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + d + 'T' + t, 'DTEND:' + d + 'T' + e, 'SUMMARY:' + s.name + ' - Studio R.A (' + first(p.name) + ')', 'DESCRIPTION:Aguardando aprovação de ' + first(p.name) + '.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(txt);
}
function vDone() {
  var p = byId(CFG.pros, S.pro), s = p && byId(p.services, S.svc); if (!p || !s) { S.view = 'home'; return vHome(); }
  var url = 'https://wa.me/' + wanum(p.whats) + '?text=' + encodeURIComponent(msg(p, s));
  return '<main class="wrap view done"><div class="seal">' + IC.chk + '</div><h1>Pedido enviado, ' + esc(first(S.name)) + '!</h1>' +
    '<p class="lead">Seu horário já está reservado na agenda de ' + esc(first(p.name)) + ' e <b>aguarda a aprovação dela</b>. A confirmação chega pelo WhatsApp.</p>' + summary(p, s) +
    '<div class="duo"><a class="btn soft" href="' + esc(ics(p, s)) + '" download="agendamento-studio-ra.ics">' + IC.cal2 + 'Calendário</a><button class="btn soft" data-a="copy">' + IC.copy + (S.copied ? 'Copiada' : 'Copiar') + '</button></div>' +
    '<button class="link" data-a="again">Fazer outro agendamento</button><div class="end cta-pad"></div></main>' +
    '<div class="cta"><div class="wrap"><a class="btn wa" href="' + esc(url) + '" target="_blank" rel="noopener">' + WA + 'Avisar ' + esc(first(p.name)) + ' no WhatsApp</a></div></div>';
}

/* ================= PAINEL ================= */
function myPro() { return A.me && byId(CFG.pros, A.me.proId); }
// Login só com o nome: cada nome corresponde a um e-mail interno no Supabase (nunca aparece na tela).
var LOGIN_EMAIL = { rosilene: 'rosilene@studiora.example.com', robervania: 'robervania@studiora.example.com' };
function vLogin() {
  var who = A.who || ls('ra-who') || '';
  return demoBanner() + bar('Área das profissionais', 0, 'home') + '<main class="wrap view login"><div class="lockup sm"><span class="mono" role="img" aria-label="Studio R.A"><b>R</b><i>A</i></span></div><h1>Entrar</h1><p class="lead">Escolha seu nome e digite a senha.</p>' +
    '<form id="lg" class="panel form" novalidate><div class="field"><span class="lbl" id="l-who">Quem é você?</span><div class="seg seg-pro" role="radiogroup" aria-labelledby="l-who">' + proOrder().map(function (x) { return '<button type="button" role="radio" aria-checked="' + (who === x.id) + '" class="' + (who === x.id ? 'on' : '') + '" data-a="who" data-id="' + esc(x.id) + '">' + esc(first(x.name)) + '</button>'; }).join('') + '</div></div>' +
    '<div class="field"><label for="l-pw">Senha</label><input class="input" id="l-pw" type="password" autocomplete="current-password"></div><span class="err" id="l-err">' + esc(store.authErr || '') + '</span>' +
    '<button class="btn gold" data-a="login">' + (A.busy ? 'Entrando…' : 'Entrar') + '</button></form>' + (store.demo ? '<p class="hint center">Demonstração: senha demo</p>' : '<p class="hint center">Esqueceu a senha? Fale com quem administra o site.</p>') + '</main>';
}
function vSetPw() {
  var k = PW.kind, t = { invite: ['Bem-vinda ao painel', 'Crie sua senha para acessar a agenda do Studio R.A.'], first: ['Bem-vinda ao painel', 'Por segurança, troque a senha provisória por uma só sua.'], recovery: ['Crie uma nova senha', 'Escolha uma senha nova para entrar no painel.'], change: ['Trocar senha', 'Escolha uma senha nova para o painel.'] }[k] || ['Nova senha', ''];
  return '<main class="wrap view login"><div class="lockup sm">' + '<span class="mono" role="img" aria-label="Studio R.A"><b>R</b><i>A</i></span></div><h1>' + t[0] + '</h1><p class="lead">' + t[1] + '</p>' +
    '<form id="pw" class="panel form" novalidate><div class="field"><label for="p-1">Nova senha</label><input class="input" id="p-1" type="password" autocomplete="new-password" minlength="8"></div>' +
    '<div class="field"><label for="p-2">Repita a senha</label><input class="input" id="p-2" type="password" autocomplete="new-password"></div><span class="err" id="p-err">' + esc(PW.err) + '</span>' +
    '<button class="btn gold" data-a="setpw">' + (PW.busy ? 'Salvando…' : k === 'change' ? 'Salvar nova senha' : 'Salvar senha e entrar') + '</button>' + (k === 'change' ? '<button type="button" class="link" data-a="pwx">Cancelar</button>' : '') + '</form><p class="hint center">Mínimo de 8 caracteres.</p></main>';
}
function pending() { var td = today(); return A.book.filter(function (b) { return b.status === 'novo' && b.date >= td; }).length; }
function vAdmin() {
  var p = myPro(); if (!p) return bar('Painel', 0, 'home') + '<main class="wrap view login"><h1>Sem acesso</h1><p class="lead">Este e-mail não está ligado a nenhuma agenda.</p><button class="btn soft" data-a="logout">Sair</button></main>';
  var tabs = [['agenda', 'Agenda', IC.cal], ['servicos', 'Serviços', IC.sc], ['horarios', 'Horários', IC.clk], ['ajustes', 'Ajustes', IC.set]];
  var n = pending(), titles = { agenda: 'Agenda', servicos: 'Serviços', horarios: 'Horários', ajustes: 'Ajustes' };
  return demoBanner() + '<header class="ahead"><div class="wrap ahead-in">' + avatar(p, 'sm') + '<div class="ahead-b"><small>' + esc(first(p.name)) + '</small><h1>' + titles[A.tab] + '</h1></div><span class="pill on" id="pill"><i></i>Ao vivo</span></div></header>' +
    '<main class="wrap view gap apage">' + (A.tab === 'agenda' ? '<div id="live" class="gap"></div>' : A.tab === 'servicos' ? tabServ(p) : A.tab === 'horarios' ? tabHor(p) : tabSet(p)) + '</main>' +
    '<nav class="bnav" role="tablist"><div class="wrap bnav-in">' + tabs.map(function (t) { return '<button role="tab" aria-selected="' + (A.tab === t[0]) + '" class="' + (A.tab === t[0] ? 'on' : '') + '" data-a="tab" data-t="' + t[0] + '">' + t[2] + '<span>' + t[1] + '</span>' + (t[0] === 'agenda' && n ? '<i class="dot">' + n + '</i>' : '') + '</button>'; }).join('') + '</div></nav><div id="sheet"></div>';
}
function bookCard(b, showDate) {
  var wa = 'https://wa.me/' + wanum(b.phone) + '?text=' + encodeURIComponent('Olá, ' + first(b.name) + '! Aqui é do Studio R.A. Seu horário de ' + b.svcName + ' está confirmado para ' + dlong(b.date) + ' às ' + b.time + '.');
  var w = b.phone ? '<a class="mb" target="_blank" rel="noopener" href="' + esc(wa) + '" aria-label="WhatsApp de ' + esc(b.name) + '">' + WA + '</a>' : '';
  var a = '';
  if (b.status === 'novo') a = '<button class="mb f" data-a="st" data-id="' + esc(b.id) + '" data-v="confirmado">Aprovar</button>' + w + '<button class="mb t" data-a="st" data-id="' + esc(b.id) + '" data-v="cancelado">Recusar</button>';
  else if (b.status === 'confirmado') a = '<button class="mb" data-a="st" data-id="' + esc(b.id) + '" data-v="concluido">' + IC.chk + 'Concluir</button>' + w + '<button class="mb t" data-a="st" data-id="' + esc(b.id) + '" data-v="cancelado">Cancelar</button>';
  else if (b.status === 'concluido') a = '<button class="mb t" data-a="st" data-id="' + esc(b.id) + '" data-v="confirmado">Reabrir</button>';
  return '<article class="bk ' + esc(b.status) + '">' + (showDate ? '<div class="bk-when">' + esc(dmed(b.date)) + ' · <b>' + esc(b.time) + '</b></div>' : '') +
    '<div class="bk-top"><strong>' + esc(b.name) + '</strong><span class="st">' + esc(ST[b.status] || b.status) + '</span></div>' +
    '<p class="bk-d">' + esc(b.svcName) + ' · ' + brl(b.price) + (b.pay ? ' · ' + esc(b.pay) : '') + (b.phone ? '<br>' + esc(fphone(b.phone)) : '') + '</p>' + (a ? '<div class="acts">' + a + '</div>' : '') + '</article>';
}
function weekStart(ds) { return addDays(ds, -pd(ds).getDay()); }
function renderLive() {
  var el = $('live'); if (!el) return;
  var p = myPro(); var ds = upcoming(p, 12, false);
  if (!ds.length) { el.innerHTML = '<div class="empty">Nenhum dia de atendimento marcado. Abra a aba Horários.</div>'; return; }
  if (!A.date || (A.date < today())) A.date = ds[0];
  if (!A.month) A.month = mkey(A.date);
  if (!A.wstart) A.wstart = weekStart(A.date);
  var date = A.date, closed = (p.closed || []).indexOf(date) >= 0;
  var day = A.book.filter(function (b) { return b.date === date && b.status !== 'cancelado'; });
  var novos = day.filter(function (b) { return b.status === 'novo'; }).length, conf = day.filter(function (b) { return b.status === 'confirmado' || b.status === 'concluido'; });
  var total = conf.reduce(function (a, b) { return a + b.price; }, 0);
  var worksToday = works(p, date);
  var freeT = closed || !worksToday ? [] : allSlots(p).filter(function (t) { return !day.some(function (b) { return b.time === t; }) && !(date === today() && tmin(t) <= nowMin()); });
  var att = day.slice().sort(function (a, b) { return a.time.localeCompare(b.time); });
  var pend = A.book.filter(function (b) { return b.status === 'novo'; }).sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });

  var pendHtml = pend.length ? '<section class="panel alert"><button class="fold" data-a="fold" data-k="pend" aria-expanded="' + UI.pend + '"><span class="ring">' + pend.length + '</span><span class="fold-t">' + (pend.length === 1 ? 'Pedido aguardando aprovação' : 'Pedidos aguardando aprovação') + '</span><i class="chev' + (UI.pend ? ' up' : '') + '"></i></button>' + (UI.pend ? '<div class="alert-b">' + pend.map(function (b) { return bookCard(b, true); }).join('') + '</div>' : '') + '</section>' : '';

  var cur = today(), calBody, label, prevOk, nextOk;
  if (UI.month) { calBody = monthGrid(p, date, A.month, 'agenda', 'adate'); label = cap(MONL[+A.month.slice(5) - 1]) + ' <span>' + A.month.slice(0, 4) + '</span>'; prevOk = A.month > cur.slice(0, 7); nextOk = A.month < monthShift(cur.slice(0, 7), 4); }
  else {
    var cells = ''; for (var i = 0; i < 7; i++) { var d = addDays(A.wstart, i); cells += dayCell(p, d, date, 'agenda', 'adate', '<small>' + WK3[i] + '</small>'); }
    calBody = '<div class="week">' + cells + '</div>';
    var we = addDays(A.wstart, 6), a1 = pd(A.wstart), a2 = pd(we);
    label = a1.getDate() + (a1.getMonth() !== a2.getMonth() ? ' ' + MON[a1.getMonth()] : '') + ' – ' + a2.getDate() + ' <span>' + MON[a2.getMonth()] + '</span>';
    prevOk = A.wstart > weekStart(cur); nextOk = A.wstart < addDays(weekStart(cur), 7 * 16);
  }
  var calHtml = '<section class="panel cal"><div class="cal-h"><b>' + label + '</b><div class="seg"><button class="' + (UI.month ? '' : 'on') + '" data-a="aview" data-v="w">Semana</button><button class="' + (UI.month ? 'on' : '') + '" data-a="aview" data-v="m">Mês</button></div>' + navBtns('anav', 'a', prevOk, nextOk) + '</div>' + calBody + '</section>';

  var freeHtml = closed ? '<div class="empty">Dia fechado. Reabra na aba Horários.</div>'
    : !worksToday ? '<div class="empty">Você não atende neste dia.</div>'
    : freeT.length ? grouped(freeT, function (t) { return '<button class="slot" data-a="add" data-t="' + t + '">' + t + '</button>'; }) + '<p class="hint">Toque num horário para agendar uma cliente ou bloquear.</p>'
    : '<div class="empty">Sem horários disponíveis neste dia.</div>';
  var list = att.length ? att.map(function (b) {
    if (b.status === 'bloqueado') return '<div class="att"><span class="tm">' + esc(b.time) + '</span><div class="blk"><span>Horário bloqueado</span><button class="mb t" data-a="unblock" data-id="' + esc(b.id) + '">Liberar</button></div></div>';
    return '<div class="att"><span class="tm">' + esc(b.time) + '</span>' + bookCard(b) + '</div>';
  }).join('') : '<div class="empty">Nenhum atendimento neste dia.</div>';

  el.innerHTML = pendHtml + calHtml +
    '<section class="dayp" id="dayp"><h2 class="day-t">' + esc(cap(dlong(date))) + '</h2>' +
    '<div class="kpis"><div' + (novos ? ' class="hot"' : '') + '><b>' + novos + '</b><span>a confirmar</span></div><div><b>' + conf.length + '</b><span>confirmados</span></div><div><b>' + brl0(total) + '</b><span>previsto</span></div></div>' +
    '<h3 class="sh">Horários disponíveis <span>' + freeT.length + '</span></h3>' + freeHtml +
    '<h3 class="sh">Atendimentos <span>' + att.length + '</span></h3><div class="atts">' + list + '</div></section>';
}
function tabServ(p) {
  var list = p.services.map(function (s) { return '<button class="row" data-a="sedit" data-id="' + esc(s.id) + '"><span class="row-b"><b>' + esc(s.name) + '</b><small>' + dur(s.dur) + '</small></span><span class="price">' + brl(s.price) + '</span><span class="go">' + IC.next + '</span></button>'; }).join('') || '<div class="empty">Nenhum serviço ainda.</div>';
  return '<section class="panel"><div class="panel-h"><div><h3>Serviços e valores</h3><small class="muted">O que a cliente vê na sua agenda. Toque para editar.</small></div></div><div class="rows">' + list + '</div></section><button class="btn soft" data-a="snew">' + IC.plus + 'Novo serviço</button>';
}
function tabHor(p) {
  var steps = [30, 45, 60, 90, 120].map(function (m) { return '<option value="' + m + '"' + (+p.step === m ? ' selected' : '') + '>' + dur(m) + '</option>'; }).join('');
  var ds = upcoming(p, 12, false); if (!A.date || A.date < today()) A.date = ds[0] || null;
  if (A.date && !A.month) A.month = mkey(A.date);
  var closedSec = ds.length ? calMonth(p, A.date, A.month, 'folga', 'adate2') + '<button class="sw' + ((p.closed || []).indexOf(A.date) >= 0 ? ' on' : '') + '" data-a="close" aria-pressed="' + ((p.closed || []).indexOf(A.date) >= 0) + '"><span>Fechar <b>' + esc(dlong(A.date)) + '</b></span><i></i></button>' : '<div class="empty">Marque um dia de atendimento acima.</div>';
  return '<section class="panel"><div class="panel-h"><div><h3>Semana de trabalho</h3><small class="muted">Dias e horário em que você atende.</small></div></div>' +
    '<div class="wk">' + WK1.map(function (l, d) { var on = (p.days || []).indexOf(d) >= 0; return '<button class="' + (on ? 'on' : '') + '" data-a="wday" data-d="' + d + '" aria-pressed="' + on + '" aria-label="' + WEEK[d] + '"><small>' + WK3[d] + '</small></button>'; }).join('') + '</div>' +
    '<div class="r3"><label class="field"><span class="lbl">Começa</span><select class="input" id="h-s">' + hourOpts(p.start) + '</select></label><label class="field"><span class="lbl">Termina</span><select class="input" id="h-e">' + hourOpts(p.end) + '</select></label><label class="field"><span class="lbl">Intervalo</span><select class="input" id="h-st">' + steps + '</select></label></div></section>' +
    '<section class="panel"><div class="panel-h"><div><h3>Folgas e feriados</h3><small class="muted">Feche um dia específico sem mudar a semana.</small></div></div>' + closedSec + '</section>';
}
function hourOpts(v) { var o = ''; for (var m = 5 * 60; m <= 23 * 60; m += 30) { var t = hhmm(m); o += '<option value="' + t + '"' + (t === v ? ' selected' : '') + '>' + t + '</option>'; } if (tmin(v) % 30) o = '<option value="' + esc(v) + '" selected>' + esc(v) + '</option>' + o; return o; }
function tabSet(p) {
  return '<section class="panel form"><div class="panel-h"><div><h3>Seu perfil</h3><small class="muted">Aparece para as clientes.</small></div></div>' +
    '<label class="field"><span class="lbl">WhatsApp que recebe os avisos</span><input class="input" id="s-w" type="tel" inputmode="numeric" value="' + esc(fwhats(p.whats)) + '"></label>' +
    '<label class="field"><span class="lbl">Especialidade</span><input class="input" id="s-r" value="' + esc(p.role) + '"></label><button class="btn gold" data-a="psave">Salvar perfil</button></section>' +
    '<section class="panel"><div class="panel-h"><div><h3>Formas de pagamento</h3><small class="muted">Valem para as duas agendas.</small></div></div><div class="chips2">' + CFG.payments.map(function (x) { return '<span class="chip">' + esc(x) + '<button data-a="pdel" data-v="' + esc(x) + '" aria-label="Remover ' + esc(x) + '">×</button></span>'; }).join('') + '</div>' +
    '<div class="addrow"><input class="input" id="p-n" placeholder="Ex.: Pix parcelado"><button class="btn soft sm" data-a="padd">Adicionar</button></div></section>' +
    '<section class="panel rows"><button class="row" data-a="chpw"><span class="row-i">' + IC.lock + '</span><span class="row-b"><b>Trocar senha</b></span><span class="go">' + IC.next + '</span></button><button class="row" data-a="home"><span class="row-i">' + IC.site + '</span><span class="row-b"><b>Ver a agenda das clientes</b></span><span class="go">' + IC.next + '</span></button><button class="row" data-a="logout"><span class="row-i">' + IC.out + '</span><span class="row-b"><b>Sair da conta</b></span></button></section>';
}

/* ---------- gaveta inferior (agendar / editar serviço) ---------- */
function renderSheet() {
  var el = $('sheet'); if (!el) return; var p = myPro(), h = '';
  if (A.add && p) {
    var a = A.add;
    h = '<h3>Agendar às ' + esc(a.time) + '</h3><p class="muted">' + esc(cap(dlong(A.date))) + '</p>' +
      '<label class="field"><span class="lbl">Serviço</span><select class="input" id="ad-s">' + p.services.map(function (s) { return '<option value="' + esc(s.id) + '"' + (a.svc === s.id ? ' selected' : '') + '>' + esc(s.name) + ' · ' + brl(s.price) + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span class="lbl">Nome da cliente</span><input class="input" id="ad-n" value="' + esc(a.name) + '" placeholder="Nome"></label>' +
      '<label class="field"><span class="lbl">Telefone (opcional)</span><input class="input" id="ad-p" type="tel" inputmode="numeric" value="' + esc(a.phone) + '" placeholder="(11) 90000-0000"></label><span class="err">' + esc(a.err || '') + '</span>' +
      '<button class="btn gold" data-a="add-ok">Salvar agendamento</button><div class="duo"><button class="btn soft" data-a="block" data-t="' + esc(a.time) + '">Bloquear horário</button><button class="btn soft" data-a="sheet-x">Cancelar</button></div>';
  } else if (A.formSvc) {
    var f = A.formSvc, opts = [15, 30, 45, 60, 75, 90, 120, 150, 180, 240].map(function (m) { return '<option value="' + m + '"' + (+f.dur === m ? ' selected' : '') + '>' + dur(m) + '</option>'; }).join('');
    h = '<h3>' + (f.id ? 'Editar serviço' : 'Novo serviço') + '</h3>' +
      '<label class="field"><span class="lbl">Nome do serviço</span><input class="input" id="sf-n" value="' + esc(f.name) + '" placeholder="Ex.: Escova"></label>' +
      '<div class="r2"><label class="field"><span class="lbl">Valor (R$)</span><input class="input" id="sf-p" inputmode="decimal" value="' + esc(String(f.price).replace('.', ',')) + '" placeholder="0,00"></label><label class="field"><span class="lbl">Duração</span><select class="input" id="sf-d">' + opts + '</select></label></div><span class="err">' + esc(f.err || '') + '</span>' +
      '<button class="btn gold" data-a="ssave">Salvar</button><div class="duo">' + (f.id ? '<button class="btn soft danger" data-a="sdel">' + (A.confirm === 'sdel' ? 'Toque de novo para apagar' : 'Remover') + '</button>' : '') + '<button class="btn soft" data-a="sheet-x">Cancelar</button></div>';
  }
  if (!h) { if (el.firstChild) { el.classList.remove('open'); setTimeout(function () { if (!A.add && !A.formSvc) el.innerHTML = ''; }, 220); } return; }
  var wasOpen = el.classList.contains('open');
  el.innerHTML = '<div class="sheet-bg" data-a="sheet-x"></div><div class="sheet" role="dialog" aria-modal="true"><span class="grab"></span>' + h + '</div>';
  if (!wasOpen) requestAnimationFrame(function () { el.classList.add('open'); });
}
function closeSheet() { A.add = null; A.formSvc = null; A.confirm = null; renderSheet(); }

/* ---------- render ---------- */
var lastKey = '';
function render() {
  var html, key;
  if (PW.on) { key = 'pw'; html = vSetPw(); }
  else if (isAdm()) { key = 'adm' + (A.me ? A.tab : 'login'); html = !A.me ? vLogin() : vAdmin(); }
  else { key = S.view; html = !ready ? '<header class="hero"><div class="wrap">' + lockup() + '</div></header><main class="wrap"><div class="skel"></div><div class="skel"></div></main>' : S.view === 'services' ? vServices() : S.view === 'time' ? vTime() : S.view === 'form' ? vForm() : S.view === 'done' ? vDone() : vHome(); }
  var y = window.scrollY, same = key === lastKey; app.innerHTML = html;
  document.body.classList.toggle('is-adm', isAdm() && !!A.me);
  if (same) { app.querySelectorAll('.view').forEach(function (n) { n.style.animation = 'none'; }); window.scrollTo(0, y); }
  else { window.scrollTo(0, 0); lastKey = key; }
  if (isAdm() && A.me) { if (A.tab === 'agenda') renderLive(); renderSheet(); }
}
function go(v) { S.view = v; render(); }

/* ---------- painel: carregar e escutar ---------- */
function stopLive() { if (A.unsub) { A.unsub(); A.unsub = null; } clearInterval(A.poll); }
function updateDot() { var n = pending(), d = document.querySelector('.bnav [data-t="agenda"]'); if (!d) return; var dot = d.querySelector('.dot'); if (n) { if (!dot) { dot = document.createElement('i'); dot.className = 'dot'; d.appendChild(dot); } dot.textContent = n; } else if (dot) dot.remove(); }
function refreshBook() {
  var p = myPro(); if (!p) return Promise.resolve();
  return store.bookings(p.id).then(function (b) {
    var oldN = A.loaded ? pending() : Infinity; A.book = b; A.loaded = true;
    if (A.tab === 'agenda') renderLive();
    updateDot(); if (pending() > oldN) toast('Novo pedido na agenda');
    var pl = $('pill'); if (pl) { pl.className = 'pill on'; pl.innerHTML = '<i></i>Ao vivo'; }
  }, function () { var pl = $('pill'); if (pl) { pl.className = 'pill'; pl.innerHTML = '<i></i>Sem conexão'; } });
}
function enterAdmin() {
  stopLive(); var p = myPro(); if (!p) return;
  refreshBook().then(function () {
    A.unsub = store.subscribe(p.id, function () { refreshBook(); });
    A.poll = setInterval(function () { if (isAdm()) refreshBook(); }, 30000);
  });
}
function adminInit() { return store.me().then(function (m) { if (m && m.mustChange) { PW.on = true; PW.kind = 'first'; render(); return; } A.me = m; render(); if (m) enterAdmin(); }, function () { render(); }); }
function fail(e) { toast(e && e.code === 'taken' ? 'Esse horário já está ocupado.' : 'Não consegui salvar. Tente de novo.'); }
function reloadCfg() { return store.config().then(function (c) { CFG = c; }); }
function money(v) { var n = parseFloat(String(v).replace(/\./g, '').replace(',', '.')); if (String(v).indexOf(',') < 0 && String(v).indexOf('.') >= 0) n = parseFloat(v); return isNaN(n) ? 0 : Math.round(n * 100) / 100; }

/* ---------- ações ---------- */
function readForm() { var n = $('f-name'), p = $('f-phone'); if (n) S.name = n.value; if (p) S.phone = p.value; }
var ACT = {
  home: function () { stopLive(); A.add = A.formSvc = null; if (isAdm()) history.replaceState(null, '', location.pathname + location.search); S.view = 'home'; render(); loadTaken().then(function () { if (!isAdm() && S.view === 'home') render(); }); },
  pro: function (el) { tap(); var changed = S.pro !== el.dataset.id; S.pro = el.dataset.id; if (changed) { S.svc = S.date = S.time = S.month = null; } if (S.view === 'services') { lastKey = ''; } S.view = 'services'; render(); },
  svc: function (el) { tap(); S.pro = el.dataset.p; S.svc = el.dataset.s; S.time = null; S.date = null; S.month = null; go('time'); loadTaken().then(function () { if (S.view === 'time') render(); }); },
  services: function () { go('services'); },
  day: function (el) { tap(); S.date = el.dataset.d; S.month = mkey(S.date); S.time = null; render(); },
  mnav: function (el) { var n = +el.dataset.n; if (el.dataset.k === 'client') { S.month = monthShift(S.month || mkey(S.date || today()), n); render(); } else { A.month = monthShift(A.month || mkey(A.date || today()), n); render(); } },
  time: function (el) { tap(); S.time = el.dataset.t; render(); },
  form: function () { if (S.time) { S.err = {}; go('form'); } },
  time_back: function () { go('time'); },
  pay: function (el) { tap(); readForm(); S.pay = el.dataset.v; S.err.pay = ''; render(); },
  confirm: function () {
    if (S.busy) return; readForm(); var e = {};
    if (S.name.trim().length < 2) e.name = 'Digite seu nome.';
    var dl = dig(S.phone).length; if (dl < 10 || dl > 11) e.phone = 'Digite o WhatsApp com DDD.';
    if (!S.pay) e.pay = 'Escolha como vai pagar.';
    S.err = e; if (Object.keys(e).length) { render(); return; }
    var p = byId(CFG.pros, S.pro), s = byId(p.services, S.svc); S.busy = true; render();
    store.book({ proId: p.id, svcId: s.id, date: S.date, time: S.time, name: S.name.trim(), phone: dig(S.phone), pay: S.pay }).then(function () {
      S.busy = false; ls('ra-cliente', JSON.stringify({ name: S.name.trim(), phone: S.phone })); TAKEN[tkey(p.id, S.date, S.time)] = 1; S.copied = false; go('done');
    }, function (er) {
      S.busy = false; if (er.code === 'taken') { S.lost = 'Esse horário acabou de ser ocupado. Escolha outro.'; S.time = null; loadTaken().then(function () { go('time'); }); } else {
        var p2 = byId(CFG.pros, S.pro), w = p2 ? fwhats(p2.whats) : '';
        var msgs = { 'limit-phone': 'Você já tem 2 pedidos aguardando aprovação. Fale com ' + (p2 ? first(p2.name) : 'a profissional') + ' no WhatsApp ' + w + '.', 'limit-hour': 'Muitos pedidos agora. Tente em alguns minutos ou chame no WhatsApp ' + w + '.', 'phone': 'Confira o WhatsApp com DDD.', 'closed': 'Esse dia acabou de ser fechado. Escolha outro.' };
        if (er.code === 'phone') { S.err = { phone: msgs.phone }; render(); return; }
        if (er.code === 'closed') { S.time = null; loadAll().then(function () { go('time'); toast(msgs.closed); }); return; }
        toast(msgs[er.code] || 'Não consegui reservar. Tente de novo.'); render();
      }
    });
  },
  copy: function () { var p = byId(CFG.pros, S.pro), s = p && byId(p.services, S.svc); if (!s) return; var t = msg(p, s), ok = function () { S.copied = true; render(); toast('Mensagem copiada'); }; try { navigator.clipboard.writeText(t).then(ok, ok); } catch (e) { ok(); } },
  again: function () { S.pro = S.svc = S.date = S.time = S.month = null; S.pay = ''; go('home'); },
  who: function (el) { tap(); A.who = el.dataset.id; ls('ra-who', A.who); var pw = $('l-pw') ? $('l-pw').value : ''; render(); var f = $('l-pw'); if (f) { f.value = pw; f.focus(); } },
  login: function () {
    if (A.busy) return; var who = A.who || ls('ra-who'), pw = $('l-pw').value;
    if (!who || !LOGIN_EMAIL[who]) { $('l-err').textContent = 'Toque no seu nome.'; return; }
    if (!pw) { $('l-err').textContent = 'Digite a senha.'; return; }
    var m = LOGIN_EMAIL[who]; A.busy = true;
    store.login(m, pw).then(function (me) { A.busy = false; if (me && me.mustChange) { PW.on = true; PW.kind = 'first'; PW.err = ''; history.replaceState(null, '', location.pathname + '#adm'); render(); return; } A.me = me; if (location.hash !== '#adm') history.replaceState(null, '', location.pathname + '#adm'); A.book = []; A.loaded = false; A.tab = 'agenda'; render(); enterAdmin(); }, function (e) { A.busy = false; render(); $('l-err').textContent = e.message; });
  },
  setpw: function () {
    if (PW.busy) return; var a = $('p-1').value, b = $('p-2').value;
    if (a.length < 8) { $('p-err').textContent = 'Use pelo menos 8 caracteres.'; return; }
    if (a !== b) { $('p-err').textContent = 'As duas senhas não são iguais.'; return; }
    PW.busy = true; render();
    store.setPassword(a).then(function (me) { var wasChange = PW.kind === 'change'; PW.on = false; PW.busy = false; PW.err = ''; A.me = me; if (!wasChange) A.tab = 'agenda'; history.replaceState(null, '', location.pathname + '#adm'); render(); toast(wasChange ? 'Senha alterada' : 'Senha criada'); if (!wasChange) enterAdmin(); },
      function (e) { PW.busy = false; PW.err = e.message; render(); });
  },
  pwx: function () { PW.on = false; PW.err = ''; render(); },
  chpw: function () { PW.on = true; PW.kind = 'change'; PW.err = ''; render(); },
  forgot: function () {
    var m = $('l-mail').value.trim(), er = $('l-err'), ok = $('l-ok');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) { er.textContent = 'Digite seu e-mail acima e toque de novo.'; ok.textContent = ''; return; }
    if (store.demo) { er.textContent = ''; ok.textContent = 'Na demonstração a senha é demo.'; return; }
    er.textContent = ''; ok.textContent = 'Enviando…';
    store.resetPassword(m).then(function () { ls('ra-mail', m); ok.textContent = 'Pronto! Enviamos um link para ' + m + '. Abra o e-mail neste aparelho.'; }, function (e) { ok.textContent = ''; er.textContent = e.message; });
  },
  logout: function () { stopLive(); store.logout().then(function () { A.me = null; A.book = []; A.loaded = false; A.add = A.formSvc = null; render(); }); },
  tab: function (el) { if (A.tab === el.dataset.t) return; tap(); A.tab = el.dataset.t; A.add = null; A.formSvc = null; A.confirm = null; render(); },
  adate: function (el) { tap(); A.date = el.dataset.d; A.month = mkey(A.date); A.wstart = weekStart(A.date); renderLive(); var dp = $('dayp'); if (dp) dp.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  adate2: function (el) { A.date = el.dataset.d; A.month = mkey(A.date); render(); },
  aview: function (el) { UI.month = el.dataset.v === 'm'; ls('ra-ui3', JSON.stringify(UI)); A.month = mkey(A.date); A.wstart = weekStart(A.date); renderLive(); },
  anav: function (el) { var n = +el.dataset.n; if (UI.month) A.month = monthShift(A.month, n); else A.wstart = addDays(A.wstart, 7 * n); renderLive(); },
  fold: function (el) { var k = el.dataset.k; UI[k] = !UI[k]; ls('ra-ui3', JSON.stringify(UI)); renderLive(); },
  st: function (el) { el.disabled = true; tap(); var v = el.dataset.v; store.setStatus(el.dataset.id, v).then(function () { toast(v === 'confirmado' ? 'Agendamento aprovado' : v === 'concluido' ? 'Atendimento concluído' : 'Agendamento cancelado'); return refreshBook(); }, fail); },
  add: function (el) { tap(); var p = myPro(); A.add = { time: el.dataset.t, svc: p.services[0] && p.services[0].id, name: '', phone: '', err: '' }; renderSheet(); setTimeout(function () { var f = $('ad-n'); if (f) f.focus(); }, 250); },
  'sheet-x': function () { closeSheet(); },
  'add-ok': function () {
    var p = myPro(), a = A.add, s = byId(p.services, a.svc); if (!s) { a.err = 'Cadastre um serviço antes.'; renderSheet(); return; }
    if (a.name.trim().length < 2) { a.err = 'Digite o nome da cliente.'; renderSheet(); return; }
    store.addBooking({ proId: p.id, svcId: s.id, svcName: s.name, price: s.price, date: A.date, time: a.time, name: a.name.trim(), phone: dig(a.phone), pay: '', status: 'confirmado', manual: true }).then(function () { closeSheet(); toast('Agendamento salvo'); return refreshBook(); }, fail);
  },
  block: function (el) { var p = myPro(); store.addBooking({ proId: p.id, svcId: null, svcName: 'Bloqueado', price: 0, date: A.date, time: el.dataset.t, name: 'Bloqueado', phone: '', pay: '', status: 'bloqueado', manual: true }).then(function () { closeSheet(); toast('Horário bloqueado'); return refreshBook(); }, fail); },
  unblock: function (el) { store.removeBooking(el.dataset.id).then(function () { toast('Horário liberado'); return refreshBook(); }, fail); },
  snew: function () { A.formSvc = { id: null, name: '', price: '', dur: 60, err: '' }; renderSheet(); setTimeout(function () { var f = $('sf-n'); if (f) f.focus(); }, 250); },
  sedit: function (el) { var s = byId(myPro().services, el.dataset.id); A.formSvc = { id: s.id, name: s.name, price: s.price, dur: s.dur, err: '' }; A.confirm = null; renderSheet(); },
  ssave: function () {
    var f = A.formSvc, n = $('sf-n').value.trim(), pr = money($('sf-p').value), d = +$('sf-d').value;
    if (!n) { f.err = 'Dê um nome ao serviço.'; renderSheet(); return; }
    store.saveService({ id: f.id, proId: myPro().id, name: n, price: pr, dur: d, sort: f.id ? undefined : myPro().services.length + 1 }).then(reloadCfg).then(function () { A.formSvc = null; toast('Serviço salvo'); render(); }, fail);
  },
  sdel: function () { if (A.confirm !== 'sdel') { A.confirm = 'sdel'; renderSheet(); return; } store.deleteService(A.formSvc.id).then(reloadCfg).then(function () { A.formSvc = null; A.confirm = null; toast('Serviço removido'); render(); }, fail); },
  wday: function (el) { tap(); var p = myPro(), d = +el.dataset.d, a = (p.days || []).slice(), i = a.indexOf(d); if (i >= 0) a.splice(i, 1); else a.push(d); a.sort(); store.savePro(p.id, { days: a }).then(reloadCfg).then(render, fail); },
  close: function () { var p = myPro(), on = (p.closed || []).indexOf(A.date) < 0; store.setClosed(p.id, A.date, on).then(reloadCfg).then(function () { render(); toast(on ? 'Dia fechado' : 'Dia reaberto'); }, fail); },
  psave: function () { store.savePro(myPro().id, { whats: wanum($('s-w').value), role: $('s-r').value.trim() }).then(reloadCfg).then(function () { toast('Perfil salvo'); render(); }, fail); },
  padd: function () { var v = $('p-n').value.trim(); if (!v) return; store.addPayment(v).then(reloadCfg).then(render, fail); },
  pdel: function (el) { store.delPayment(el.dataset.v).then(reloadCfg).then(render, fail); }
};
app.addEventListener('click', function (e) {
  var el = e.target.closest('[data-a]'); if (!el || el.disabled) return; var k = el.dataset.a;
  if (k === 'time' && !el.dataset.t) k = 'time_back';
  var f = ACT[k]; if (!f) return; if (el.tagName === 'BUTTON' || el.classList.contains('sheet-bg')) e.preventDefault(); f(el);
});
app.addEventListener('submit', function (e) { e.preventDefault(); if (e.target.id === 'lg') ACT.login(); else if (e.target.id === 'pw') ACT.setpw(); else ACT.confirm(); });
app.addEventListener('input', function (e) {
  var el = e.target;
  if (el.id === 'f-phone') { el.value = fphone(el.value); S.phone = el.value; } else if (el.id === 'f-name') S.name = el.value;
  else if (el.id === 'ad-n' && A.add) A.add.name = el.value; else if (el.id === 'ad-p' && A.add) { el.value = fphone(el.value); A.add.phone = el.value; }
  else if (el.id === 'ad-s' && A.add) A.add.svc = el.value;
  else if (el.id === 's-w') el.value = fphone(el.value);
});
app.addEventListener('change', function (e) {
  var id = e.target.id, p = myPro(); if (!isAdm() || !p) return;
  if (id === 'ad-s' && A.add) A.add.svc = e.target.value;
  if (id === 'h-s' || id === 'h-e' || id === 'h-st') { var s = $('h-s').value, en = $('h-e').value; if (!s || !en || tmin(en) <= tmin(s)) { toast('O fim precisa ser depois do começo.'); render(); return; } store.savePro(p.id, { start: s, end: en, step: +$('h-st').value }).then(reloadCfg).then(function () { toast('Horários salvos'); render(); }, fail); }
});
app.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'p-n') { e.preventDefault(); ACT.padd(); } });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && (A.add || A.formSvc)) closeSheet(); });
window.addEventListener('hashchange', function () { stopLive(); A.add = A.formSvc = null; render(); if (isAdm()) adminInit(); });
document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (!isAdm() && (S.view === 'time' || S.view === 'home')) loadTaken().then(render); else if (isAdm() && A.me) refreshBook(); });
setInterval(function () { if (!isAdm() && !document.hidden && (S.view === 'time' || S.view === 'home')) { var ae = document.activeElement; if (!ae || ae.tagName !== 'INPUT') loadTaken().then(render); } }, 20000);

render();
loadAll().then(function () { render(); if (isAdm()) adminInit(); });
})();
