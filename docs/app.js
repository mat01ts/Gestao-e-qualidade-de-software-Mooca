(function () {
'use strict';
var store = window.RA_STORE;
var HOME_ORDER = ['robervania', 'rosilene'];
var WEEK = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
var WK3 = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], WK1 = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
var MON = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
var MONL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
var ST = { novo: 'Aguardando aprovação', confirmado: 'Confirmado', concluido: 'Concluído' };
var WA = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>';
var OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/* ---------- utilidades ---------- */
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function brl(n) { return Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
function pad(n) { return String(n).padStart(2, '0'); }
function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function pd(s) { var p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
function tmin(t) { var p = String(t || '0:0').split(':').map(Number); return (p[0] || 0) * 60 + (p[1] || 0); }
function hhmm(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
function dlong(s) { var d = pd(s); return WEEK[d.getDay()] + ', ' + d.getDate() + ' de ' + MONL[d.getMonth()]; }
function dshort(s) { var d = pd(s); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1); }
function dur(m) { m = Number(m) || 0; if (m < 60) return m + ' min'; var h = Math.floor(m / 60), r = m % 60; return h + 'h' + (r ? pad(r) : ''); }
function dig(s) { return String(s || '').replace(/\D/g, ''); }
function fphone(s) { var d = dig(s).slice(0, 11); if (d.length <= 2) return d.length ? '(' + d : ''; if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2); if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6); return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7); }
function fwhats(s) { var d = dig(s); if (d.indexOf('55') === 0 && d.length > 11) d = d.slice(2); return fphone(d); }
function wanum(s) { var d = dig(s); return d.length <= 11 ? '55' + d : d; }
function first(n) { return String(n || '').trim().split(/\s+/)[0] || ''; }
function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
function today() { return ymd(new Date()); }
var toastT; function toast(t) { var o = document.querySelector('.toast'); if (o) o.remove(); var d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); clearTimeout(toastT); toastT = setTimeout(function () { d.remove(); }, 2800); }
function tap() { try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} }
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

/* ---------- dados ---------- */
var CFG = { pros: [], payments: [] }, TAKEN = {}, ready = false, loadErr = '';
function tkey(p, d, t) { return p + '|' + d + '|' + t; }
function allSlots(p) { var o = [], s = tmin(p.start), e = tmin(p.end), st = Math.max(15, +p.step || 60); for (var t = s; t + st <= e; t += st) o.push(hhmm(t)); return o; }
function freeSlots(p, date) {
  if ((p.closed || []).indexOf(date) >= 0) return [];
  var now = new Date(), td = ymd(now), nm = now.getHours() * 60 + now.getMinutes();
  return allSlots(p).filter(function (t) { return !TAKEN[tkey(p.id, date, t)] && !(date === td && tmin(t) <= nm + 30); });
}
function upcoming(p, n, only) { var o = [], d = new Date(); d.setHours(0, 0, 0, 0); for (var i = 0; i < 120 && o.length < n; i++) { var x = new Date(d); x.setDate(d.getDate() + i); var s = ymd(x); if ((p.days || []).indexOf(x.getDay()) >= 0 && (!only || freeSlots(p, s).length)) o.push(s); } return o; }
function minPrice(p) { var v = p.services.map(function (s) { return s.price; }); return v.length ? Math.min.apply(null, v) : 0; }
function nextFree(p) { var d = upcoming(p, 1, true)[0]; return d ? { date: d, time: freeSlots(p, d)[0] } : null; }
function loadTaken() { return store.taken().then(function (l) { var m = {}; l.forEach(function (x) { m[tkey(x.proId, x.date, x.time)] = 1; }); TAKEN = m; }); }
function loadAll() { return Promise.all([store.config().then(function (c) { CFG = c; }), loadTaken()]).then(function () { ready = true; loadErr = ''; }, function (e) { loadErr = 'Não consegui carregar a agenda. Verifique a internet e tente de novo.'; ready = true; }); }

