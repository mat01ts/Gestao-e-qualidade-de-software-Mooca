/* Camada de dados: Supabase (produção) ou localStorage (demonstração). */
(function () {
  var cfg = window.RA_CONFIG || {};
  var live = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var uid = function () { return (crypto.randomUUID ? crypto.randomUUID() : 'id' + Date.now() + Math.random().toString(16).slice(2)); };

  function shapePro(p, services, closed) {
    return {
      id: p.id, name: p.name, initials: p.initials, role: p.role || '', whats: p.whats,
      days: p.days || [], start: p.start_time, end: p.end_time, step: p.step_min,
      services: services.filter(function (s) { return s.professional_id === p.id && s.active !== false; })
        .sort(function (a, b) { return a.sort - b.sort; })
        .map(function (s) { return { id: s.id, name: s.name, price: Number(s.price), dur: s.duration_min, sort: s.sort }; }),
      closed: closed.filter(function (c) { return c.professional_id === p.id; }).map(function (c) { return c.day; })
    };
  }
  function shapeBooking(b) {
    return { id: b.id, proId: b.professional_id, svcId: b.service_id, svcName: b.service_name, price: Number(b.price),
      date: b.day, time: b.slot, name: b.client_name, phone: b.client_phone, pay: b.payment, status: b.status, manual: b.manual, createdAt: b.created_at };
  }
  function toRow(b) {
    return { id: b.id || uid(), professional_id: b.proId, service_id: b.svcId || null, service_name: b.svcName || '', price: b.price || 0,
      day: b.date, slot: b.time, client_name: b.name, client_phone: b.phone || '', payment: b.pay || '', status: b.status || 'novo', manual: !!b.manual };
  }

  /* ================= Supabase ================= */
  // Links de convite / recuperação de senha chegam com o tipo no endereço (#...type=invite).
  var hashNow = location.hash || '';
  var authType = (hashNow.match(/type=(invite|recovery)/) || [])[1] || null;
  var authErr = /error_code=|error=/.test(hashNow) ? 'O link expirou ou já foi usado. Na tela de login, toque em “Esqueci minha senha” para receber outro.' : '';
  function makeLive() {
    var sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    function ck(r) { if (r.error) { var e = new Error(r.error.message); e.code = r.error.code; throw e; } return r.data; }
    return {
      demo: false,
      authType: authType,
      authErr: authErr,
      async setPassword(pw) {
        // espera a sessão do link (convite/recuperação) ficar pronta
        for (var i = 0; i < 20; i++) { var s = (await sb.auth.getSession()).data.session; if (s) break; await new Promise(function (r) { setTimeout(r, 250); }); }
        var r = await sb.auth.updateUser({ password: pw, data: { must_change: false } });
        if (r.error) throw new Error(/same|different/i.test(r.error.message) ? 'Use uma senha diferente da anterior.' : /weak|short|least/i.test(r.error.message) ? 'Senha fraca: use pelo menos 8 caracteres.' : 'Não consegui salvar a senha. Peça um novo link.');
        return this.me();
      },
      async resetPassword(email) {
        var r = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
        if (r.error) throw new Error(/rate|seconds/i.test(r.error.message) ? 'Aguarde um minuto antes de pedir outro link.' : 'Não consegui enviar o e-mail. Confira o endereço.');
      },
      async config() {
        var td = ymd(new Date());
        var r = await Promise.all([
          sb.from('professionals').select('*').order('sort'),
          sb.from('services').select('*').eq('active', true),
          sb.from('closed_days').select('*').gte('day', td),
          sb.from('payment_methods').select('*').order('sort')
        ]);
        var pros = ck(r[0]), svcs = ck(r[1]), closed = ck(r[2]);
        return { pros: pros.map(function (p) { return shapePro(p, svcs, closed); }), payments: ck(r[3]).map(function (x) { return x.name; }) };
      },
      async taken() {
        var d = ck(await sb.from('public_slots').select('*').gte('day', ymd(new Date())));
        return d.map(function (x) { return { proId: x.professional_id, date: x.day, time: x.slot }; });
      },
      async book(b) {
        var r = await sb.from('bookings').insert(toRow(b));
        if (r.error) {
          var m = r.error.message || '', e = new Error(m);
          e.code = r.error.code === '23505' ? 'taken' : /limite por telefone/.test(m) ? 'limit-phone' : /limite por hora/.test(m) ? 'limit-hour' : /telefone/.test(m) ? 'phone' : /fechado|sem atendimento/.test(m) ? 'closed' : 'fail';
          throw e;
        }
      },
      async login(email, pw) {
        var r = await sb.auth.signInWithPassword({ email: email, password: pw });
        if (r.error) throw new Error('Senha incorreta.');
        return this.me();
      },
      async logout() { await sb.auth.signOut(); },
      async me() {
        var s = ck(await sb.auth.getSession()).session; if (!s) return null;
        var mc = !!(s.user.user_metadata && s.user.user_metadata.must_change);
        var r = await sb.from('staff').select('professional_id').limit(1);
        var rows = ck(r); return { email: s.user.email, proId: rows.length ? rows[0].professional_id : null, mustChange: mc };
      },
      async bookings(proId) {
        var d = ck(await sb.from('bookings').select('*').eq('professional_id', proId).gte('day', ymd(new Date())).order('day').order('slot'));
        return d.map(shapeBooking);
      },
      async addBooking(b) { var r = await sb.from('bookings').insert(toRow(b)); if (r.error) { var e = new Error(r.error.message); e.code = r.error.code === '23505' ? 'taken' : 'fail'; throw e; } },
      async setStatus(id, status) { ck(await sb.from('bookings').update({ status: status }).eq('id', id)); },
      async removeBooking(id) { ck(await sb.from('bookings').delete().eq('id', id)); },
      subscribe(proId, cb) {
        var ch = sb.channel('bk-' + proId).on('postgres_changes', { event: '*', schema: 'public', table: 'bookings', filter: 'professional_id=eq.' + proId }, function (p) { cb(p); }).subscribe();
        return function () { sb.removeChannel(ch); };
      },
      async saveService(s) {
        var row = { professional_id: s.proId, name: s.name, price: s.price, duration_min: s.dur, active: true }; if (s.sort != null) row.sort = s.sort;
        if (s.id) ck(await sb.from('services').update(row).eq('id', s.id)); else ck(await sb.from('services').insert(row));
      },
      async deleteService(id) {
        // serviços com histórico são apenas desativados
        var r = await sb.from('services').delete().eq('id', id);
        if (r.error) ck(await sb.from('services').update({ active: false }).eq('id', id));
      },
      async savePro(id, patch) {
        var m = {}; if ('days' in patch) m.days = patch.days; if ('start' in patch) m.start_time = patch.start; if ('end' in patch) m.end_time = patch.end;
        if ('step' in patch) m.step_min = patch.step; if ('whats' in patch) m.whats = patch.whats; if ('role' in patch) m.role = patch.role;
        ck(await sb.from('professionals').update(m).eq('id', id));
      },
      async setClosed(proId, day, on) {
        if (on) ck(await sb.from('closed_days').upsert({ professional_id: proId, day: day })); else ck(await sb.from('closed_days').delete().eq('professional_id', proId).eq('day', day));
      },
      async addPayment(name) { ck(await sb.from('payment_methods').upsert({ name: name, sort: 99 })); },
      async delPayment(name) { ck(await sb.from('payment_methods').delete().eq('name', name)); }
    };
  }

  /* ================= Demonstração (localStorage) ================= */
  function makeDemo() {
    var KEY = 'ra-demo-v2', listeners = [];
    function seed() {
      return { payments: ['Pix', 'Dinheiro', 'Cartão de débito', 'Cartão de crédito'], bookings: [],
        pros: [
          { id: 'robervania', name: 'Robervania Porto', initials: 'RP', role: 'Unhas e sobrancelhas', whats: '5511984831964', days: [1, 2, 3, 4, 5, 6], start: '08:00', end: '18:00', step: 60, closed: [],
            services: [{ id: 's4', name: 'Manicure', price: 35, dur: 45 }, { id: 's5', name: 'Pé e mão', price: 65, dur: 90 }, { id: 's6', name: 'Design de sobrancelha', price: 40, dur: 30 }] },
          { id: 'rosilene', name: 'Rosilene Leal', initials: 'RL', role: 'Cabelo e tratamentos', whats: '5511986970978', days: [1, 2, 3, 4, 5, 6], start: '08:00', end: '18:00', step: 60, closed: [],
            services: [{ id: 's1', name: 'Escova modelada', price: 60, dur: 60 }, { id: 's2', name: 'Hidratação profunda', price: 80, dur: 60 }, { id: 's3', name: 'Corte feminino', price: 90, dur: 60 }] }
        ] };
    }
    function load() { try { return JSON.parse(localStorage.getItem(KEY)) || seed(); } catch (e) { return seed(); } }
    function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} listeners.forEach(function (f) { f(); }); }
    var session = null; try { session = JSON.parse(sessionStorage.getItem('ra-demo-user')); } catch (e) {}
    function pro(d, id) { return d.pros.filter(function (p) { return p.id === id; })[0]; }
    function taken(d, b) { return d.bookings.some(function (x) { return x.proId === b.proId && x.date === b.date && x.time === b.time && x.status !== 'cancelado'; }); }
    return {
      demo: true,
      authType: null,
      authErr: '',
      async setPassword() { return session; },
      async resetPassword() {},
      async config() { var d = load(); return { pros: d.pros, payments: d.payments }; },
      async taken() { return load().bookings.filter(function (b) { return b.status !== 'cancelado'; }).map(function (b) { return { proId: b.proId, date: b.date, time: b.time }; }); },
      async book(b) {
        var d = load(); if (taken(d, b)) { var e = new Error('taken'); e.code = 'taken'; throw e; }
        var s = pro(d, b.proId).services.filter(function (x) { return x.id === b.svcId; })[0];
        d.bookings.push(Object.assign({}, b, { id: uid(), svcName: s.name, price: s.price, status: 'novo', manual: false, createdAt: new Date().toISOString() })); save(d);
      },
      async login(email, pw) {
        var m = { 'rosilene@studiora.example.com': 'rosilene', 'robervania@studiora.example.com': 'robervania' }[String(email).trim().toLowerCase()];
        if (!m || pw !== 'demo') throw new Error('Senha incorreta.');
        session = { email: email, proId: m }; try { sessionStorage.setItem('ra-demo-user', JSON.stringify(session)); } catch (e) {} return session;
      },
      async logout() { session = null; try { sessionStorage.removeItem('ra-demo-user'); } catch (e) {} },
      async me() { return session; },
      async bookings(proId) { var td = ymd(new Date()); return load().bookings.filter(function (b) { return b.proId === proId && b.date >= td; }).sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); }); },
      async addBooking(b) { var d = load(); if (taken(d, b)) { var e = new Error('taken'); e.code = 'taken'; throw e; } d.bookings.push(Object.assign({ id: uid(), createdAt: new Date().toISOString() }, b)); save(d); },
      async setStatus(id, st) { var d = load(); d.bookings.forEach(function (b) { if (b.id === id) b.status = st; }); save(d); },
      async removeBooking(id) { var d = load(); d.bookings = d.bookings.filter(function (b) { return b.id !== id; }); save(d); },
      subscribe(proId, cb) { var f = function () { cb(); }; listeners.push(f); window.addEventListener('storage', f); return function () { listeners = listeners.filter(function (x) { return x !== f; }); window.removeEventListener('storage', f); }; },
      async saveService(s) { var d = load(), p = pro(d, s.proId); if (s.id) { p.services.forEach(function (x) { if (x.id === s.id) { x.name = s.name; x.price = s.price; x.dur = s.dur; } }); } else p.services.push({ id: uid(), name: s.name, price: s.price, dur: s.dur }); save(d); },
      async deleteService(id) { var d = load(); d.pros.forEach(function (p) { p.services = p.services.filter(function (x) { return x.id !== id; }); }); save(d); },
      async savePro(id, patch) { var d = load(); Object.assign(pro(d, id), patch); save(d); },
      async setClosed(proId, day, on) { var d = load(), p = pro(d, proId); p.closed = p.closed.filter(function (x) { return x !== day; }); if (on) p.closed.push(day); save(d); },
      async addPayment(n) { var d = load(); if (d.payments.indexOf(n) < 0) d.payments.push(n); save(d); },
      async delPayment(n) { var d = load(); d.payments = d.payments.filter(function (x) { return x !== n; }); save(d); }
    };
  }
  window.RA_STORE = live ? makeLive() : makeDemo();
})();
