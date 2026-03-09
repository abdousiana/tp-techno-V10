/* ═══════════════════════════════════════════════════════════
   script.js — Les Deux Guerres Mondiales (multi-page)
   Modules :
     1. Constantes & état
     2. Système de navigation entre pages
     3. UI : dots, flèches, nav active
     4. Callbacks d'entrée de page
     5. Compteurs animés
     6. Animations de révélation
     7. Onglets de chronologie
     8. Particules du hero
     9. Effet tilt sur les cartes batailles
    10. Ripple au clic
    11. Clavier
    12. Molette / trackpad
    13. Touch / swipe
    14. Initialisation
═══════════════════════════════════════════════════════════ */

'use strict';

/* ───────────────────────────────────────────────────────
   1. CONSTANTES & ÉTAT GLOBAL
─────────────────────────────────────────────────────── */
const pages   = [...document.querySelectorAll('.page')];
const navBtns = [...document.querySelectorAll('.nav-btn')];
const dotsEl  = document.getElementById('dots');
const arrowUp = document.getElementById('arrow-up');
const arrowDn = document.getElementById('arrow-down');
const TOTAL   = pages.length;

let current   = 0;   // index de la page visible
let animating = false; // verrou pendant les transitions

/* ───────────────────────────────────────────────────────
   2. SYSTÈME DE NAVIGATION
─────────────────────────────────────────────────────── */

/**
 * Navigue vers la page [idx].
 * @param {number}  idx  - index cible
 * @param {string|null} dir - 'up' | 'down' | null (auto)
 */
function goTo(idx, dir = null) {
  if (animating)                        return;
  if (idx === current)                  return;
  if (idx < 0 || idx >= TOTAL)         return;

  animating = true;

  const direction = dir ?? (idx > current ? 'up' : 'down');
  const prev      = current;
  current         = idx;

  // ── Sortie de l'ancienne page ──────────────────────
  pages[prev].classList.add(direction === 'up' ? 'exit-up' : 'exit-down');
  pages[prev].classList.remove('active');

  // ── Préparation de la nouvelle page ────────────────
  pages[current].classList.add(direction === 'up' ? 'enter-up' : 'enter-down');

  // Forcer un reflow pour que la classe CSS soit prise en compte
  void pages[current].offsetHeight;

  // Déclencher la transition CSS
  requestAnimationFrame(() => {
    pages[current].classList.remove('enter-up', 'enter-down');
    pages[current].classList.add('active');
  });

  // ── Nettoyage après la transition ──────────────────
  setTimeout(() => {
    pages[prev].classList.remove('exit-up', 'exit-down');
    animating = false;
    onPageEnter(current);
  }, 580); // durée synchronisée avec CSS transition (.55s + marge)

  updateUI();
}

/* ───────────────────────────────────────────────────────
   3. UI : DOTS, FLÈCHES, NAV ACTIVE
─────────────────────────────────────────────────────── */

// Créer les points latéraux dynamiquement
function buildDots() {
  pages.forEach((_, i) => {
    const d = document.createElement('div');
    d.className = 'dot' + (i === 0 ? ' active' : '');
    d.title     = navBtns[i]?.textContent || `Page ${i + 1}`;
    d.addEventListener('click', () => goTo(i));
    dotsEl.appendChild(d);
  });
}

const dots = () => [...dotsEl.querySelectorAll('.dot')];

// Synchroniser tous les indicateurs visuels avec `current`
function updateUI() {
  // Boutons de navigation
  navBtns.forEach((btn, i) => btn.classList.toggle('active', i === current));

  // Points
  dots().forEach((d, i) => d.classList.toggle('active', i === current));

  // Flèches : masquer si première / dernière page
  arrowUp.classList.toggle('hidden', current === 0);
  arrowDn.classList.toggle('hidden', current === TOTAL - 1);
}

