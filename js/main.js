/* =====================================================================
   Portfolio · Mathieu Magarino · scripts
   Aucune dépendance externe. Chaque fonctionnalité est isolée dans
   sa propre fonction et vérifie la présence de ses éléments.
   ===================================================================== */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Navigation : fond au défilement, progression, retour en haut ---------- */
  function initScrollUI() {
    const nav = $('#nav');
    const progress = $('#progress');
    const totop = $('#totop');
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      nav?.classList.toggle('is-solid', y > 20);
      if (progress) progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
      totop?.classList.toggle('is-on', y > window.innerHeight);
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();

    totop?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      $('#main')?.focus({ preventScroll: true });
    });
  }

  /* ---------- Menu mobile ---------- */
  function initMenu() {
    const burger = $('#burger');
    const menu = $('#menu');
    if (!burger || !menu) return;

    const setOpen = (open) => {
      menu.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    };
    burger.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setOpen(false); burger.focus(); }
    });
    document.addEventListener('click', (e) => {
      if (menu.classList.contains('is-open') && !menu.contains(e.target) && !burger.contains(e.target)) setOpen(false);
    });
  }

  /* ---------- Lien actif selon la section visible ---------- */
  function initScrollSpy() {
    const links = $$('#menu a[href^="#"]');
    const map = new Map();
    links.forEach((l) => { const s = $(l.getAttribute('href')); if (s) map.set(s, l); });
    if (!('IntersectionObserver' in window) || !map.size) return;
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => l.removeAttribute('aria-current'));
        map.get(e.target)?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, s) => spy.observe(s));
  }

  /* ---------- Apparition au défilement ---------- */
  function initReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window) || reduceMotion) { els.forEach((el) => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- Texte tapé (décoratif, ignoré par les lecteurs d'écran) ---------- */
  function initTyping() {
    const el = $('#typed');
    if (!el) return;
    const lines = ['Étudiant BTS SIO · option SISR', 'Systèmes, réseaux et cybersécurité', 'Objectif : pentester'];
    if (reduceMotion) { el.textContent = lines[0]; return; }
    let li = 0, ci = 0, del = false;
    const step = () => {
      const w = lines[li];
      el.textContent = w.slice(0, ci);
      if (!del && ci < w.length) { ci++; setTimeout(step, 55); }
      else if (!del) { del = true; setTimeout(step, 2000); }
      else if (ci > 0) { ci--; setTimeout(step, 25); }
      else { del = false; li = (li + 1) % lines.length; setTimeout(step, 350); }
    };
    step();
  }

  /* ---------- Filtre des compétences par niveau ---------- */
  function initSkillFilter() {
    const grid = $('#skills-grid');
    const buttons = $$('[data-level-filter]');
    if (!grid || !buttons.length) return;
    const items = $$('li[data-level]', grid);
    const status = $('#skills-status');
    buttons.forEach((btn) => btn.addEventListener('click', () => {
      const lvl = btn.dataset.levelFilter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const all = lvl === 'all';
      grid.classList.toggle('is-filtered', !all);
      let n = 0;
      items.forEach((li) => { const m = all || li.dataset.level === lvl; li.classList.toggle('is-match', m); if (m) n++; });
      if (status) status.textContent = all ? 'Toutes les compétences sont affichées.' : `${n} compétence(s) mise(s) en évidence : ${btn.textContent.trim()}.`;
    }));
  }

  /* ---------- Copier l'adresse email (tous les boutons .js-copy) ---------- */
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.className = 'sr-only';
      document.body.appendChild(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; }
      t.remove(); return ok;
    }
  }
  function notify(msg) {
    const toast = $('#toast'); if (!toast) return;
    toast.textContent = msg; toast.classList.add('is-on');
    clearTimeout(notify.t); notify.t = setTimeout(() => toast.classList.remove('is-on'), 2200);
  }
  function initCopy() {
    $$('.js-copy').forEach((btn) => btn.addEventListener('click', async () => {
      const ok = await copyText(btn.dataset.copy);
      notify(ok ? 'Adresse email copiée : ' + btn.dataset.copy : 'Copie impossible : sélectionnez l’adresse manuellement');
    }));
  }

  /* ---------- Menu « Envoyer un email » ---------- */
  function initMailMenu() {
    const btn = $('#mailBtn'), list = $('#mailList'), wrap = $('#mailmenu');
    if (!btn || !list || !wrap) return;
    const items = () => $$('a, button', list);
    const setOpen = (open, focusFirst = false) => {
      list.hidden = !open; btn.setAttribute('aria-expanded', String(open));
      if (open && focusFirst) items()[0]?.focus();
    };
    btn.addEventListener('click', () => setOpen(list.hidden, false));
    btn.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true, true); } });
    list.addEventListener('keydown', (e) => {
      const it = items(); const i = it.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); it[(i + 1) % it.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); it[(i - 1 + it.length) % it.length].focus(); }
    });
    items().forEach((el) => el.addEventListener('click', () => setOpen(false)));
    document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !list.hidden) { setOpen(false); btn.focus(); } });
  }

  /* ---------- Visionneuse de captures (accessible au clavier) ---------- */
  function initLightbox() {
    const lb = $('#lightbox');
    if (!lb) return;
    const img = $('#lbImg', lb), cap = $('#lbCap', lb);
    const btnClose = $('#lbClose', lb), btnPrev = $('#lbPrev', lb), btnNext = $('#lbNext', lb);
    const galleries = {};
    $$('template[data-gallery]').forEach((tpl) => {
      galleries[tpl.dataset.gallery] = $$('img', tpl.content).map((i) => ({ src: i.getAttribute('src'), alt: i.getAttribute('alt') }));
    });
    let current = null, index = 0, lastFocus = null;

    const show = () => {
      const g = galleries[current]; const item = g[index];
      img.src = item.src; img.alt = item.alt;
      cap.textContent = `${index + 1} / ${g.length} · ${item.alt}`;
      const single = g.length < 2;
      btnPrev.hidden = single; btnNext.hidden = single;
    };
    const open = (name) => {
      if (!galleries[name]) return;
      current = name; index = 0; lastFocus = document.activeElement;
      show(); lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden'; btnClose.focus();
    };
    const close = () => {
      lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = ''; img.removeAttribute('src'); lastFocus?.focus();
    };
    const step = (d) => { const n = galleries[current].length; index = (index + d + n) % n; show(); };

    $$('[data-open-gallery]').forEach((el) => el.addEventListener('click', () => open(el.dataset.openGallery)));
    btnClose.addEventListener('click', close);
    btnPrev.addEventListener('click', () => step(-1));
    btnNext.addEventListener('click', () => step(1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'Tab') { // piège du focus dans la visionneuse
        const f = [btnClose, btnPrev, btnNext].filter((b) => !b.hidden);
        const i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
  }

  /* ---------- Fiches de veille (données dans js/veille.js) ---------- */
  function initWatchFeed() {
    const feed = $('#feed');
    const data = Array.isArray(window.VEILLE) ? window.VEILLE : [];
    if (!feed || !data.length) return;
    const fmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    const safeUrl = (u) => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : null; } catch { return null; } };
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

    feed.replaceChildren();
    [...data].sort((a, b) => String(b.date).localeCompare(String(a.date))).forEach((f) => {
      const art = el('article', 'entry');
      const meta = el('div', 'entry__meta');
      const d = new Date(f.date);
      const time = el('time', null, isNaN(d) ? f.date : fmt.format(d)); time.dateTime = f.date || '';
      meta.append(time);
      if (f.axe) meta.append(el('span', 'badge badge--cyan', f.axe));
      art.append(meta, el('h4', null, f.titre || 'Sans titre'));
      const dl = el('dl');
      [['Résumé', f.resume], ['Analyse', f.analyse], ['Conséquences', f.consequences]].forEach(([k, v]) => {
        if (!v) return; dl.append(el('dt', null, k), el('dd', null, v));
      });
      const url = safeUrl(f.lien);
      if (f.source) {
        const dd = el('dd');
        if (url) { const a = el('a', null, f.source); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; dd.append(a); }
        else dd.textContent = f.source;
        dl.append(el('dt', null, 'Source'), dd);
      }
      art.append(dl);
      feed.append(art);
    });
  }

  /* ---------- Année du pied de page ---------- */
  function initYear() { const y = $('#year'); if (y) y.textContent = String(new Date().getFullYear()); }

  document.addEventListener('DOMContentLoaded', () => {
    initScrollUI(); initMenu(); initScrollSpy(); initReveal(); initTyping();
    initSkillFilter(); initCopy(); initMailMenu(); initLightbox(); initWatchFeed(); initYear();
  });
})();
