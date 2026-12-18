{
  const $ = id => document.getElementById(id);
  /* header height + slide-in sections */
  const hdr = document.querySelector('.top');
  const setH = () => document.documentElement.style.setProperty('--hh', (hdr ? hdr.offsetHeight : 72) + 'px');
  setH(); addEventListener('resize', setH);
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('main > section, footer').forEach(s => io.observe(s));
  }
  /* slide pager + progress */
  const pager = $('pager');
  if (pager) {
    const slides = [...document.querySelectorAll('.slide')], dots = $('pgd'), num = $('pgn'), prog = $('prog');
    slides.forEach((s, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', s.dataset.label || 'Slide ' + (i + 1));
      b.addEventListener('click', () => s.scrollIntoView({ behavior: 'smooth' })); dots.appendChild(b);
    });
    const mark = i => { [...dots.children].forEach((b, j) => b.setAttribute('aria-current', j === i)); num.textContent = String(i + 1).padStart(2, '0'); };
    mark(0);
    const so = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) mark(slides.indexOf(en.target)); }), { threshold: 0.55 });
    slides.forEach(s => so.observe(s));
    const onScroll = () => { const h = document.documentElement.scrollHeight - innerHeight; prog.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    /* v9: continuous scroll-linked motion (no snapping, no jumps) */
    const wraps = slides.map(sl => sl.querySelector('.wrap')), imgs = slides.map(sl => sl.querySelector('.sbg img'));
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let tick = false;
    const fx = () => {
      tick = false; if (calm) return;
      const vh = innerHeight;
      slides.forEach((sl, i) => {
        const r = sl.getBoundingClientRect();
        const c = (r.top + Math.min(r.height, vh) / 2 - vh / 2) / vh; /* 0 = centered */
        const v = Math.max(0, 1 - Math.abs(c) * 1.1);
        if (wraps[i] && i > 0) { wraps[i].style.opacity = (0.5 + 0.5 * Math.min(1, v * 2.2)).toFixed(3); wraps[i].style.transform = 'translate3d(0,' + (Math.max(-1, Math.min(1, c)) * 36).toFixed(1) + 'px,0)'; }
        if (imgs[i]) imgs[i].style.transform = 'translate3d(0,' + (Math.max(-1.2, Math.min(1.2, c)) * -60).toFixed(1) + 'px,0)';
      });
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(fx); } }, { passive: true });
    addEventListener('resize', fx); fx();
  }
  const btn = $('menu'), nav = $('nav');
  if (btn && nav) btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('animateMotion').forEach(a => a.remove());

  /* ---------------- chat (WhatsApp) ---------------- */
  const chat = $('chat'), cbtn = $('chatbtn');
  if (chat && cbtn) {
    const es = chat.dataset.lang === 'es';
    const toggle = open => { chat.classList.toggle('open', open); cbtn.setAttribute('aria-expanded', open); if (open) $('chatin').focus(); };
    cbtn.addEventListener('click', () => toggle(!chat.classList.contains('open')));
    $('chatx').addEventListener('click', () => toggle(false));
    // office status in Tijuana time
    try {
      const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Tijuana', weekday: 'short', hour: 'numeric', hour12: false }).formatToParts(new Date());
      const wd = p.find(x => x.type === 'weekday').value, h = +p.find(x => x.type === 'hour').value;
      const open = !['Sat', 'Sun'].includes(wd) && h >= 8 && h < 17;
      $('chatst').textContent = open ? (es ? 'En línea · respondemos en minutos' : 'Online · we reply in minutes')
                                     : (es ? 'Fuera de horario · le respondemos L–V 8:00–17:00' : 'After hours · we reply M–F 8 am–5 pm');
    } catch (x) {}
    const body = $('chatbody');
    const send = text => {
      text = text.trim(); if (!text) return;
      const m = document.createElement('div'); m.className = 'msg me'; m.textContent = text; body.appendChild(m);
      const url = 'https://wa.me/' + chat.dataset.wa + '?text=' + encodeURIComponent(text);
      const r = document.createElement('div'); r.className = 'msg';
      r.append(es ? 'Abrimos WhatsApp para continuar la conversación con un asesor en tiempo real. ' : 'We opened WhatsApp so an agent can continue the conversation in real time. ');
      const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = es ? 'Abrir WhatsApp' : 'Open WhatsApp';
      a.style.fontWeight = '700'; r.appendChild(a); body.appendChild(r);
      body.scrollTop = body.scrollHeight;
      try { window.open(url, '_blank', 'noopener'); } catch (x) {}
    };
    $('chatq').addEventListener('click', ev => { if (ev.target.tagName === 'BUTTON') send(ev.target.textContent); });
    $('chatf').addEventListener('submit', ev => { ev.preventDefault(); send($('chatin').value); $('chatin').value = ''; });
  }

  /* ---------------- quote form ---------------- */
  const form = $('qform');
  if (form) {
    const es = form.dataset.lang === 'es';
    const T = (a, b) => es ? a : b;

    // date: native calendar, from today
    const fs = $('fecha');
    const t0 = new Date(), pad = n => String(n).padStart(2, '0');
    fs.min = t0.getFullYear() + '-' + pad(t0.getMonth() + 1) + '-' + pad(t0.getDate());
    const fmtDate = v => { if (!v) return ''; const [y, m, d] = v.split('-').map(Number);
      return new Intl.DateTimeFormat(es ? 'es-MX' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(y, m - 1, d)); };

    // pallet: live labels and height check
    const palUpd = () => {
      const u = $('dim_u').value, max = u === 'cm' ? 180 : 72, pv = id => +$(id).value > 0 ? $(id).value : '';
      $('pl_l').textContent = (pv('largo') || (u === 'cm' ? 120 : 48)) + ' ' + u;
      $('pl_w').textContent = (pv('ancho') || (u === 'cm' ? 100 : 40)) + ' ' + u;
      $('pl_h').textContent = ($('alto').value ? $('alto').value : '≤ ' + max) + ' ' + u;
      $('hmax').textContent = es ? max + ' ' + u + ' por pallet, incluida la tarima' : max + ' ' + u + ' per pallet, including the pallet base';
      const h = +$('alto').value, w = $('hwarn');
      if (h > max) { w.hidden = false; w.textContent = es ? 'La altura supera lo recomendado (' + max + ' ' + u + '). Podemos revisarlo: indíquelo en requerimientos adicionales.' : 'Height exceeds the recommendation (' + max + ' ' + u + '). We can review it: mention it under additional requirements.'; }
      else w.hidden = true;
    };
    ['largo', 'ancho', 'alto', 'dim_u'].forEach(id => $(id).addEventListener('input', palUpd));
    palUpd();

    // lowboy: equipment dimensions vs max deck envelope
    const LBMAX = { m: [7.3, 2.6, 3.5], ft: [24, 8.5, 11.5] };
    const lbUpd = () => {
      const u = $('eq_u').value, mx = LBMAX[u], ids = ['eq_largo', 'eq_ancho', 'eq_alto'], tags = ['lb_l', 'lb_w', 'lb_h'];
      tags.forEach((t, i) => $(t).textContent = mx[i] + ' ' + u);
      $('lbmax').textContent = es ? `largo ${mx[0]} ${u}, ancho ${mx[1]} ${u} y alto de carga ${mx[2]} ${u}` : `length ${mx[0]} ${u}, width ${mx[1]} ${u}, load height ${mx[2]} ${u}`;
      const names = es ? ['largo', 'ancho', 'alto'] : ['length', 'width', 'height'];
      const over = ids.map((id, i) => +$(id).value > mx[i] ? names[i] : '').filter(Boolean);
      const w = $('lbwarn'); w.hidden = !over.length;
      if (over.length) w.textContent = es ? 'Excede el máximo de referencia en ' + over.join(', ') + ': requiere permiso de sobredimensión; lo revisamos al cotizar.' : 'Exceeds the reference maximum in ' + over.join(', ') + ': an oversize permit is needed; we will review it when quoting.';
    };
    ['eq_largo', 'eq_ancho', 'eq_alto', 'eq_u'].forEach(id => $(id).addEventListener('input', lbUpd));
    lbUpd();

    // service switch: other / lowboy
    form.querySelectorAll('input[name=servicio]').forEach(r => r.addEventListener('change', () => {
      const other = $('s_otro').checked; $('otro_w').hidden = !other; $('otro').required = other;
      const lb = $('s_cb').checked;
      $('lbbox').hidden = !lb; $('palbox').hidden = lb; $('palw').hidden = lb;
    }));

    // paperwork by route
    const DM = T('Lo coordina DM Transport', 'Handled by DM Transport'), AG = T('Agente aduanal / cliente', 'Customs broker / shipper');
    const items = {
      MXUS: [
        ['cp', 1, T('CFDI con complemento Carta Porte', 'CFDI with Carta Porte supplement'), T('Obligatorio para el tramo en México hasta la aduana.', 'Required for the Mexican leg up to customs.')],
        ['pe', 0, T('Pedimento de exportación', 'Mexican export entry (pedimento)'), T('Lo tramita su agente aduanal mexicano.', 'Filed by your Mexican customs broker.')],
        ['avc', 0, T('Aviso de Cruce (AVC) ante la ANAM', 'Mexican crossing notice (AVC) with ANAM'), T('Sustituye al DODA; incluye CAAT, placas y folio de Carta Porte.', 'Replaces the DODA; includes carrier code, plates and Carta Porte folio.')],
        ['fac', 0, T('Factura comercial y lista de empaque', 'Commercial invoice and packing list'), T('Las proporciona el exportador.', 'Provided by the shipper.')],
        ['tmec', 0, T('Certificación de origen T-MEC', 'USMCA certification of origin'), T('Si busca preferencia arancelaria.', 'If claiming preferential duty.')],
        ['em', 1, T('ACE eManifest ante CBP', 'CBP ACE eManifest'), T('Se transmite al menos 1 hora antes de llegar a la garita (30 min con FAST).', 'Filed at least 1 hour before arrival (30 min for FAST).')],
        ['entry', 0, T('Despacho de importación en EE. UU. (Entry / PAPS)', 'U.S. import entry (Entry / PAPS)'), T('Lo presenta su agente aduanal estadounidense.', 'Filed by your U.S. customs broker.')],
        ['pga', 0, T('Avisos FDA / USDA (si aplica)', 'FDA / USDA prior notice (if applicable)'), T('Para alimentos, plantas, madera y otros productos regulados.', 'For food, plants, wood and other regulated goods.')],
        ['insp', 1, T('Inspección de seguridad en garita (C-TPAT / K9)', 'Port-of-entry security inspection (C-TPAT / K9)'), T('Todos los cruces pasan por inspección.', 'Every crossing goes through inspection.')],
      ],
      USMX: [
        ['eei', 0, T('EEI en AES (exportación de EE. UU.)', 'EEI filing in AES (U.S. export)'), T('Si el valor por fracción supera 2,500 USD o requiere licencia.', 'If value per Schedule B line exceeds USD 2,500 or a license is required.')],
        ['fac', 0, T('Factura comercial y lista de empaque', 'Commercial invoice and packing list'), T('Las proporciona el exportador.', 'Provided by the shipper.')],
        ['tmec', 0, T('Certificación de origen T-MEC', 'USMCA certification of origin'), T('Si busca preferencia arancelaria.', 'If claiming preferential duty.')],
        ['pi', 0, T('Pedimento de importación', 'Mexican import entry (pedimento)'), T('Su agente aduanal mexicano; el importador debe estar en el Padrón de Importadores.', 'Your Mexican broker; importer must be registered in the Padrón de Importadores.')],
        ['nom', 0, T('Permisos y NOM de la mercancía', 'Permits and NOM standards for the goods'), T('Según la fracción arancelaria.', 'Depending on the tariff classification.')],
        ['avc', 0, T('Aviso de Cruce (AVC) ante la ANAM', 'Mexican crossing notice (AVC) with ANAM'), T('Activa el mecanismo de selección automatizado.', 'Triggers the automated customs selection.')],
        ['cp', 1, T('CFDI con complemento Carta Porte', 'CFDI with Carta Porte supplement'), T('Para el tramo en México desde la aduana hasta el destino.', 'For the Mexican leg from customs to destination.')],
        ['insp', 1, T('Inspección de seguridad (C-TPAT / K9)', 'Security inspection (C-TPAT / K9)'), T('Todos los cruces pasan por inspección.', 'Every crossing goes through inspection.')],
      ],
      MXMX: [
        ['cp', 1, T('CFDI con complemento Carta Porte', 'CFDI with Carta Porte supplement'), T('Obligatorio para traslado de mercancía en México.', 'Required to move goods within Mexico.')],
      ],
      USUS: [],
    };
    const DMIDS = ['cp', 'em', 'insp'];
    const tram = $('tram');
    const render = () => {
      const k = $('pais_o').value + $('pais_d').value;
      const list = items[k];
      const title = { MXUS: T('Exportación desde México e importación a EE. UU.', 'Export from Mexico, import into the U.S.'),
                      USMX: T('Exportación desde EE. UU. e importación a México', 'Export from the U.S., import into Mexico'),
                      MXMX: T('Movimiento nacional en México', 'Domestic move within Mexico'),
                      USUS: T('Movimiento dentro de EE. UU.', 'Move within the U.S.') }[k];
      let h = '<h4>' + title + '</h4><p class="hint" style="margin:0">' +
        (list.length ? T('Marque los trámites que desea incluir en la cotización.', 'Check the items you want included in the quote.')
                     : T('Sujeto a revisión de ruta y autorización; lo confirmamos al cotizar.', 'Subject to route and authority review; confirmed when quoting.')) + '</p><ul>';
      list.forEach(([id, def, name, desc]) => {
        const dm = DMIDS.includes(id);
        h += `<li><input type="checkbox" id="t_${id}" data-name="${name}"${def ? ' checked' : ''}><label for="t_${id}">${name}<span class="who${dm ? ' dm' : ''}">${dm ? DM : AG}</span><small>${desc}</small></label></li>`;
      });
      tram.innerHTML = h + '</ul>';
    };
    $('pais_d').value = 'US';
    $('pais_o').addEventListener('change', render); $('pais_d').addEventListener('change', render);
    render();

    // build message
    const val = id => ($(id) && $(id).value || '').trim();
    const build = () => {
      const svc = (form.querySelector('input[name=servicio]:checked') || {}).value || '';
      const L = [T('*Solicitud de cotización – DM Transport*', '*Quote request – DM Transport*'), ''];
      const add = (k, v) => { if (v) L.push(k + ': ' + v); };
      add(T('Nombre', 'Name'), val('nombre')); add(T('Empresa', 'Company'), val('empresa'));
      add(T('Teléfono', 'Phone'), val('telefono')); add(T('Correo', 'Email'), val('correo')); L.push('');
      add(T('Origen', 'Origin'), val('origen') + ', ' + $('pais_o').selectedOptions[0].text);
      add(T('Destino', 'Destination'), val('destino') + ', ' + $('pais_d').selectedOptions[0].text); L.push('');
      add(T('Servicio', 'Service'), svc + (svc && $('s_otro').checked ? ' – ' + val('otro') : ''));
      add(T('Peso total', 'Total weight'), val('peso') && val('peso') + ' ' + val('peso_u'));
      const isLb = $('s_cb').checked;
      if (isLb) {
        add(T('Equipo / embalaje', 'Equipment / crate'), val('eq_tipo'));
        if (val('eq_largo') || val('eq_ancho') || val('eq_alto')) add(T('Dimensiones (L×A×H)', 'Dimensions (L×W×H)'), [val('eq_largo') || '?', val('eq_ancho') || '?', val('eq_alto') || '?'].join(' × ') + ' ' + val('eq_u'));
      }
      if (!isLb) add(T('Pallets', 'Pallets'), val('pallets'));
      if (!isLb && val('largo') || val('ancho') || val('alto')) add(T('Medidas por pallet (L×A×H)', 'Pallet size (L×W×H)'), [val('largo') || '?', val('ancho') || '?', val('alto') || '?'].join(' × ') + ' ' + val('dim_u'));
      add(T('Descripción', 'Description'), val('descripcion'));
      add(T('Valor aproximado', 'Approximate value'), val('valor') && val('valor') + ' ' + val('valor_u')); L.push('');
      add(T('Fecha', 'Date'), fmtDate(val('fecha')));
      add(T('Horario', 'Time'), val('hora') && val('hora') + ':' + val('min') + ' ' + val('ampm'));
      add(T('Requerimientos adicionales', 'Additional requirements'), val('notas'));
      const tr = [...tram.querySelectorAll('input:checked')].map(i => '- ' + i.dataset.name);
      if (tr.length) { L.push(''); L.push(T('Trámites a incluir en la cotización:', 'Paperwork to include in the quote:')); L.push(...tr); }
      return L.join('\n');
    };

    let via = 'wa';
    form.querySelectorAll('button[type=submit]').forEach(b => b.addEventListener('click', () => via = b.value));
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const err = $('qerr');
      const req = [...form.querySelectorAll('input[required]:not([type=radio]),textarea[required],select[required]')];
      const bad = req.filter(i => !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)));
      req.forEach(i => i.setAttribute('aria-invalid', bad.includes(i)));
      const noSvc = !form.querySelector('input[name=servicio]:checked');
      if (bad.length || noSvc) {
        const names = bad.map(i => (form.querySelector(`label[for="${i.id}"]`) || {}).textContent || i.id).map(s => s.replace('*', '').trim());
        if (noSvc) names.push(T('Servicio', 'Service'));
        err.textContent = T('Complete los campos obligatorios: ', 'Please complete the required fields: ') + names.join(', ');
        (bad[0] || $('s_c48')).focus();
        return;
      }
      err.textContent = '';
      const text = build();
      const wa = 'https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(text);
      const subject = T('Solicitud de cotización – ', 'Quote request – ') + val('empresa');
      const mail = 'mailto:' + form.dataset.mail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text.replace(/\*/g, ''));
      $('qwa').href = wa; $('qmail').href = mail;
      const done = $('qdone'), dt = $('qdt'), dp = $('qdp');
      let sent = false;
      if (via === 'mail') {
        const btns = form.querySelectorAll('button[type=submit]'); btns.forEach(x => x.disabled = true);
        err.textContent = T('Enviando su solicitud…', 'Sending your request…');
        const msg = text.replace(/\*/g, '');
        try {
          if (form.dataset.key) {
            const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify({ access_key: form.dataset.key, subject, from_name: 'Sitio web DM Transport', name: val('nombre'), email: val('correo'), message: msg }) });
            sent = (await r.json()).success === true;
          } else {
            const r = await fetch('https://formsubmit.co/ajax/' + form.dataset.mail, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify({ _subject: subject, _template: 'box', _captcha: 'false', _replyto: val('correo'), Nombre: val('nombre'), Empresa: val('empresa'), Telefono: val('telefono'), Correo: val('correo'), Solicitud: msg }) });
            const j = await r.json(); sent = r.ok && (j.success === true || j.success === 'true');
          }
        } catch (x) {}
        btns.forEach(x => x.disabled = false); err.textContent = '';
      }
      if (sent) { dt.textContent = T('¡Solicitud enviada!', 'Request sent!'); dp.textContent = T('Recibimos su solicitud por correo. Le responderemos en horario de oficina (L–V 8:00–17:00).', 'We received your request by email. We will reply during office hours (M–F 8 am–5 pm).'); }
      else if (via === 'wa') { dt.textContent = T('Su solicitud está lista en WhatsApp', 'Your request is ready in WhatsApp'); dp.textContent = T('Si WhatsApp no se abrió, use este botón:', 'If WhatsApp did not open, use this button:'); try { window.open(wa, '_blank', 'noopener'); } catch (x) {} }
      else { dt.textContent = T('No pudimos enviar el correo en este momento', 'We could not send the email right now'); dp.textContent = T('Revise su conexión e intente de nuevo, o envíe su solicitud con uno de estos botones:', 'Check your connection and try again, or send your request with one of these buttons:'); }
      done.classList.add('show');
      done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
}
/* v10: hero slider */
{
  const sl = document.querySelector('.hslider');
  if (sl) {
    const S = [...sl.querySelectorAll('.hs')], T = [...sl.querySelectorAll('.ht-t')], play = sl.querySelector('.hs-play');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, DUR = 7000;
    let cur = 0, timer = null, paused = calm, hover = false, t0 = 0, left = DUR;
    sl.style.setProperty('--hsd', DUR / 1000 + 's');
    if (calm) sl.classList.add('still');
    const go = (n, user) => {
      n = (n + S.length) % S.length; if (n === cur) return;
      S[cur].classList.remove('on'); S[cur].setAttribute('aria-hidden', 'true'); T[cur].removeAttribute('aria-current');
      cur = n;
      S[cur].classList.add('on'); S[cur].removeAttribute('aria-hidden');
      const b = T[cur].querySelector('.bar span'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
      T[cur].setAttribute('aria-current', 'true');
      left = DUR; schedule();
    };
    const schedule = () => { clearTimeout(timer); if (paused || hover || document.hidden) return; t0 = Date.now(); timer = setTimeout(() => go(cur + 1), left); };
    const hold = () => { if (timer) { clearTimeout(timer); timer = null; left = Math.max(300, left - (Date.now() - t0)); } };
    const sync = () => sl.classList.toggle('paused', paused || hover);
    T.forEach((t, i) => t.addEventListener('click', () => go(i, true)));
    sl.querySelector('.hs-prev').addEventListener('click', () => go(cur - 1, true));
    sl.querySelector('.hs-next').addEventListener('click', () => go(cur + 1, true));
    play.addEventListener('click', () => {
      paused = !paused; sl.classList.remove('still');
      play.innerHTML = paused ? '&#9654;' : '&#10074;&#10074;';
      play.setAttribute('aria-label', paused ? (document.documentElement.lang.startsWith('es') ? 'Reproducir' : 'Play') : (document.documentElement.lang.startsWith('es') ? 'Pausar' : 'Pause'));
      if (paused) hold(); else schedule(); sync();
    });
    if (calm) play.innerHTML = '&#9654;';
    if (matchMedia('(hover: hover)').matches) {
      sl.querySelectorAll('.hs-c').forEach(c => {
        c.addEventListener('mouseenter', () => { hover = true; hold(); sync(); });
        c.addEventListener('mouseleave', () => { hover = false; schedule(); sync(); });
      });
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) hold(); else schedule(); });
    sl.addEventListener('keydown', ev => { if (ev.key === 'ArrowRight') go(cur + 1, true); if (ev.key === 'ArrowLeft') go(cur - 1, true); });
    let x0 = null, y0 = null;
    sl.addEventListener('touchstart', ev => { x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; }, { passive: true });
    sl.addEventListener('touchend', ev => {
      if (x0 === null) return; const dx = ev.changedTouches[0].clientX - x0, dy = ev.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1), true); x0 = null;
    }, { passive: true });
    schedule();
  }
}