/* ───────────────────────────────────────────────────────
   4. CALLBACKS D'ENTRÉE DE PAGE
   Déclenche animations après chaque changement de page
─────────────────────────────────────────────────────── */
function onPageEnter(idx) {
  const page = pages[idx];

  // 4a. Révélations (rev, rev-l, rev-r)
  triggerReveals(page);

  // 4b. Compteurs
  page.querySelectorAll('[data-target]').forEach(animateCounter);

  // 4c. Barres de statistiques (animation différée et échelonnée)
  page.querySelectorAll('.s-fill').forEach((el, i) => {
    setTimeout(() => el.classList.add('go'), 200 + i * 80);
  });

  // 4d. Barres du graphique (échelonnées)
  page.querySelectorAll('.b-fill').forEach((el, i) => {
    setTimeout(() => el.classList.add('go'), 150 + i * 110);
  });

  // 4e. Donuts SVG
  page.querySelectorAll('.donut-ring').forEach((el, i) => {
    setTimeout(() => el.classList.add('go'), 300 + i * 200);
  });
}

/* ───────────────────────────────────────────────────────
   5. COMPTEURS ANIMÉS
─────────────────────────────────────────────────────── */

/**
 * Anime un élément de 0 jusqu'à data-target.
 * Protection contre la double animation via el._counted.
 */
function animateCounter(el) {
  if (el._counted) return;
  el._counted = true;

  const target   = parseInt(el.dataset.target, 10);
  const suffix   = el.dataset.suffix || '';
  const duration = 2000; // ms

  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(easeOutCubic(progress) * target).toLocaleString('fr-FR') + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* ───────────────────────────────────────────────────────
   6. RÉVÉLATIONS AU SCROLL / ENTRÉE DE PAGE
─────────────────────────────────────────────────────── */

/**
 * Active la classe .show sur les éléments .rev / .rev-l / .rev-r
 * en respectant les délais définis via data-delay.
 */
function triggerReveals(container) {
  container.querySelectorAll('.rev, .rev-l, .rev-r').forEach((el, i) => {
    const dataDelay = parseFloat(el.dataset.delay || 0) * 1000;
    const indexDelay = i * 55; // décalage progressif
    setTimeout(() => el.classList.add('show'), dataDelay + indexDelay);
  });
}

/* ───────────────────────────────────────────────────────
   7. ONGLETS CHRONOLOGIE (WWI / WWII)
─────────────────────────────────────────────────────── */
function initTimelineTabs() {
  document.addEventListener('click', e => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;

    const war    = btn.dataset.war;
    const parent = btn.closest('.page-inner') || document;

    // Désactiver tous les boutons de la même page
    parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // Masquer toutes les pistes et afficher la bonne
    document.querySelectorAll('.timeline-track').forEach(t => t.classList.remove('active'));
    const track = document.getElementById(war + '-track');
    if (track) track.classList.add('active');
  });
}

/* ───────────────────────────────────────────────────────
   8. PARTICULES FLOTTANTES (hero, page 1)
─────────────────────────────────────────────────────── */
function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;

  const COUNT = 38;

  for (let i = 0; i < COUNT; i++) {
    const p    = document.createElement('div');
    p.className = 'particle';

    const size = 1 + Math.random() * 2.2;

    p.style.cssText = [
      `left:${Math.random() * 100}%`,
      `width:${size}px`,
      `height:${size}px`,
      `animation-duration:${6 + Math.random() * 10}s`,
      `animation-delay:${Math.random() * 9}s`,
    ].join(';');

    container.appendChild(p);
  }
}