/* ---------- calendário do mês ---------- */
function mkey(d) { return d.slice(0, 7); }
function monthShift(k, n) { var p = k.split('-').map(Number), d = new Date(p[0], p[1] - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
function calHtml(p, sel, month, kind, act) {
  var td = today(), lim = new Date(); lim.setDate(lim.getDate() + 120); var limS = ymd(lim);
  var y = +month.slice(0, 4), m = +month.slice(5) - 1, first = new Date(y, m, 1).getDay(), total = new Date(y, m + 1, 0).getDate();
  var cur = td.slice(0, 7), canPrev = month > cur, canNext = month < monthShift(cur, 4);
  var cells = '';
  for (var i = 0; i < first; i++) cells += '<span></span>';
  for (var d = 1; d <= total; d++) {
    var ds = y + '-' + pad(m + 1) + '-' + pad(d), dow = new Date(y, m, d).getDay();
    var open = (p.days || []).indexOf(dow) >= 0 && ds >= td && ds <= limS, closed = (p.closed || []).indexOf(ds) >= 0, cls = 'cd', ok, extra = '';
    if (kind === 'client') ok = open && !closed && freeSlots(p, ds).length > 0; else ok = open;
    if (ds === sel) cls += ' on'; if (ds === td) cls += ' today'; if (!ok) cls += ' dis'; if (kind !== 'client' && open && closed) cls += ' shut';
    if (kind === 'agenda' && ok) { var n = A.book.filter(function (b) { return b.date === ds && b.status === 'novo'; }).length, c = A.book.filter(function (b) { return b.date === ds && (b.status === 'confirmado' || b.status === 'concluido'); }).length; extra = n ? '<i class="bd">' + n + '</i>' : c ? '<i class="dt"></i>' : ''; }
    else if (kind === 'client' && ok) extra = '<i class="dt"></i>';
    cells += '<button class="' + cls + '"' + (ok ? ' data-a="' + act + '" data-d="' + ds + '"' : ' disabled') + ' aria-label="' + dlong(ds) + '">' + d + extra + '</button>';
  }
  return '<div class="cal"><div class="cal-h"><button data-a="mnav" data-k="' + kind + '" data-n="-1"' + (canPrev ? '' : ' disabled') + ' aria-label="Mês anterior">‹</button><b>' + MONL[m] + ' ' + y + '</b><button data-a="mnav" data-k="' + kind + '" data-n="1"' + (canNext ? '' : ' disabled') + ' aria-label="Próximo mês">›</button></div><div class="cal-w">' + WK1.map(function (l, i) { return '<span title="' + WK3[i] + '">' + l + '</span>'; }).join('') + '</div><div class="cal-g">' + cells + '</div></div>';
}

/* ---------- estado ---------- */
var S = { view: 'home', pro: null, svc: null, date: null, month: null, time: null, name: '', phone: '', pay: '', err: {}, copied: false, lost: '' };
try { var sc = JSON.parse(ls('ra-cliente') || '{}'); S.name = sc.name || ''; S.phone = sc.phone || ''; } catch (e) {}
var UI = { cal: true, pend: true };
try { Object.assign(UI, JSON.parse(ls('ra-ui2') || '{}')); } catch (e) {}
var A = { me: null, tab: 'agenda', date: null, month: null, book: [], add: null, unsub: null, confirm: null, formSvc: null, busy: false };
function isAdm() { return location.hash === '#adm'; }
var app = $('app');

/* ---------- cliente ---------- */
function bar(title, step, back) {
  return '<div class="bar"><div class="wrap"><button class="back" data-a="' + back + '">‹ Voltar</button><h2>' + esc(title) + '</h2>' + (step ? '<div class="steps">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= step ? 'on' : '') + '"></i>'; }).join('') + '</div>' : '') + '</div></div>';
}
function demoBanner() { return store.demo ? '<div class="demo">Modo demonstração · os dados ficam só neste aparelho</div>' : ''; }
function vHome() {
  var cards = HOME_ORDER.map(function (id) {
    var p = byId(CFG.pros, id); if (!p) return '';
    var n = p.services.length, nf = nextFree(p);
    return '<button class="card" data-a="pro" data-id="' + esc(p.id) + '"><span class="ini">' + esc(p.initials) + '</span><span><span class="meta">Agenda</span><strong>' + esc(p.name) + '</strong><span class="meta">' + (n ? n + (n > 1 ? ' serviços' : ' serviço') + ' · a partir de ' + brl(minPrice(p)) : 'Serviços em breve') + '</span>' +
      (nf ? '<span class="next"><i></i>Próximo livre: ' + WK3[pd(nf.date).getDay()] + ' ' + dshort(nf.date) + ' · ' + nf.time + '</span>' : '') + '</span><span class="chev">›</span></button>';
  }).join('');
  return demoBanner() + '<header class="hero wrap"><small>Studio</small><h1>R.A</h1><div class="orn" aria-hidden="true"><span></span><b></b><span></span></div><div class="tag">Salão de Beleza</div><p>Escolha sua profissional e reserve em menos de um minuto. Sem cadastro.</p></header>' +
    '<main class="wrap view"><p class="label">Agendar com</p>' + (loadErr ? '<div class="note">' + esc(loadErr) + '</div>' : '<div class="list">' + cards + '</div>') + '</main>' +
    '<footer class="foot wrap">Studio R.A · Robervania Porto & Rosilene Leal<br><a href="#adm">Área das profissionais</a></footer>';
}
function vServices() {
  var secs = CFG.pros.slice().sort(function (a, b) { return (a.id === 'rosilene' ? 0 : 1) - (b.id === 'rosilene' ? 0 : 1); }).map(function (p) {
    var list = p.services.length ? p.services.map(function (s) { return '<button class="svc" data-a="svc" data-p="' + esc(p.id) + '" data-s="' + esc(s.id) + '"><span><b>' + esc(s.name) + '</b><small>' + dur(s.dur) + '</small></span><span class="price">' + brl(s.price) + '</span></button>'; }).join('') : '<div class="empty">' + esc(first(p.name)) + ' ainda está montando a lista de serviços.</div>';
    return '<section class="sec" id="sec-' + esc(p.id) + '"><h3>' + esc(p.name) + '</h3><div class="sub">' + esc(p.role) + '</div>' + list + '</section>';
  }).join('');
  return bar('Escolha o serviço', 1, 'home') + '<main class="wrap view">' + secs + '<div style="height:48px"></div></main>';
}
function sumHtml(p, s, when) {
  return '<div class="sum"><div><span>Profissional</span><b>' + esc(p.name) + '</b></div><div><span>Serviço</span><b>' + esc(s.name) + '</b></div>' + (when && S.date ? '<div><span>Quando</span><b>' + esc(dlong(S.date)) + ', ' + S.time + '</b></div>' : '') + '<div><span>Valor</span><b class="price">' + brl(s.price) + '</b></div></div>';
}
function vTime() {
  var p = byId(CFG.pros, S.pro), s = p && byId(p.services, S.svc); if (!p || !s) { S.view = 'services'; return vServices(); }
  var days = upcoming(p, 200, true);
  if (!S.date || days.indexOf(S.date) < 0) { S.date = days[0] || null; S.time = null; }
  if (S.date && (!S.month || S.pickedMonthFor !== S.date)) { if (!S.month) S.month = mkey(S.date); }
  if (S.time && S.date && freeSlots(p, S.date).indexOf(S.time) < 0) { S.time = null; S.lost = 'Esse horário acabou de ser ocupado. Escolha outro.'; }
  var body;
  if (!days.length) body = '<div class="empty" style="margin-top:20px">Sem horários livres agora. Fale direto no WhatsApp: <b>' + esc(fwhats(p.whats)) + '</b></div>';
  else {
    var free = freeSlots(p, S.date), inMonth = days.some(function (d) { return mkey(d) === S.month; });
    body = (S.lost ? '<div class="note">' + esc(S.lost) + '</div>' : '') + '<p class="t">Dia</p>' + calHtml(p, S.date, S.month, 'client', 'day') + (inMonth ? '' : '<p class="hint">Sem horários neste mês. Veja o próximo.</p>') +
      '<p class="t">Horários · ' + esc(dlong(S.date)) + '</p><div class="slots">' + allSlots(p).filter(function (t) { var n = new Date(); return !(S.date === today() && tmin(t) <= n.getHours() * 60 + n.getMinutes() + 30); }).map(function (t) { return free.indexOf(t) >= 0 ? '<button class="slot' + (t === S.time ? ' on' : '') + '" data-a="time" data-t="' + t + '">' + t + '</button>' : '<span class="slot busy">' + t + '</span>'; }).join('') + '</div><p class="hint">' + free.length + (free.length === 1 ? ' horário livre' : ' horários livres') + ' · duração ' + dur(s.dur) + '. Atualiza sozinho.</p>';
    S.lost = '';
  }
  return bar('Dia e horário', 2, 'services') + '<main class="wrap view">' + sumHtml(p, s, false) + body + '<div class="spacer"></div></main><div class="cta"><div><button class="btn gold" data-a="form"' + (S.time ? '' : ' disabled') + '>' + (S.time ? 'Continuar · ' + dshort(S.date) + ' às ' + S.time : 'Escolha um horário') + '</button></div></div>';
}
function vForm() {
  var p = byId(CFG.pros, S.pro), s = p && byId(p.services, S.svc); if (!p || !s) { S.view = 'services'; return vServices(); }
  var e = S.err;
  return bar('Seus dados', 3, 'time') + '<main class="wrap view">' + sumHtml(p, s, true) +
    '<form id="bk" novalidate><div class="field"><label for="f-name">Seu nome</label><input class="input" id="f-name" autocomplete="name" placeholder="Como podemos te chamar?" value="' + esc(S.name) + '"><span class="err">' + (e.name || '') + '</span></div>' +
    '<div class="field"><label for="f-phone">Telefone (WhatsApp)</label><input class="input" id="f-phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="(11) 90000-0000" value="' + esc(S.phone) + '"><span class="err">' + (e.phone || '') + '</span></div>' +
    '<div class="field"><span class="l" id="l-pay">Forma de pagamento</span><div class="pays" role="group" aria-labelledby="l-pay">' + CFG.payments.map(function (x) { return '<button type="button" class="pay' + (S.pay === x ? ' on' : '') + '" data-a="pay" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div><span class="err">' + (e.pay || '') + '</span></div></form>' +
    '<p class="hint">Sem cadastro. Seus dados vão só para a reserva e a mensagem de confirmação.</p><div class="spacer"></div></main><div class="cta"><div><button class="btn gold" data-a="confirm"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'Reservando…' : 'Confirmar agendamento') + '</button></div></div>';
}
function msg(p, s) { return 'Olá, ' + first(p.name) + '! Quero confirmar meu agendamento no Studio R.A.\n\n*Serviço:* ' + s.name + ' (' + brl(s.price) + ')\n*Data:* ' + dlong(S.date) + ' às ' + S.time + '\n*Nome:* ' + S.name.trim() + '\n*Telefone:* ' + fphone(S.phone) + '\n*Pagamento:* ' + S.pay; }
function ics(p, s) {
  var d = S.date.replace(/-/g, ''), t = S.time.replace(':', '') + '00', m = tmin(S.time) + (s.dur || 60), e = hhmm(m).replace(':', '') + '00';
  var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Studio R.A//PT', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@studio-ra', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + d + 'T' + t, 'DTEND:' + d + 'T' + e, 'SUMMARY:' + s.name + ' - Studio R.A (' + first(p.name) + ')', 'DESCRIPTION:Aguardando aprovação de ' + first(p.name) + '.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(txt);
}
function vDone() {
  var p = byId(CFG.pros, S.pro), s = p && byId(p.services, S.svc); if (!p || !s) { S.view = 'home'; return vHome(); }
  var url = 'https://wa.me/' + wanum(p.whats) + '?text=' + encodeURIComponent(msg(p, s));
  return '<main class="wrap done view"><div class="seal">' + OK + '</div><h2>Pedido enviado, ' + esc(first(S.name)) + '!</h2><p>Seu horário já aparece na agenda de ' + esc(first(p.name)) + ' e <b>aguarda a aprovação dela</b>. A confirmação chega pelo WhatsApp.</p>' + sumHtml(p, s, true) +
    '<div style="margin-top:10px"><a class="link" style="display:inline-block" href="' + esc(ics(p, s)) + '" download="agendamento-studio-ra.ics">Salvar no calendário</a><br><button class="link" data-a="copy">' + (S.copied ? 'Mensagem copiada' : 'Copiar mensagem') + '</button><br><button class="link" data-a="again">Fazer outro agendamento</button></div><div class="spacer" style="height:120px"></div></main>' +
    '<div class="cta"><div><a class="btn wa" href="' + esc(url) + '" target="_blank" rel="noopener">' + WA + 'Avisar ' + esc(first(p.name)) + ' no WhatsApp</a></div></div>';
}

/* ---------- admin ---------- */
function myPro() { return A.me && byId(CFG.pros, A.me.proId); }
function vLogin(err) {
  return demoBanner() + bar('Área das profissionais', 0, 'home') + '<main class="wrap login view"><h1>Entrar</h1><p>Acesso só para Rosilene e Robervania.</p>' +
    '<form id="lg" novalidate><div class="field"><label for="l-mail">E-mail</label><input class="input" id="l-mail" type="email" autocomplete="username" autocapitalize="none" value="' + esc(ls('ra-mail') || '') + '"></div>' +
    '<div class="field"><label for="l-pw">Senha</label><input class="input" id="l-pw" type="password" autocomplete="current-password"></div><span class="err" id="l-err">' + esc(err || '') + '</span>' +
    '<button class="btn gold" style="margin-top:18px" data-a="login">' + (A.busy ? 'Entrando…' : 'Entrar') + '</button></form>' + (store.demo ? '<p class="hint">Demonstração: rosilene@demo.com ou robervania@demo.com, senha demo.</p>' : '') + '</main>';
}
function pending() { var td = today(); return A.book.filter(function (b) { return b.status === 'novo' && b.date >= td; }).length; }
function vAdmin() {
  var p = myPro(); if (!p) return bar('Painel', 0, 'home') + '<main class="wrap login"><h1>Sem acesso</h1><p>Este e-mail não está ligado a nenhuma agenda. Peça para incluir na tabela <b>staff</b>.</p><button class="btn ghost" style="margin-top:18px" data-a="logout">Sair</button></main>';
  var tabs = [['agenda', 'Agenda'], ['servicos', 'Serviços'], ['horarios', 'Horários'], ['ajustes', 'Ajustes']];
  var n = pending();
  return demoBanner() + '<div class="bar"><div class="wrap"><button class="back" data-a="home">‹ Sair</button><h2>' + esc(first(p.name)) + '</h2><span class="pill on" id="pill"><i></i>Ao vivo</span></div><div class="wrap tabs" role="tablist">' + tabs.map(function (t) { return '<button role="tab" class="' + (A.tab === t[0] ? 'on' : '') + '" data-a="tab" data-t="' + t[0] + '">' + t[1] + (t[0] === 'agenda' && n ? '<span class="dot">' + n + '</span>' : '') + '</button>'; }).join('') + '</div></div>' +
    '<main class="wrap view" style="padding-bottom:60px" id="body">' + (A.tab === 'agenda' ? '<div id="live"></div>' : A.tab === 'servicos' ? tabServ(p) : A.tab === 'horarios' ? tabHor(p) : tabSet(p)) + '</main>';
}
function bookCard(b, showDate) {
  var wa = 'https://wa.me/' + wanum(b.phone) + '?text=' + encodeURIComponent('Olá, ' + first(b.name) + '! Aqui é do Studio R.A. Seu horário de ' + b.svcName + ' está confirmado para ' + dlong(b.date) + ' às ' + b.time + '.');
  var a = '';
  if (b.status === 'novo') a = '<button class="mb f" data-a="st" data-id="' + esc(b.id) + '" data-v="confirmado">Aprovar</button>' + (b.phone ? '<a class="mb" target="_blank" rel="noopener" href="' + esc(wa) + '">WhatsApp</a>' : '') + '<button class="mb d" data-a="st" data-id="' + esc(b.id) + '" data-v="cancelado">Recusar</button>';
  else if (b.status === 'confirmado') a = '<button class="mb g" data-a="st" data-id="' + esc(b.id) + '" data-v="concluido">Concluir</button>' + (b.phone ? '<a class="mb" target="_blank" rel="noopener" href="' + esc(wa) + '">WhatsApp</a>' : '') + '<button class="mb d" data-a="st" data-id="' + esc(b.id) + '" data-v="cancelado">Cancelar</button>';
  else if (b.status === 'concluido') a = '<button class="mb" data-a="st" data-id="' + esc(b.id) + '" data-v="confirmado">Reabrir</button>';
  return '<div class="bk ' + esc(b.status) + '"><div class="top"><strong>' + (showDate ? '<span style="color:var(--gold)">' + WK3[pd(b.date).getDay()] + ' ' + dshort(b.date) + ' · ' + esc(b.time) + '</span><br>' : '') + esc(b.name) + '</strong><span class="st">' + esc(ST[b.status] || b.status) + '</span></div><small>' + esc(b.svcName) + ' · ' + brl(b.price) + (b.pay ? ' · ' + esc(b.pay) : '') + (b.phone ? '<br>' + esc(fphone(b.phone)) : '') + '</small>' + (a ? '<div class="acts">' + a + '</div>' : '') + '</div>';
}
function addForm(p, t) {
  return '<div class="form"><label class="mini"><span>Serviço</span><select class="input sm" id="ad-s">' + p.services.map(function (s) { return '<option value="' + esc(s.id) + '"' + (A.add.svc === s.id ? ' selected' : '') + '>' + esc(s.name) + ' · ' + brl(s.price) + '</option>'; }).join('') + '</select></label>' +
    '<label class="mini"><span>Nome da cliente</span><input class="input sm" id="ad-n" value="' + esc(A.add.name) + '" placeholder="Nome"></label><label class="mini"><span>Telefone (opcional)</span><input class="input sm" id="ad-p" type="tel" inputmode="numeric" value="' + esc(A.add.phone) + '" placeholder="(11) 90000-0000"></label><span class="err">' + esc(A.add.err || '') + '</span>' +
    '<div class="acts"><button class="mb" data-a="add-x">Cancelar</button><button class="mb" data-a="block" data-t="' + t + '">Bloquear horário</button><button class="mb f" data-a="add-ok">Salvar</button></div></div>';
}
function fold(k, label, open, extra) { return '<button class="fold' + (open ? ' open' : '') + '" data-a="fold" data-k="' + k + '" aria-expanded="' + open + '"><span>' + label + '</span><em>' + (extra || '') + '</em><i></i></button>'; }
function renderLive() {
  var el = $('live'); if (!el) return; var ae = document.activeElement; if (ae && el.contains(ae) && /INPUT|SELECT/.test(ae.tagName)) return;
  var p = myPro(); var ds = upcoming(p, 12, false);
  if (!ds.length) { el.innerHTML = '<div class="empty" style="margin-top:16px">Nenhum dia de atendimento marcado. Abra a aba Horários.</div>'; return; }
  if (!A.date || ds.indexOf(A.date) < 0) A.date = ds[0];
  var date = A.date, closed = (p.closed || []).indexOf(date) >= 0;
  if (!A.month) A.month = mkey(date);
  var chips = calHtml(p, date, A.month, 'agenda', 'adate');
  var day = A.book.filter(function (b) { return b.date === date && b.status !== 'cancelado'; });
  var novos = day.filter(function (b) { return b.status === 'novo'; }).length, conf = day.filter(function (b) { return b.status === 'confirmado' || b.status === 'concluido'; });
  var total = conf.reduce(function (a, b) { return a + b.price; }, 0);
  var now = new Date(), nowM = now.getHours() * 60 + now.getMinutes();
  var freeT = closed ? [] : allSlots(p).filter(function (t) { return !day.some(function (b) { return b.time === t; }) && !(date === today() && tmin(t) <= nowM); });
  var att = day.slice().sort(function (a, b) { return a.time.localeCompare(b.time); });
  var pend = A.book.filter(function (b) { return b.status === 'novo'; });
  var pendHtml = pend.length ? '<section class="pend" style="margin-top:14px">' + fold('pend', 'Aguardando aprovação', UI.pend, pend.length) + (UI.pend ? pend.map(function (b) { return bookCard(b, true); }).join('') : '') + '</section>' : '';
  var free = closed ? '<div class="empty">Dia fechado. Reabra em Horários.</div>'
    : freeT.length ? '<div class="slots">' + freeT.map(function (t) { return '<button class="slot' + (A.add && A.add.time === t ? ' on' : '') + '" data-a="add" data-t="' + t + '">' + t + '</button>'; }).join('') + '</div>' + (A.add ? addForm(p, A.add.time) : '<p class="hint">Toque num horário para agendar ou bloquear.</p>')
    : '<p class="hint" style="margin:0">Sem horários disponíveis neste dia.</p>';
  var list = att.length ? att.map(function (b) {
    if (b.status === 'bloqueado') return '<div class="att"><div class="tm">' + esc(b.time) + '</div><div class="free"><span>Bloqueado</span><button class="mb" data-a="unblock" data-id="' + esc(b.id) + '">Liberar</button></div></div>';
    return '<div class="att"><div class="tm">' + esc(b.time) + '</div>' + bookCard(b) + '</div>';
  }).join('') : '<p class="hint" style="margin:0">Nenhum atendimento neste dia.</p>';
  el.innerHTML = pendHtml + '<div style="margin-top:10px">' + fold('cal', 'Calendário', UI.cal, '') + (UI.cal ? chips : '') + '</div>' +
    '<section class="dayp" id="dayp"><div class="dayh"><h3>' + esc(dlong(date)) + '</h3><p class="line"><b>' + novos + '</b> a confirmar<i></i><b>' + conf.length + '</b> confirmados<i></i><b>' + brl(total) + '</b></p></div>' +
    '<p class="t">Horários disponíveis · ' + freeT.length + '</p>' + free + '<p class="t">Atendimentos · ' + att.length + '</p>' + list + '</section>';
}
function tabServ(p) {
  var list = p.services.map(function (s) {
    var edit = A.formSvc && A.formSvc.id === s.id;
    return edit ? svcForm(A.formSvc) : '<div class="row" style="grid-template-columns:1fr auto auto;align-items:center"><div><b style="font-weight:500">' + esc(s.name) + '</b><div class="hint" style="margin:0">' + dur(s.dur) + '</div></div><span class="price">' + brl(s.price) + '</span><button class="mb" data-a="sedit" data-id="' + esc(s.id) + '">Editar</button></div>';
  }).join('') || '<div class="empty">Nenhum serviço ainda.</div>';
  return '<section class="box"><h3>Serviços e valores</h3><p class="help">O que a cliente escolhe na sua agenda.</p>' + list + (A.formSvc && !A.formSvc.id ? svcForm(A.formSvc) : '<button class="btn ghost" style="margin-top:14px" data-a="snew">+ Novo serviço</button>') + '</section>';
}
function svcForm(f) {
  var opts = [15, 30, 45, 60, 75, 90, 120, 150, 180, 240].map(function (m) { return '<option value="' + m + '"' + (+f.dur === m ? ' selected' : '') + '>' + dur(m) + '</option>'; }).join('');
  return '<div class="form" style="margin-top:10px"><label class="mini"><span>Nome do serviço</span><input class="input sm" id="sf-n" value="' + esc(f.name) + '" placeholder="Ex.: Escova"></label><div class="two n"><label class="mini"><span>Valor (R$)</span><input class="input sm" id="sf-p" inputmode="decimal" value="' + esc(String(f.price).replace('.', ',')) + '" placeholder="0,00"></label><label class="mini"><span>Duração</span><select class="input sm" id="sf-d">' + opts + '</select></label></div><span class="err">' + esc(f.err || '') + '</span>' +
    '<div class="acts"><button class="mb" data-a="sx">Cancelar</button>' + (f.id ? '<button class="mb d" data-a="sdel">' + (A.confirm === 'sdel' ? 'Apagar mesmo?' : 'Remover') + '</button>' : '') + '<button class="mb f" data-a="ssave">Salvar</button></div></div>';
}
function tabHor(p) {
  var steps = [30, 45, 60, 90, 120].map(function (m) { return '<option value="' + m + '"' + (+p.step === m ? ' selected' : '') + '>' + dur(m) + '</option>'; }).join('');
  var ds = upcoming(p, 12, false); if (!A.date || ds.indexOf(A.date) < 0) A.date = ds[0] || null;
  if (A.date && !A.month) A.month = mkey(A.date);
  var closedSec = ds.length ? calHtml(p, A.date, A.month || mkey(A.date), 'folga', 'adate2') + '<button class="sw' + ((p.closed || []).indexOf(A.date) >= 0 ? ' on' : '') + '" data-a="close"><span>Fechar ' + esc(dlong(A.date)) + '</span><i></i></button>' : '<div class="empty">Marque um dia de atendimento acima.</div>';
  return '<section class="box"><h3>Dias de atendimento</h3><p class="help">Dias da semana em que você atende.</p><div class="wk">' + WK1.map(function (l, d) { return '<button class="' + ((p.days || []).indexOf(d) >= 0 ? 'on' : '') + '" data-a="wday" data-d="' + d + '" aria-label="' + WEEK[d] + '">' + l + '</button>'; }).join('') + '</div>' +
    '<div class="r3"><label class="mini"><span>Começa</span><input class="input sm" type="time" id="h-s" value="' + esc(p.start) + '"></label><label class="mini"><span>Termina</span><input class="input sm" type="time" id="h-e" value="' + esc(p.end) + '"></label><label class="mini"><span>A cada</span><select class="input sm" id="h-st">' + steps + '</select></label></div></section>' +
    '<section class="box"><h3>Folga ou feriado</h3><p class="help">Feche um dia sem mudar a semana.</p>' + closedSec + '</section>';
}
function tabSet(p) {
  return '<section class="box"><h3>Seus dados</h3><p class="help">Aparecem para a cliente.</p><label class="mini"><span>WhatsApp que recebe os avisos</span><input class="input sm" id="s-w" type="tel" inputmode="numeric" value="' + esc(fwhats(p.whats)) + '"></label><label class="mini" style="margin-top:10px"><span>Especialidade</span><input class="input sm" id="s-r" value="' + esc(p.role) + '"></label><button class="btn gold" style="margin-top:14px;padding:12px" data-a="psave">Salvar</button></section>' +
    '<section class="box"><h3>Formas de pagamento</h3><p class="help">Valem para as duas agendas.</p><div class="chips">' + CFG.payments.map(function (x) { return '<span class="chip">' + esc(x) + '<button data-a="pdel" data-v="' + esc(x) + '" aria-label="Remover ' + esc(x) + '">×</button></span>'; }).join('') + '</div><div class="addrow"><input class="input sm" id="p-n" placeholder="Ex.: Pix parcelado"><button class="mb g" data-a="padd">Adicionar</button></div></section>' +
    '<button class="btn ghost" style="margin-top:18px" data-a="logout">Sair da conta</button>';
}

/* ---------- render ---------- */
var lastKey = '';
function render() {
  var html, key;
  if (isAdm()) { key = 'adm' + (A.me ? A.tab : 'login'); html = !A.me ? vLogin() : vAdmin(); }
  else { key = S.view; html = !ready ? '<header class="hero wrap"><small>Studio</small><h1>R.A</h1></header><main class="wrap"><div class="skel"></div><div class="skel"></div></main>' : S.view === 'services' ? vServices() : S.view === 'time' ? vTime() : S.view === 'form' ? vForm() : S.view === 'done' ? vDone() : vHome(); }
  var y = window.scrollY, same = key === lastKey; app.innerHTML = html;
  if (same) { document.querySelectorAll('.view').forEach(function (n) { n.style.animation = 'none'; }); window.scrollTo(0, y); }
  else { window.scrollTo(0, 0); lastKey = key; }
  if (isAdm() && A.me && A.tab === 'agenda') renderLive();
}
function go(v) { S.view = v; render(); }

/* ---------- admin: carregar e escutar ---------- */
function stopLive() { if (A.unsub) { A.unsub(); A.unsub = null; } clearInterval(A.poll); }
function refreshBook() { var p = myPro(); if (!p) return Promise.resolve(); return store.bookings(p.id).then(function (b) { var oldN = pending(); A.book = b; if (A.tab === 'agenda') renderLive(); var n = pending(), d = document.querySelector('.tabs [data-t="agenda"]'); if (d) { var dot = d.querySelector('.dot'); if (n) { if (!dot) { dot = document.createElement('span'); dot.className = 'dot'; d.appendChild(dot); } dot.textContent = n; } else if (dot) dot.remove(); } if (n > oldN && oldN !== -1) toast('Novo pedido na agenda'); }, function () { var pl = $('pill'); if (pl) { pl.className = 'pill'; pl.innerHTML = '<i></i>Sem conexão'; } }); }
function enterAdmin() {
  stopLive(); var p = myPro(); if (!p) return;
  refreshBook().then(function () {
    A.unsub = store.subscribe(p.id, function () { refreshBook(); });
    A.poll = setInterval(function () { if (isAdm()) refreshBook(); }, 30000);
  });
}
function adminInit() { return store.me().then(function (m) { A.me = m; render(); if (m) enterAdmin(); }, function () { render(); }); }
function fail(e) { toast(e && e.code === 'taken' ? 'Esse horário já está ocupado.' : 'Não consegui salvar. Tente de novo.'); }
function reloadCfg() { return store.config().then(function (c) { CFG = c; }); }
function money(v) { var n = parseFloat(String(v).replace(/\./g, '').replace(',', '.')); if (String(v).indexOf(',') < 0 && String(v).indexOf('.') >= 0) n = parseFloat(v); return isNaN(n) ? 0 : Math.round(n * 100) / 100; }

/* ---------- ações ---------- */
function readForm() { var n = $('f-name'), p = $('f-phone'); if (n) S.name = n.value; if (p) S.phone = p.value; }
var ACT = {
  home: function () { stopLive(); if (isAdm()) { history.replaceState(null, '', location.pathname + location.search); } S.view = 'home'; loadTaken().then(render); render(); },
  pro: function (el) { S.view = 'services'; render(); var s = $('sec-' + el.dataset.id); if (s && el.dataset.id !== 'rosilene') s.scrollIntoView(); },
  svc: function (el) { tap(); S.pro = el.dataset.p; S.svc = el.dataset.s; S.time = null; S.date = null; S.month = null; go('time'); loadTaken().then(function () { if (S.view === 'time') render(); }); },
  services: function () { go('services'); },
  day: function (el) { tap(); S.date = el.dataset.d; S.month = mkey(S.date); S.time = null; render(); },
  mnav: function (el) { var n = +el.dataset.n; if (el.dataset.k === 'client') S.month = monthShift(S.month || mkey(S.date || today()), n); else A.month = monthShift(A.month || mkey(A.date || today()), n); if (isAdm()) { if (A.tab === 'agenda') renderLive(); else render(); } else render(); },
  time: function (el) { tap(); S.time = el.dataset.t; render(); },
  form: function () { if (S.time) { S.err = {}; go('form'); } },
  time_back: function () { go('time'); },
  pay: function (el) { tap(); readForm(); S.pay = el.dataset.v; S.err.pay = ''; render(); },
  confirm: function () {
    if (S.busy) return; readForm(); var e = {};
    if (S.name.trim().length < 2) e.name = 'Digite seu nome.';
    var dl = dig(S.phone).length; if (dl < 10 || dl > 11) e.phone = 'Digite o telefone com DDD.';
    if (!S.pay) e.pay = 'Escolha como vai pagar.';
    S.err = e; if (Object.keys(e).length) { render(); return; }
    var p = byId(CFG.pros, S.pro), s = byId(p.services, S.svc); S.busy = true; render();
    store.book({ proId: p.id, svcId: s.id, date: S.date, time: S.time, name: S.name.trim(), phone: dig(S.phone), pay: S.pay }).then(function () {
      S.busy = false; ls('ra-cliente', JSON.stringify({ name: S.name.trim(), phone: S.phone })); TAKEN[tkey(p.id, S.date, S.time)] = 1; S.copied = false; go('done');
    }, function (er) {
      S.busy = false; if (er.code === 'taken') { S.lost = 'Esse horário acabou de ser ocupado. Escolha outro.'; S.time = null; loadTaken().then(function () { go('time'); }); } else { toast('Não consegui reservar. Tente de novo.'); render(); }
    });
  },
  copy: function () { var p = byId(CFG.pros, S.pro), s = p && byId(p.services, S.svc); if (!s) return; var t = msg(p, s), ok = function () { S.copied = true; render(); }; try { navigator.clipboard.writeText(t).then(ok, ok); } catch (e) { ok(); } },
  again: function () { S.pro = S.svc = S.date = S.time = S.month = null; S.pay = ''; go('home'); },
  login: function () {
    if (A.busy) return; var m = $('l-mail').value.trim(), pw = $('l-pw').value; if (!m || !pw) { $('l-err').textContent = 'Digite e-mail e senha.'; return; }
    A.busy = true; ls('ra-mail', m);
    store.login(m, pw).then(function (me) { A.busy = false; A.me = me; A.tab = 'agenda'; render(); enterAdmin(); }, function (e) { A.busy = false; render(); $('l-err').textContent = e.message; $('l-mail').value = m; });
  },
  logout: function () { stopLive(); store.logout().then(function () { A.me = null; A.book = []; render(); }); },
  tab: function (el) { if (A.tab === el.dataset.t) return; A.tab = el.dataset.t; A.add = null; A.formSvc = null; A.confirm = null; render(); },
  adate: function (el) { A.date = el.dataset.d; A.month = mkey(A.date); A.add = null; renderLive(); var dp = $('dayp'); if (dp) dp.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  fold: function (el) { var k = el.dataset.k; UI[k] = !UI[k]; ls('ra-ui2', JSON.stringify(UI)); renderLive(); },
  adate2: function (el) { A.date = el.dataset.d; A.month = mkey(A.date); render(); },
  st: function (el) { el.disabled = true; store.setStatus(el.dataset.id, el.dataset.v).then(refreshBook, fail); },
  add: function (el) { var p = myPro(); A.add = { time: el.dataset.t, svc: p.services[0] && p.services[0].id, name: '', phone: '', err: '' }; renderLive(); var f = $('ad-n'); if (f) f.focus(); },
  'add-x': function () { A.add = null; renderLive(); },
  'add-ok': function () {
    var p = myPro(), a = A.add, s = byId(p.services, a.svc); if (!s) { a.err = 'Cadastre um serviço antes.'; renderLive(); return; }
    if (a.name.trim().length < 2) { a.err = 'Digite o nome da cliente.'; renderLive(); return; }
    store.addBooking({ proId: p.id, svcId: s.id, svcName: s.name, price: s.price, date: A.date, time: a.time, name: a.name.trim(), phone: dig(a.phone), pay: '', status: 'confirmado', manual: true }).then(function () { A.add = null; toast('Agendamento salvo'); return refreshBook(); }, fail);
  },
  block: function (el) { var p = myPro(); store.addBooking({ proId: p.id, svcId: null, svcName: 'Bloqueado', price: 0, date: A.date, time: el.dataset.t, name: 'Bloqueado', phone: '', pay: '', status: 'bloqueado', manual: true }).then(refreshBook, fail); },
  unblock: function (el) { store.removeBooking(el.dataset.id).then(refreshBook, fail); },
  snew: function () { A.formSvc = { id: null, name: '', price: '', dur: 60, err: '' }; render(); var f = $('sf-n'); if (f) f.focus(); },
  sedit: function (el) { var s = byId(myPro().services, el.dataset.id); A.formSvc = { id: s.id, name: s.name, price: s.price, dur: s.dur, err: '' }; A.confirm = null; render(); },
  sx: function () { A.formSvc = null; A.confirm = null; render(); },
  ssave: function () {
    var f = A.formSvc, n = $('sf-n').value.trim(), pr = money($('sf-p').value), d = +$('sf-d').value;
    if (!n) { f.err = 'Dê um nome ao serviço.'; f.name = ''; render(); return; }
    store.saveService({ id: f.id, proId: myPro().id, name: n, price: pr, dur: d, sort: f.id ? undefined : myPro().services.length + 1 }).then(reloadCfg).then(function () { A.formSvc = null; toast('Serviço salvo'); render(); }, fail);
  },
  sdel: function () { if (A.confirm !== 'sdel') { A.confirm = 'sdel'; render(); return; } store.deleteService(A.formSvc.id).then(reloadCfg).then(function () { A.formSvc = null; A.confirm = null; toast('Serviço removido'); render(); }, fail); },
  wday: function (el) { var p = myPro(), d = +el.dataset.d, a = (p.days || []).slice(), i = a.indexOf(d); if (i >= 0) a.splice(i, 1); else a.push(d); a.sort(); store.savePro(p.id, { days: a }).then(reloadCfg).then(render, fail); },
  close: function () { var p = myPro(), on = (p.closed || []).indexOf(A.date) < 0; store.setClosed(p.id, A.date, on).then(reloadCfg).then(function () { render(); toast(on ? 'Dia fechado' : 'Dia reaberto'); }, fail); },
  psave: function () { store.savePro(myPro().id, { whats: wanum($('s-w').value), role: $('s-r').value.trim() }).then(reloadCfg).then(function () { toast('Salvo'); render(); }, fail); },
  padd: function () { var v = $('p-n').value.trim(); if (!v) return; store.addPayment(v).then(reloadCfg).then(render, fail); },
  pdel: function (el) { store.delPayment(el.dataset.v).then(reloadCfg).then(render, fail); }
};
app.addEventListener('click', function (e) {
  var el = e.target.closest('[data-a]'); if (!el || el.disabled) return; var k = el.dataset.a;
  if (k === 'time' && el.classList.contains('back')) k = 'time_back';
  var f = ACT[k]; if (!f) return; if (el.tagName === 'BUTTON') e.preventDefault(); f(el);
});
app.addEventListener('submit', function (e) { e.preventDefault(); if (e.target.id === 'lg') ACT.login(); else ACT.confirm(); });
app.addEventListener('input', function (e) {
  var el = e.target;
  if (el.id === 'f-phone') { el.value = fphone(el.value); S.phone = el.value; } else if (el.id === 'f-name') S.name = el.value;
  else if (el.id === 'ad-n' && A.add) A.add.name = el.value; else if (el.id === 'ad-p' && A.add) { el.value = fphone(el.value); A.add.phone = el.value; }
  else if (el.id === 'ad-s' && A.add) A.add.svc = el.value;
  else if (el.id === 's-w') el.value = fphone(el.value);
});
app.addEventListener('change', function (e) {
  var id = e.target.id, p = myPro(); if (!isAdm() || !p) return;
  if (id === 'h-s' || id === 'h-e' || id === 'h-st') { var s = $('h-s').value, en = $('h-e').value; if (!s || !en || tmin(en) <= tmin(s)) { toast('O fim precisa ser depois do começo.'); render(); return; } store.savePro(p.id, { start: s, end: en, step: +$('h-st').value }).then(reloadCfg).then(function () { toast('Horários salvos'); render(); }, fail); }
});
app.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'p-n') { e.preventDefault(); ACT.padd(); } });
window.addEventListener('hashchange', function () { stopLive(); A.add = null; render(); if (isAdm()) adminInit(); });
document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (!isAdm() && (S.view === 'time' || S.view === 'home')) loadTaken().then(render); else if (isAdm() && A.me) refreshBook(); });
setInterval(function () { if (!isAdm() && !document.hidden && (S.view === 'time' || S.view === 'home')) { var ae = document.activeElement; if (!ae || ae.tagName !== 'INPUT') loadTaken().then(render); } }, 20000);

render();
loadAll().then(function () { render(); if (isAdm()) adminInit(); });
})();