/* ───────────────────────────────────────────────────────
   9. EFFET TILT SUR LES CARTES BATAILLES
─────────────────────────────────────────────────────── */
function initCardTilt() {
  document.querySelectorAll('.battle-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const dx   = (e.clientX - rect.left  - rect.width  / 2) / (rect.width  / 2);
      const dy   = (e.clientY - rect.top   - rect.height / 2) / (rect.height / 2);
      card.style.transform = `translateY(-6px) perspective(600px) rotateX(${-dy * 4}deg) rotateY(${dx * 4}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ───────────────────────────────────────────────────────
   10. RIPPLE AU CLIC (effet "impact de balle")
─────────────────────────────────────────────────────── */
function initClickRipple() {
  // Injecter l'animation une seule fois
  const style = document.createElement('style');
  style.textContent = `
    @keyframes ripple-out {
      0%   { transform: translate(-50%,-50%) scale(1);  opacity: .8; }
      100% { transform: translate(-50%,-50%) scale(14); opacity: 0;  }
    }
  `;
  document.head.appendChild(style);

  document.addEventListener('click', e => {
    // Ignorer les clics sur nav / boutons
    if (e.target.closest('nav, button, .tab-btn')) return;

    const ripple = document.createElement('div');
    ripple.style.cssText = [
      'position:fixed',
      `left:${e.clientX}px`,
      `top:${e.clientY}px`,
      'width:5px', 'height:5px',
      'border-radius:50%',
      'background:rgba(139,26,26,.7)',
      'transform:translate(-50%,-50%)',
      'pointer-events:none',
      'z-index:99999',
      'animation:ripple-out .5s ease-out forwards',
    ].join(';');

    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 550);
  });
}

/* ───────────────────────────────────────────────────────
   11. NAVIGATION CLAVIER
─────────────────────────────────────────────────────── */
function initKeyboard() {
  document.addEventListener('keydown', e => {
    switch (e.key) {
      case 'ArrowDown':
      case 'PageDown':  goTo(current + 1); break;
      case 'ArrowUp':
      case 'PageUp':    goTo(current - 1); break;
      case 'Home':      goTo(0);           break;
      case 'End':       goTo(TOTAL - 1);   break;
    }
  });
}

/* ───────────────────────────────────────────────────────
   12. NAVIGATION À LA MOLETTE / TRACKPAD
─────────────────────────────────────────────────────── */
function initWheel() {
  let wheelLock = false;

  window.addEventListener('wheel', e => {
    // Laisser la chronologie défiler horizontalement
    if (e.target.closest('.timeline-scroll')) return;

    if (wheelLock) return;
    wheelLock = true;
    setTimeout(() => { wheelLock = false; }, 900);

    if (e.deltaY > 30)  goTo(current + 1);
    if (e.deltaY < -30) goTo(current - 1);
  }, { passive: true });
}

/* ───────────────────────────────────────────────────────
   13. NAVIGATION TACTILE (SWIPE)
─────────────────────────────────────────────────────── */
function initTouch() {
  let startY = null;

  document.addEventListener('touchstart', e => {
    startY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchend', e => {
    if (startY === null) return;
    const dy = startY - e.changedTouches[0].clientY;
    if (Math.abs(dy) > 50) {
      dy > 0 ? goTo(current + 1) : goTo(current - 1);
    }
    startY = null;
  });
}

/* ───────────────────────────────────────────────────────
   14. INITIALISATION
─────────────────────────────────────────────────────── */
(function init() {
  // Construire les points
  buildDots();

  // Wiring des boutons de navigation
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => goTo(parseInt(btn.dataset.page, 10)));
  });

  // Flèches
  arrowUp.addEventListener('click', () => goTo(current - 1));
  arrowDn.addEventListener('click', () => goTo(current + 1));

  // Initialiser tous les modules
  initParticles();
  initTimelineTabs();
  initCardTilt();
  initClickRipple();
  initKeyboard();
  initWheel();
  initTouch();

  // État initial de l'UI
  updateUI();

  // Déclencher les animations de la page 1 (hero)
  // Les compteurs hero sont lancés via l'animation CSS (fade-in)
  // On les déclenche manuellement après délai
  setTimeout(() => {
    pages[0].querySelectorAll('[data-target]').forEach(animateCounter);
  }, 2100);

  // Déclencher les révélations pour toutes les pages déjà
  // partiellement visibles au départ (page 0)
  onPageEnter(0);
})();
