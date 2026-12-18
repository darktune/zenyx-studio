import { FoleyEngine } from './core-engine/audio-foley.js';
import { ExperienceController } from './core-engine/xray-mode.js';

/* ==========================================================================
   0. CORE ENGINE & FOLEY SOUND
   ========================================================================== */
const foley = new FoleyEngine();
const exp = new ExperienceController({
  totalArtifacts: 111,
  foley,
  onXRayChange: (on) => {
    const xb = document.getElementById('btn-caliper-xray');
    if (xb) {
      xb.classList.toggle('active', on);
      xb.textContent = `[ SEAM GRID [X]: ${on ? 'ON' : 'OFF'} ]`;
    }
  },
  onProgressChange: () => {}
});

document.getElementById('btn-caliper-xray')?.addEventListener('click', () => exp.toggleXRay());
const specProofBox = document.getElementById('spec-proof-box');
if (specProofBox) {
  const openProof = () => {
    const imgEl = document.getElementById('spec-proof-img');
    const descEl = document.getElementById('spec-proof-desc');
    if (imgEl?.src) openLightbox(imgEl.src, descEl?.textContent || 'On-Set Tour Photo Proof', 'PRODUCTION PROOF');
  };
  specProofBox.addEventListener('click', openProof);
  specProofBox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openProof();
    }
  });
}

const btnSound = document.getElementById('btn-sound');
if (btnSound) {
  btnSound.addEventListener('click', () => {
    const on = foley.toggle();
    btnSound.classList.toggle('active', on);
    btnSound.textContent = `[ SOUND: ${on ? 'ON 432Hz' : 'OFF'} ]`;
  });
}

/* ==========================================================================
   1. RETRACTABLE NAVIGATION BAR (UP/DOWN MOTION ON SCROLL)
   ========================================================================== */
const navBar = document.getElementById('atelier-nav');
let lastScrollY = window.scrollY;

window.addEventListener('scroll', () => {
  const currentScrollY = window.scrollY;
  if (!navBar) return;

  if (currentScrollY > 90) {
    navBar.classList.add('nav-elevated');
  } else {
    navBar.classList.remove('nav-elevated');
  }

  if (currentScrollY > lastScrollY && currentScrollY > 120) {
    // Scrolling down -> hide navbar
    navBar.classList.add('nav-hidden');
    closeThemeMenu();
  } else if (currentScrollY < lastScrollY) {
    // Scrolling up -> reveal navbar
    navBar.classList.remove('nav-hidden');
  }
  lastScrollY = currentScrollY;
}, { passive: true });

// Reveal on top-edge hover
window.addEventListener('mousemove', (e) => {
  if (e.clientY <= 24 && navBar) {
    navBar.classList.remove('nav-hidden');
  }
});

/* ==========================================================================
   2. MATERIAL THEMES SWITCHER (MUSLIN, PITCH BLACK, VINTAGE OLIVE)
   ========================================================================== */
const btnTheme = document.getElementById('btn-theme');
const themeMenu = document.getElementById('theme-menu');
const themeLabel = document.getElementById('theme-label');

const THEME_NAMES = {
  muslin: 'MUSLIN ▾',
  pitch: 'PITCH ▾',
  olive: 'OLIVE ▾'
};

function toggleThemeMenu() {
  if (!themeMenu) return;
  const isHidden = themeMenu.hidden;
  themeMenu.hidden = !isHidden;
  foley.click(950);
}

function closeThemeMenu() {
  if (themeMenu) themeMenu.hidden = true;
}

if (btnTheme) {
  btnTheme.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleThemeMenu();
  });
}

document.addEventListener('click', (e) => {
  if (themeMenu && !themeMenu.contains(e.target) && e.target !== btnTheme) {
    closeThemeMenu();
  }
});

document.querySelectorAll('.theme-opt').forEach((btn) => {
  btn.addEventListener('click', () => {
    const theme = btn.dataset.setTheme;
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('.theme-opt').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    if (themeLabel) themeLabel.textContent = THEME_NAMES[theme] || 'THEME ▾';
    closeThemeMenu();
    foley.click(1250);
  });
});

/* ==========================================================================
   2B. DEDICATED 2D CAD BLUEPRINT SLATE (CYANOTYPE ARCHITECTURAL MODE)
   ========================================================================== */
const btnBlueprintSlate = document.getElementById('btn-blueprint-slate');
const bpSlateLabel = document.getElementById('bp-slate-label');
let blueprintSlateActive = false;

function toggleBlueprintSlate(force) {
  blueprintSlateActive = typeof force === 'boolean' ? force : !blueprintSlateActive;
  if (blueprintSlateActive) {
    document.documentElement.setAttribute('data-cad-slate', 'blueprint');
    btnBlueprintSlate?.classList.add('active');
    if (bpSlateLabel) bpSlateLabel.textContent = 'BLUEPRINT: ON';
    foley.tick(1600, 0.1);
  } else {
    document.documentElement.removeAttribute('data-cad-slate');
    btnBlueprintSlate?.classList.remove('active');
    if (bpSlateLabel) bpSlateLabel.textContent = 'BLUEPRINT MODE';
    foley.tick(900, 0.08);
  }
}

if (btnBlueprintSlate) {
  btnBlueprintSlate.addEventListener('click', () => toggleBlueprintSlate());
}

// Scroll spy for Toby Gryd nav links
const navSections = [
  { id: 'hero-curtain', href: '#hero-curtain' },
  { id: 'caliper-section', href: '#caliper-section' },
  { id: 'turntable-3d', href: '#turntable-3d' },
  { id: 'master-vault', href: '#master-vault' }
];

function updateActiveNavLink() {
  const scrollPos = window.scrollY + 200;
  for (let i = navSections.length - 1; i >= 0; i--) {
    const sec = document.getElementById(navSections[i].id);
    if (sec && sec.offsetTop <= scrollPos) {
      document.querySelectorAll('.toby-link').forEach((l) => {
        l.classList.toggle('active', l.getAttribute('href') === navSections[i].href);
      });
      break;
    }
  }
}
window.addEventListener('scroll', updateActiveNavLink, { passive: true });

/* ==========================================================================
   3. 8X LINEN LOUPE TOOL
   ========================================================================== */
let loupeActive = false;
const loupeEl = document.getElementById('linen-loupe');
const loupeInner = document.getElementById('loupe-inner');
const btnLoupe = document.getElementById('btn-loupe');

function toggleLoupe(force) {
  loupeActive = typeof force === 'boolean' ? force : !loupeActive;
  if (loupeEl) loupeEl.classList.toggle('active', loupeActive);
  if (btnLoupe) {
    btnLoupe.classList.toggle('active', loupeActive);
    btnLoupe.textContent = `[ LOUPE 8X: ${loupeActive ? 'ON' : 'OFF'} ]`;
  }
  if (loupeActive) foley.tick(2200, 0.07);
}

if (btnLoupe) btnLoupe.addEventListener('click', () => toggleLoupe());
window.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  if (e.key.toLowerCase() === 'l') toggleLoupe();
});

let lastMouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
window.addEventListener('pointermove', (e) => {
  lastMouse = { x: e.clientX, y: e.clientY };
  if (loupeActive && loupeEl && loupeInner) {
    loupeEl.style.left = `${e.clientX}px`;
    loupeEl.style.top = `${e.clientY}px`;
    const target = document.elementFromPoint(e.clientX, e.clientY);
    if (target && target.tagName === 'IMG') {
      const rect = target.getBoundingClientRect();
      const relX = ((e.clientX - rect.left) / rect.width) * 100;
      const relY = ((e.clientY - rect.top) / rect.height) * 100;
      loupeInner.style.backgroundImage = `url(${target.src})`;
      loupeInner.style.backgroundSize = `${rect.width * 3.2}px ${rect.height * 3.2}px`;
      loupeInner.style.backgroundPosition = `${relX}% ${relY}%`;
    }
  }
});

/* ==========================================================================
   3B. HERO FLAGSHIP CAPSULE STAGE & LAGOS ATELIER TELEMETRY
   ========================================================================== */
const HERO_CAPSULES = [
  {
    lot: 'LOT #01 // QING MADI TOUR WARDROBE',
    title: 'Qing Madi KFMD Anime Tracksuit',
    desc: 'Custom cut-and-sew colorblocked tracksuit with comic-panel Japanese sleeve prints, worn by Qing Madi on her international tour private flight.',
    realImg: './assets/images/qing_madi_tracksuit_1.jpg',
    cadImg: './assets/images/qing_madi_merch_3.png',
    realAlt: 'Qing Madi Jet Tracksuit Fitting',
    cadAlt: 'Qing Madi KFMD Flat CAD Spec',
    realBadge: 'REALITY // PRIVATE JET FITTING',
    cadBadge: 'TECHNICAL CAD // FLAT SPEC SHEET',
    fabric: '480 GSM Cotton Heavy Fleece',
    client: 'Qing Madi (Columbia / Sony)',
    status: 'PRODUCED & ARCHIVED',
    caliperTarget: 'caliper-section'
  },
  {
    lot: 'LOT #02 // PRODUCER LONDON WARDROBE',
    title: 'Producer London "GO CRAZY" Moto Pant',
    desc: 'Heavy articulated calfskin trousers engineered with silver cross studs, gothic rivets, and ergonomic knee cuts for Rema producer London.',
    realImg: './assets/images/london_leather_pant_front.jpg',
    cadImg: './assets/images/GO_CRAZY_London_1.jpg',
    realAlt: 'Producer London Leather Pant Front',
    cadAlt: 'London Moto Leather CAD Plate',
    realBadge: 'REALITY // STUDIO FITTING',
    cadBadge: 'TECHNICAL CAD // LEATHER MOTO SPEC',
    fabric: 'Full-Grain Calfskin & Silver Hardware',
    client: 'London (Rema / Mavin Producer)',
    status: 'PRODUCED & WORN',
    caliperTarget: 'caliper-section'
  },
  {
    lot: 'LOT #03 // STREETWEAR FLEET ARCHIVE',
    title: 'BLEEST G-Wagon 10-Model Fleet Hoodie',
    desc: '10-model fleet campaign styled over matte-black Mercedes G-Wagon, showcasing heavyweight rhinestone crystal typography hoodies.',
    realImg: './assets/images/bleest_gwagon_campaign_crew.jpg',
    cadImg: './assets/images/bleest_gwagon_trio.jpg',
    realAlt: 'BLEEST G-Wagon Campaign Crew',
    cadAlt: 'BLEEST Rhinestone Hoodie Spec',
    realBadge: 'REALITY // 10-MODEL ON-SET FLEET',
    cadBadge: 'EDITORIAL CAD // HOOD DETAIL SPEC',
    fabric: '500 GSM Brushed Loopback Cotton',
    client: 'BLEEST Clothing Line',
    status: 'PRODUCED & DROPPED',
    caliperTarget: 'caliper-section'
  },
  {
    lot: 'LOT #04 // CUT & SEW CAPSULE',
    title: 'JSTR "Lost In Your Love" Tracksuit',
    desc: 'Signature asymmetric two-tone track jacket and pant with custom Japanese calligraphy tape, screen-printed slogans, and contrast topstitching.',
    realImg: './assets/images/jstr_tracksuit_1.jpg',
    cadImg: './assets/images/zenyx_studio_1761896184_3755379837578532894_58038908946.jpg',
    realAlt: 'JSTR Dual Studio Lookbook',
    cadAlt: 'JSTR Tracksuit Pattern CAD',
    realBadge: 'REALITY // RED ROOM STUDIO EDITORIAL',
    cadBadge: 'TECHNICAL CAD // FLAT PATTERN BLUEPRINT',
    fabric: 'Heavy Poly-Cotton Track Blend (380 GSM)',
    client: 'JSTR Streetwear',
    status: 'PRODUCED & DROPPED',
    caliperTarget: 'caliper-section'
  },
  {
    lot: 'LOT #05 // ZENYX MAINLINE ARCHIVE',
    title: 'Tactical Bomber & Skull Gloves (Zenyx Star)',
    desc: 'Heavy industrial flight satin bomber with articulated shoulder gussets and official Zenyx 4-point chrome star emblem with bone motorcycle gloves.',
    realImg: './assets/images/1794453723671.jpeg',
    cadImg: './assets/images/zenyx_studio_1788583013_3979243447811897150_58038908946.jpg',
    realAlt: 'Tactical Bomber with Zenyx Star Emblem',
    cadAlt: 'Zenyx Hardware & Pattern Spec Sheet',
    realBadge: 'REALITY // ATELIER CAMPAIGN',
    cadBadge: 'TECHNICAL CAD // EMBLEM & HARDWARE SPEC',
    fabric: 'High-Density Flight Nylon & YKK Zips',
    client: 'Zenyx Studio Mainline',
    status: 'PRODUCED & ARCHIVED',
    caliperTarget: 'caliper-section'
  }
];

let currentCapsuleIdx = 0;
let currentCapsuleMode = 'real';
let capsuleTimer = null;

const stageImg = document.getElementById('stage-img');
const stageLot = document.getElementById('stage-lot');
const stageTitle = document.getElementById('stage-title');
const stageDesc = document.getElementById('stage-desc');
const stageFabric = document.getElementById('stage-fabric');
const stageClient = document.getElementById('stage-client');
const stageStatus = document.getElementById('stage-status');
const stageBadgeText = document.getElementById('stage-badge-text');
const stageFlipBtn = document.getElementById('stage-flip-btn');
const stageFlipText = document.getElementById('stage-flip-text');
const stageTabs = document.querySelectorAll('.capsule-tab');
const stageDots = document.querySelectorAll('#stage-dots .dot');
const stagePrev = document.getElementById('stage-prev');
const stageNext = document.getElementById('stage-next');
const heroStageEl = document.getElementById('hero-capsule-stage');

function updateStage(idx, mode = 'real') {
  currentCapsuleIdx = (idx + HERO_CAPSULES.length) % HERO_CAPSULES.length;
  currentCapsuleMode = mode;
  const item = HERO_CAPSULES[currentCapsuleIdx];
  if (!item || !stageImg) return;

  stageImg.style.opacity = '0.35';
  setTimeout(() => {
    if (currentCapsuleMode === 'real') {
      stageImg.src = item.realImg;
      stageImg.alt = item.realAlt;
      if (stageBadgeText) stageBadgeText.textContent = item.realBadge;
      if (stageFlipText) stageFlipText.textContent = 'SEE 2D SKETCH';
    } else {
      stageImg.src = item.cadImg;
      stageImg.alt = item.cadAlt;
      if (stageBadgeText) stageBadgeText.textContent = item.cadBadge;
      if (stageFlipText) stageFlipText.textContent = 'SEE REAL PHOTO';
    }
    stageImg.style.opacity = '1';
  }, 100);

  if (stageLot) stageLot.textContent = item.lot;
  if (stageTitle) stageTitle.textContent = item.title;
  if (stageDesc) stageDesc.textContent = item.desc;
  if (stageFabric) stageFabric.textContent = item.fabric;
  if (stageClient) stageClient.textContent = item.client;
  if (stageStatus) stageStatus.textContent = item.status;

  stageTabs.forEach((tab, i) => {
    const isActive = i === currentCapsuleIdx;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });

  stageDots.forEach((dot, i) => {
    dot.classList.toggle('active', i === currentCapsuleIdx);
  });
}

function startCapsuleTimer() {
  stopCapsuleTimer();
  capsuleTimer = setInterval(() => {
    updateStage(currentCapsuleIdx + 1, 'real');
  }, 7500);
}

function stopCapsuleTimer() {
  if (capsuleTimer) {
    clearInterval(capsuleTimer);
    capsuleTimer = null;
  }
}

if (stageFlipBtn) {
  stageFlipBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const nextMode = currentCapsuleMode === 'real' ? 'cad' : 'real';
    updateStage(currentCapsuleIdx, nextMode);
    foley.click(1300);
    stopCapsuleTimer();
  });
}

stageTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const idx = parseInt(tab.dataset.capsule, 10);
    updateStage(idx, 'real');
    foley.click(1050);
    stopCapsuleTimer();
  });
});

stageDots.forEach((dot) => {
  dot.addEventListener('click', () => {
    const idx = parseInt(dot.dataset.index, 10);
    updateStage(idx, 'real');
    foley.click(1050);
    stopCapsuleTimer();
  });
});

if (stagePrev) {
  stagePrev.addEventListener('click', () => {
    updateStage(currentCapsuleIdx - 1, 'real');
    foley.click(980);
    stopCapsuleTimer();
  });
}

if (stageNext) {
  stageNext.addEventListener('click', () => {
    updateStage(currentCapsuleIdx + 1, 'real');
    foley.click(980);
    stopCapsuleTimer();
  });
}

if (heroStageEl) {
  heroStageEl.addEventListener('mouseenter', stopCapsuleTimer);
  heroStageEl.addEventListener('mouseleave', startCapsuleTimer);
}

// Initial stage setup
updateStage(0, 'real');
startCapsuleTimer();

// Lagos Real-time Clock
function updateLagosClock() {
  const clockEl = document.getElementById('lagos-clock');
  if (!clockEl) return;
  const now = new Date();
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const lagosTime = new Date(utc + (3600000 * 1));
  const timeStr = lagosTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
  clockEl.textContent = `WAT ${timeStr}`;
}
setInterval(updateLagosClock, 1000);
updateLagosClock();

/* ==========================================================================
   4. 0-3s HOOK: INTERACTIVE VERLET CLOTH CANVAS
   ========================================================================== */
const canvas = document.getElementById('cloth-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;
let cw = 0, ch = 0;
const cols = 32, rows = 16;
let points = [];

function initCloth() {
  if (!canvas) return;
  cw = canvas.width = window.innerWidth;
  ch = canvas.height = window.innerHeight;
  points = [];
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= cols; x++) {
      const px = (x / cols) * cw;
      const py = (y / rows) * ch;
      points.push({ x: px, y: py, ox: px, oy: py, vx: 0, vy: 0 });
    }
  }
}
initCloth();
window.addEventListener('resize', initCloth);

function renderCloth() {
  if (!ctx) return;
  ctx.clearRect(0, 0, cw, ch);

  const theme = document.documentElement.getAttribute('data-theme') || 'muslin';
  const grad = ctx.createRadialGradient(
    lastMouse.x, lastMouse.y, 15,
    lastMouse.x, lastMouse.y, Math.max(cw, ch) * 0.45
  );

  if (theme === 'blueprint') {
    grad.addColorStop(0, 'rgba(0, 245, 255, 0.22)');
    grad.addColorStop(0.5, 'rgba(14, 29, 47, 0.2)');
    grad.addColorStop(1, 'rgba(9, 19, 31, 0)');
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.22)';
  } else if (theme === 'pitch') {
    grad.addColorStop(0, 'rgba(229, 0, 0, 0.25)');
    grad.addColorStop(0.5, 'rgba(20, 20, 25, 0.1)');
    grad.addColorStop(1, 'rgba(5, 5, 5, 0)');
    ctx.strokeStyle = 'rgba(244, 241, 234, 0.08)';
  } else if (theme === 'olive') {
    grad.addColorStop(0, 'rgba(212, 163, 89, 0.2)');
    grad.addColorStop(0.5, 'rgba(30, 34, 27, 0.2)');
    grad.addColorStop(1, 'rgba(20, 23, 18, 0)');
    ctx.strokeStyle = 'rgba(232, 228, 216, 0.09)';
  } else {
    // Muslin
    grad.addColorStop(0, 'rgba(158, 27, 27, 0.12)');
    grad.addColorStop(0.4, 'rgba(242, 236, 225, 0.35)');
    grad.addColorStop(1, 'rgba(250, 247, 242, 0)');
    ctx.strokeStyle = 'rgba(20, 18, 16, 0.08)';
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, cw, ch);

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const dx = p.x - lastMouse.x;
    const dy = p.y - lastMouse.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 170) {
      const force = (1 - dist / 170) * 2.2;
      p.vx += (dx / (dist || 1)) * force;
      p.vy += (dy / (dist || 1)) * force;
    }
    p.vx += (p.ox - p.x) * 0.065;
    p.vy += (p.oy - p.y) * 0.065;
    p.vx *= 0.86;
    p.vy *= 0.86;
    p.x += p.vx;
    p.y += p.vy;
  }

  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= cols; x++) {
      const idx = y * (cols + 1) + x;
      const p = points[idx];
      if (x < cols) {
        const right = points[idx + 1];
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(right.x, right.y);
      }
      if (y < rows) {
        const down = points[idx + cols + 1];
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(down.x, down.y);
      }
    }
  }
  ctx.stroke();

  requestAnimationFrame(renderCloth);
}
requestAnimationFrame(renderCloth);

/* ==========================================================================
   5. WOVEN CARE TAG RITUAL & PEEKING ARTIFACTS
   ========================================================================== */
const careTag = document.getElementById('care-tag');
const pullFill = document.getElementById('pull-fill');
let tagDragging = false;
let tagStartY = 0;

function unsealAtelier() {
  foley.init();
  if (btnSound) {
    btnSound.classList.add('active');
    btnSound.textContent = '[ SOUND: ON 432Hz ]';
  }
  foley.tick(1400, 0.12);
  (document.getElementById('caliper-section') || document.getElementById('cad-to-reality'))?.scrollIntoView({ behavior: 'smooth' });
}

if (careTag) {
  careTag.addEventListener('pointerdown', (e) => {
    tagDragging = true;
    tagStartY = e.clientY;
    careTag.setPointerCapture(e.pointerId);
  });

  careTag.addEventListener('pointermove', (e) => {
    if (!tagDragging) return;
    const dy = Math.max(0, Math.min(90, e.clientY - tagStartY));
    careTag.style.transform = `translateY(${dy}px) rotate(${dy * 0.06}deg)`;
    if (pullFill) pullFill.style.width = `${Math.min(100, 15 + (dy / 65) * 85)}%`;
    if (dy >= 60) {
      tagDragging = false;
      careTag.style.transform = '';
      unsealAtelier();
    }
  });

  careTag.addEventListener('pointerup', () => {
    if (!tagDragging) return;
    tagDragging = false;
    careTag.style.transform = '';
    if (pullFill) pullFill.style.width = '15%';
    unsealAtelier();
  });
}

document.querySelectorAll('.peeking-artifact').forEach((el) => {
  el.addEventListener('click', () => {
    foley.click(1100);
    (document.getElementById('caliper-section') || document.getElementById('cad-to-reality'))?.scrollIntoView({ behavior: 'smooth' });
  });
});

/* ==========================================================================
   6. ZENYX HARDWARE ANATOMY & CAPSULE LOOK ARCHITECT
   ========================================================================== */
const ANATOMY_PLATES = [
  {
    key: 'vivet-bomber',
    shortLabel: 'Vivet Bomber',
    lotPill: 'PLATE #ZNX-01 // CAST HARDWARE OUTERWEAR',
    code: 'PLATE #01 // VIVET OUTERWEAR',
    badge: 'HARDWARE CUTOUT',
    title: 'Vivet Fur-Trim Cast Sigil Bomber',
    desc: 'Cropped heavyweight washed canvas bomber anchored by six bespoke cast metal sigil clasps down the center front, framed with sculpted faux-Mongolian fur collar and storm cuffs.',
    img: './assets/images/zenyx_studio_1789541498_3987284023027317586_58038908946.jpg',
    silhouette: 'Boxy Cropped Drop-Shoulder',
    fabric: 'Washed Heavy Canvas + Brushed Fur Trim',
    hardware: '6x Cast Alloy Sigil Clasps + Dome Waist Rivets',
    provenance: 'Zenyx Studio Archive // Lagos',
    builderUpperIdx: 0,
    pins: [
      { id: '01', x: 51, y: 17, label: 'Mongolian Fur Collar', detail: 'High-pile matte black brushed fur collar stitched to reinforced canvas yoke.' },
      { id: '02', x: 50, y: 37, label: '6x Cast Sigil Clasps', detail: 'Skeletal gothic hook-and-bar metal closures replacing exposed tooth zippers.' },
      { id: '03', x: 44, y: 56, label: 'Stud-Locked Rib Hem', detail: '2x2 heavyweight cotton rib waistband secured with twin dome alloy studs.' },
      { id: '04', x: 72, y: 65, label: 'Fur Storm Cuffs', detail: 'Articulated dropped sleeves terminating in matching shaggy brushed-fur cuffs.' }
    ]
  },
  {
    key: 'rust-denim',
    shortLabel: 'Rust Denim',
    lotPill: 'PLATE #ZNX-02 // SASHIKO & BUCKLE DENIM',
    code: 'PLATE #02 // DISTRESSED SELVEDGE',
    badge: 'DENIM HARDWARE',
    title: 'Rust-Wash Triple-Buckle Baggy Denim',
    desc: 'Oxidized rust-tinted wide-leg denim engineered with triple metal strap buckles across the fly, raw-edge monochrome collage patches, and hand-darned sashiko whiskering.',
    img: './assets/images/zenyx_studio_1785937969_3957055943046338100_58038908946.jpg',
    silhouette: 'Oversized Wide-Leg Puddle Drape',
    fabric: '14oz Oxidized Rust-Wash Selvedge Twill',
    hardware: 'Triple-Strap Metal Fly Buckles + Studded Outseam',
    provenance: 'Zenyx Studio Denim Lab // Lagos',
    builderLowerIdx: 1,
    pins: [
      { id: '01', x: 50, y: 24, label: 'Triple Buckle Fly', detail: 'Stacked industrial metal strap clasps mounted onto raw frayed denim fly.' },
      { id: '02', x: 35, y: 48, label: 'Monochrome Collage Patch', detail: 'Raw-edge halftone graphic patches anchored with irregular darning runs.' },
      { id: '03', x: 63, y: 52, label: 'Sashiko Knee Repair', detail: 'Horizontal distressed abrasion reinforced with contrast sashiko thread tracks.' },
      { id: '04', x: 71, y: 67, label: 'Studded Side Seam', detail: 'Alternating matte dome studs running along outer leg down to raw drag hem.' }
    ]
  },
  {
    key: 'runway-suit',
    shortLabel: 'Runway Jacket',
    lotPill: 'PLATE #ZNX-03 // VECTOR DART TAILORING',
    code: 'PLATE #03 // RUNWAY JACQUARD',
    badge: 'PATTERN MAPPED',
    title: 'Botanical Relief Cropped Box Jacket',
    desc: 'Structured evening streetwear jacket in 3D botanical embossed jacquard with explicit dashed white dart pathways and cream seam vertex callouts mapped directly across the front bodice.',
    img: './assets/images/RUNWAY_1.jpg',
    silhouette: 'Cropped Architectural Boxy Fit',
    fabric: '3D Nocturnal Botanical Relief Jacquard',
    hardware: 'Mapped Vector Seam Vertices + Concealed Placket',
    provenance: 'Runway Tailoring Spec // Zenyx Studio',
    builderUpperIdx: 1,
    pins: [
      { id: '01', x: 33, y: 34, label: 'Raglan Dart Path', detail: 'Dashed white construction guide mapping shoulder contour and sleeve ease.' },
      { id: '02', x: 48, y: 52, label: 'Botanical Relief Weave', detail: 'High-relief floral jacquard sculpted over heavyweight matte obsidian ground.' },
      { id: '03', x: 63, y: 40, label: 'Cream Vertex Nodes', detail: 'Precision dart intersection markers controlling side panel suppression.' },
      { id: '04', x: 50, y: 70, label: 'Cropped Box Hemline', detail: 'Sharp horizontal crop proportioned to stack cleanly over wide barrel trousers.' }
    ]
  },
  {
    key: 'vivet-denim',
    shortLabel: 'Feather Denim',
    lotPill: 'PLATE #ZNX-04 // GROMMET & FRINGE DENIM',
    code: 'PLATE #04 // VIVET MARBLED DENIM',
    badge: 'DISTRESSED CUT',
    title: 'Vivet Marbled Feather-Hem Clasp Denim',
    desc: 'Charcoal marbled baggy denim pairing triple chrome clasp closures and Vivet leather branding with grommeted side gussets and raw feathered fringe hems.',
    img: './assets/images/zenyx_studio_1789541498_3987284020938518223_58038908946.jpg',
    silhouette: 'Wide Baggy Gusseted Cut',
    fabric: 'Enzyme-Marbled Charcoal 13.5oz Denim',
    hardware: '3x Chrome Fly Clasps + Heavy Outseam Grommets',
    provenance: 'Zenyx Studio Hardware Series // Lagos',
    builderLowerIdx: 0,
    pins: [
      { id: '01', x: 50, y: 22, label: 'Chrome Clasp Fly', detail: 'Three articulated chrome hook clasps replacing standard zip fly hardware.' },
      { id: '02', x: 63, y: 18, label: 'Vivet Waist Patch', detail: 'Distressed dark leather rear-to-front wrapped waistband branding tab.' },
      { id: '03', x: 29, y: 46, label: 'Grommeted Outseam', detail: 'Spaced nickel eyelets tracing the flared outer seam panel.' },
      { id: '04', x: 28, y: 74, label: 'Feathered Fringe Hem', detail: 'Hand-released fringe cuffs breaking naturally over bulky footwear.' }
    ]
  },
  {
    key: 'fastlane-cad',
    shortLabel: 'Fastlane CAD',
    lotPill: 'PLATE #ZNX-05 // PRODUCER LONDON CAD',
    code: 'PLATE #05 // MOTORSPORT SHELL',
    badge: 'VECTOR TECH PACK',
    title: 'GO CRAZY "FASTLANE" Motorsport Half-Zip',
    desc: 'Tri-tone crimson, pitch black, and racing yellow color-blocked wind shell developed for Producer London with arched varsity applique, road-racing sleeve typography, and checkered flame badges.',
    img: './assets/images/GO_CRAZY_London_1.jpg',
    silhouette: 'Raglan Paddock Half-Zip Pullover',
    fabric: 'Crisp Matte Nylon Taslan + Satin Appliqué',
    hardware: 'Storm Half-Zip + Ribbed Cuff Construction',
    provenance: 'Producer London Commission // GO CRAZY',
    builderUpperIdx: 2,
    pins: [
      { id: '01', x: 50, y: 23, label: 'Stand Funnel Collar', detail: 'High-zip neck gusset engineered to hold crisp motorsport profile.' },
      { id: '02', x: 39, y: 44, label: 'FASTLANE Chest Type', detail: 'Arched multi-layer appliqué typography bridging black and crimson panels.' },
      { id: '03', x: 60, y: 54, label: 'No. 25 Checkered Flame', detail: 'Custom checkered flag and racing number crest anchored on lower chest.' },
      { id: '04', x: 25, y: 60, label: 'ROAD RACING Sleeve', detail: 'Full-length high-visibility yellow lettering along lower forearm gusset.' }
    ]
  },
  {
    key: 'cinema-jacket',
    shortLabel: 'Cinema Jacket',
    lotPill: 'PLATE #ZNX-06 // CAST-CLASP GRAPHIC OUTERWEAR',
    code: 'PLATE #06 // CINEMA HOOD BOMBER',
    badge: 'HARDWARE SHELL',
    title: 'Cast-Clasp Graphic Cinema Fur-Hooded Jacket',
    desc: 'Heavy brushed leather-hooded flight jacket combining edge-to-edge monochrome film still sublimation with twin rows of five industrial toggle-hook metal clasps down the storm placket.',
    img: './assets/images/zenyx_studio_1784805491_3947556247114570914_58038908946.jpg',
    silhouette: 'Relaxed Cropped Toggle Shell',
    fabric: 'Brushed Leather Hood + Sublimated Technical Twill',
    hardware: '10x Leather-Strapped Cast Toggle Clasps + Hem Cinch Toggles',
    provenance: 'Zenyx Studio IG Archive // @zenyx_studio',
    builderUpperIdx: 6,
    pins: [
      { id: '01', x: 50, y: 17, label: 'Distressed Hood Shell', detail: 'Oversized structured hood in waxed charcoal finish framed to drape wide.' },
      { id: '02', x: 50, y: 40, label: '5x Toggle Clasp Ladder', detail: 'Symmetrical leather tabs locking cast steel D-rings down center front.' },
      { id: '03', x: 35, y: 55, label: 'Sublimated Cinema Panel', detail: 'Continuous photographic dye-sublimation wrapping smoothly around side seams.' },
      { id: '04', x: 64, y: 69, label: 'Elastic Cord Lock Hem', detail: 'External barrel shock-cord drops securing waist blouson volume.' }
    ]
  },
  {
    key: 'leopard-denim',
    shortLabel: 'Leopard Denim',
    lotPill: 'PLATE #ZNX-07 // DISTRESSED ANIMAL & FEATHER DENIM',
    code: 'PLATE #07 // LEOPARD CLASP FLARE',
    badge: 'HARDWARE DENIM',
    title: 'Leopard-Camo Cross-Clasp Feather-Hem Flare Denim',
    desc: 'Wide-cut flare jeans washed in enzyme leopard-moss tones with star rivets flanking a triple chrome clasp fly and dense faux-feather ankle trim.',
    img: './assets/images/zenyx_studio_1780114664_3908205962192242333_58038908946.jpg',
    silhouette: 'Extreme Flared Puddle Silhouette',
    fabric: '14oz Laser-Etched Leopard Camo Bull Denim',
    hardware: '3x Chrome Fly Clasps + Brass Star Pocket Rivets',
    provenance: 'Zenyx Studio Denim Archive // Lagos',
    builderLowerIdx: 5,
    pins: [
      { id: '01', x: 50, y: 20, label: 'Triple Clasp Fly', detail: 'Signature Zenyx metal hook closures anchored through raw frayed placket.' },
      { id: '02', x: 38, y: 24, label: 'Star Brass Rivets', detail: 'Studded pocket corners reinforcing curved scoop pocket bags.' },
      { id: '03', x: 61, y: 44, label: 'Abraded Thigh Whiskers', detail: 'Hand-distressed tonal gradient blending khaki leopard spot dye.' },
      { id: '04', x: 35, y: 80, label: 'Shaggy Feather Cuff', detail: 'Hand-basted obsidian feather border wrapping 360 degrees at hem.' }
    ]
  },
  {
    key: 'synth-duffle',
    shortLabel: 'Synth Duffle',
    lotPill: 'PLATE #ZNX-08 // HARDWARE WEEKENDER CARRY',
    code: 'PLATE #08 // FX SYNTHESIZER BAG',
    badge: 'ACCESSORY SPEC',
    title: 'ZENYX Synth-Board Studded Leather Weekender',
    desc: 'Structured full-grain black carryall printed with trompe-l-oeil analog FX circuit boards, LED patch matrix, chrome corner rivets, and twin pyramid-studded shoulder straps.',
    img: './assets/images/zenyx_studio_1762428176_3759842512232543831_58038908946.jpg',
    silhouette: 'Architectural Box Weekender',
    fabric: 'Pebbled Pebble-Grain Vegan Leather + Gloss Graphic Panel',
    hardware: 'Twin Pyramid-Stud Straps + Rolled Piping Handles',
    provenance: 'Zenyx Studio Accessories // @zenyx_studio',
    builderHeadIdx: 4,
    pins: [
      { id: '01', x: 50, y: 21, label: 'Rolled Leather Handles', detail: 'Reinforced twin grab handles anchored with chrome square D-rings.' },
      { id: '02', x: 50, y: 50, label: 'Circuit Graphic Plate', detail: 'High-resolution analog synth schematic with scarlet ZENYX badge.' },
      { id: '03', x: 71, y: 46, label: 'Pyramid Stud Gussets', detail: 'Vertical leather straps armored with chrome square studs.' },
      { id: '04', x: 52, y: 66, label: 'Piped Base Welt', detail: 'Exposed structural cord piping holding upright cabin silhouette.' }
    ]
  }
];

const CAPSULE_SLOTS = {
  head: [
    {
      title: 'Vivet Studded Leather Duffle',
      tag: 'CAST CLASP + RUBY STUDS',
      spec: 'Cast metal sigil leather weekender',
      img: './assets/images/zenyx_studio_1789541498_3987284027079114818_58038908946.jpg'
    },
    {
      title: 'Mowalola Concept Stud Cap',
      tag: 'STAR STUDS + DISTRESSED BRIM',
      spec: 'Enzyme-washed studded brim cap',
      img: './assets/images/MOWALOLA_CONCEPT_1.jpg'
    },
    {
      title: 'Tartan Swag Dept Trio Caps',
      tag: 'CROSS PIERCE + GEM BRIM',
      spec: 'Pierced tartan plaid brim series',
      img: './assets/images/zenyx_studio_1792236766_4009893388548573703_58038908946.jpg'
    },
    {
      title: 'Rave Flames Graphic Tote',
      tag: 'O-RING HANDLES + ALL-OVER PRINT',
      spec: 'Structural sculpted O-ring carryall',
      img: './assets/images/RAVE_BAG_1.jpg'
    },
    {
      title: 'ZENYX Synth-Board Studded Weekender',
      tag: 'CIRCUIT PANEL + PYRAMID STUDS',
      spec: 'Analog FX board leather weekender',
      img: './assets/images/zenyx_studio_1762428176_3759842512232543831_58038908946.jpg'
    },
    {
      title: 'Cross-Pierced Union-Flag Cap',
      tag: 'CHROME CROSS + PYRAMID BRIM',
      spec: 'Pierced Union Jack distressed army cap',
      img: './assets/images/zenyx_studio_1767537888_3802705884049053189_58038908946.jpg'
    },
    {
      title: 'KFMD "69" Racing Trucker Cap',
      tag: '4-VIEW EMBROIDERY + MESH CROWN',
      spec: 'Motorsport tour trucker cap',
      img: './assets/images/zenyx_studio_1754507963_3693402946552446165_58038908946.jpg'
    },
    {
      title: 'Zenyx Iris-Eye Studded Belt',
      tag: 'CHROME BUCKLE + ALL-OVER IRIS',
      spec: 'Chrome gothic buckle hardware belt',
      img: './assets/images/zenyx_studio_1757186772_3715874426299413212_58038908946.jpg'
    },
    {
      title: 'Grunge Pyramid-Stud Strapped Duffle',
      tag: 'AGED GRAPHIC LEATHER + STRAP STUDS',
      spec: 'Heavy pyramid-studded leather weekender',
      img: './assets/images/zenyx_studio_1784890028_3948265408089297825_58038908946.jpg'
    },
    {
      title: 'Moto Heritage Billiard-8 Weekender',
      tag: 'PATCHWORK COLLAGE + CABIN CARRY',
      spec: 'Motorsport patchwork leather cabin bag',
      img: './assets/images/zenyx_studio_1775176068_3866778549826891950_58038908946.jpg'
    }
  ],
  upper: [
    {
      title: 'Vivet Fur-Trim Sigil Bomber',
      tag: 'CROPPED CANVAS + MONGOLIAN TRIM',
      spec: '6x cast sigil clasp bomber',
      img: './assets/images/zenyx_studio_1789541498_3987284023027317586_58038908946.jpg'
    },
    {
      title: 'Runway Botanical Jacquard Jacket',
      tag: '3D EMBOSSED WEAVE + DART LINES',
      spec: 'Mapped dart nocturnal jacquard jacket',
      img: './assets/images/RUNWAY_1.jpg'
    },
    {
      title: 'GO CRAZY Fastlane Racing Shell',
      tag: 'TRI-TONE TASLAN + APPLIQUÉ',
      spec: 'Producer London paddock half-zip',
      img: './assets/images/GO_CRAZY_London_1.jpg'
    },
    {
      title: 'Uncoerced Striped Calligraphic Tee',
      tag: 'CRIMSON STRIPES + PATCHWORK',
      spec: 'Heavyweight yarn-dye striped boxy tee',
      img: './assets/images/zenyx_studio_1788583013_3979243447811897150_58038908946.jpg'
    },
    {
      title: 'Balaclava Studded Waffle Knit',
      tag: 'DRAPED HOOD + SASHIKO REPAIRS',
      spec: 'Layered hooded waffle knit longsleeve',
      img: './assets/images/zenyx_studio_1789541498_3987284018061120304_58038908946.jpg'
    },
    {
      title: 'ZTTW Zero To The World Jersey',
      tag: 'CREST EMBLEM + GRAPHIC MESH',
      spec: 'Collared motocross graphic jersey',
      img: './assets/images/ZTTW_JERSEY_1.jpg'
    },
    {
      title: 'Cast-Clasp Graphic Cinema Jacket',
      tag: '10X TOGGLE CLASPS + FUR HOOD',
      spec: 'Sublimated film toggle-clasp bomber',
      img: './assets/images/zenyx_studio_1784805491_3947556247114570914_58038908946.jpg'
    },
    {
      title: 'Acid-Lime Camo Star-Sigil Crop',
      tag: 'ATHLETIC CAMO + 4-POINT STAR',
      spec: 'Acid-lime camo chrome star crop top',
      img: './assets/images/zenyx_studio_1753370892_3683864510879319395_58038908946.jpg'
    },
    {
      title: 'Acid-Lime Camo Motocross Jersey',
      tag: 'CONTRAST PIPING + V-NECK COLLAR',
      spec: 'Acid-lime camo piped jersey',
      img: './assets/images/zenyx_studio_1753370892_3683864510896217984_58038908946.jpg'
    },
    {
      title: 'ZS No. 25 Paris Paddock Shirt',
      tag: 'EIFFEL GRAPHIC + HERALDIC CREST',
      spec: 'Colorblocked racing paddock shirt',
      img: './assets/images/zenyx_studio_1762543197_3760807379739345906_58038908946.jpg'
    },
    {
      title: 'Sun-Bleached Studded Hem Hoodie',
      tag: 'ACID WASH + DOME HEM STUDS',
      spec: 'Sun-faded triple-patch studded hoodie',
      img: './assets/images/zenyx_studio_1785497971_3953364974090576762_58038908946.jpg'
    },
    {
      title: '"THIRSTY" Sakura Floral Camp Shirt',
      tag: 'BLUSH FLORAL + CONTRAST COLLAR',
      spec: 'Botanical pink open-collar camp shirt',
      img: './assets/images/zenyx_studio_1759974131_3739256494538385265_58038908946.jpg'
    },
    {
      title: 'ZENYX RACING Crimson-Piped Pullover',
      tag: 'ARCHED MOTOR GRAPHIC + PIPED SEAMS',
      spec: 'Curved-piping racing training top',
      img: './assets/images/zenyx_studio_1758932506_3730518703281301000_58038908946.jpg'
    }
  ],
  lower: [
    {
      title: 'Vivet Feather-Hem Clasp Denim',
      tag: 'GROMMET GUSSET + FRINGE CUFF',
      spec: 'Marbled triple-clasp fringe denim',
      img: './assets/images/zenyx_studio_1789541498_3987284020938518223_58038908946.jpg'
    },
    {
      title: 'Rust-Wash Triple Buckle Denim',
      tag: 'SASHIKO STITCH + BUCKLE FLY',
      spec: 'Rust oxidized collage selvedge denim',
      img: './assets/images/zenyx_studio_1785937969_3957055943046338100_58038908946.jpg'
    },
    {
      title: 'Runway Botanical Barrel Trousers',
      tag: 'WIDE BARREL DART TAILORING',
      spec: '3D botanical darted wide trousers',
      img: './assets/images/RUNWAY_2.jpg'
    },
    {
      title: 'Cutaway Studded Clog Silhouette',
      tag: 'RAW FRINGE + CHROME CONE STUDS',
      spec: 'Sculpted mesh & stud runway clog',
      img: './assets/images/zenyx_studio_1792406683_4011317001160125309_58038908946.jpg'
    },
    {
      title: 'London Cross-Hardware Black Pant',
      tag: 'CAST CROSS POCKET RIVETS',
      spec: 'Custom silver cross hardware trouser',
      img: './assets/images/london_leather_pant_front.jpg'
    },
    {
      title: 'Leopard-Camo Feather-Hem Clasp Denim',
      tag: 'TRIPLE CLASP FLY + FEATHER CUFF',
      spec: 'Star-rivet leopard feather flare denim',
      img: './assets/images/zenyx_studio_1780114664_3908205962192242333_58038908946.jpg'
    },
    {
      title: 'Acid-Lime Camo Star Mesh Shorts',
      tag: 'DRAWSTRING WAIST + STAR EMBLEM',
      spec: 'Acid-lime camo 4-point star shorts',
      img: './assets/images/zenyx_studio_1753370892_3683864511198140830_58038908946.jpg'
    },
    {
      title: 'Black "Irregular Character" Studded Clog',
      tag: 'CRYSTAL STUD COLLAR + FILIGREE LEATHER',
      spec: 'Pitch-black studded calligraphy clog',
      img: './assets/images/zenyx_studio_1781431965_3919257112181998836_58038908946.jpg'
    },
    {
      title: 'Zenyx Paisley Suede Cork Slides',
      tag: 'EMBOSSED PAISLEY + SUEDE FOOTBED',
      spec: 'Custom baroque paisley mule slides',
      img: './assets/images/zenyx_studio_1754507963_3693402946552436423_58038908946.jpg'
    },
    {
      title: 'Monochrome Zine Newspaper Work Pant',
      tag: 'ALL-OVER COLLAGE + WIDE CARPENTER CUT',
      spec: 'Editorial zine-print carpenter trousers',
      img: './assets/images/zenyx_studio_1765193572_3783040333798456833_58038908946.jpg'
    },
    {
      title: 'Stars & Stripes Camo Work Trousers',
      tag: 'FLAG YOKE + WIDE CAMO LEG',
      spec: 'Distressed flag-yoke camo baggy pant',
      img: './assets/images/zenyx_studio_1763295768_3767120401265116040_58038908946.jpg'
    }
  ]
};

const CAPSULE_PRESETS = {
  vivet: { label: 'PRESET: VIVET HARDWARE DROP', head: 0, upper: 0, lower: 0 },
  raceway: { label: 'PRESET: LAGOS RACEWAY TOUR', head: 1, upper: 2, lower: 1 },
  runway: { label: 'PRESET: RUNWAY BOTANICAL', head: 2, upper: 1, lower: 2 },
  stage: { label: 'PRESET: STREET STAGE UNIFORM', head: 3, upper: 3, lower: 3 },
  camo: { label: 'PRESET: ACID CAMO PADDOCK', head: 6, upper: 8, lower: 6 },
  grunge: { label: 'PRESET: CINEMA HARDWARE REMIX', head: 4, upper: 6, lower: 5 }
};

function initZenyxLookArchitect() {
  const viewAnatomy = document.getElementById('architect-view-anatomy');
  const viewBuilder = document.getElementById('architect-view-builder');
  if (!viewAnatomy || !viewBuilder) return;

  const state = {
    plateIndex: 0,
    pinIndex: 1,
    presetKey: 'vivet',
    headIdx: 0,
    upperIdx: 0,
    lowerIdx: 0
  };

  const els = {
    lotPill: document.getElementById('anatomy-lot-pill'),
    plateImg: document.getElementById('anatomy-plate-img'),
    pinNodes: document.getElementById('anatomy-pin-nodes'),
    thumbs: document.getElementById('anatomy-thumbs'),
    code: document.getElementById('anatomy-code'),
    badge: document.getElementById('anatomy-category-badge'),
    title: document.getElementById('anatomy-title'),
    desc: document.getElementById('anatomy-desc'),
    pinCards: document.getElementById('anatomy-pin-cards'),
    activePin: document.getElementById('active-pin-indicator'),
    silhouette: document.getElementById('anatomy-silhouette'),
    fabric: document.getElementById('anatomy-fabric'),
    hardware: document.getElementById('anatomy-hardware'),
    provenance: document.getElementById('anatomy-provenance')
  };

  function dispatchBrief(summaryText, scopeLabel) {
    const drawer = document.getElementById('commission-drawer');
    const textarea = drawer?.querySelector('textarea');
    const select = drawer?.querySelector('select');
    if (select && scopeLabel) {
      const opt = Array.from(select.options).find((o) => o.textContent.includes(scopeLabel));
      if (opt) select.value = opt.value;
    }
    if (textarea) {
      textarea.value = summaryText;
      textarea.focus();
    }
    drawer?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    foley.tick(1800, 0.08);
  }

  function renderPinSelection() {
    const plate = ANATOMY_PLATES[state.plateIndex];
    const activePin = plate.pins[state.pinIndex] || plate.pins[0];
    if (els.activePin) els.activePin.textContent = `PIN ${activePin.id} ACTIVE`;

    els.pinNodes?.querySelectorAll('.garment-pin').forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === state.pinIndex);
    });
    els.pinCards?.querySelectorAll('.pin-spec-item').forEach((card, idx) => {
      card.classList.toggle('active', idx === state.pinIndex);
    });
  }

  function selectPin(index) {
    state.pinIndex = index;
    renderPinSelection();
    foley.tick(1450 + index * 120, 0.04);
  }

  function renderThumbs() {
    if (!els.thumbs) return;
    els.thumbs.innerHTML = ANATOMY_PLATES.map((plate, idx) => `
      <button type="button" class="anatomy-thumb-btn ${idx === state.plateIndex ? 'active' : ''}" data-plate-idx="${idx}">
        <img src="${plate.img}" alt="${plate.shortLabel}" loading="lazy" decoding="async" />
        <div class="anatomy-thumb-meta">
          <span>0${idx + 1}</span>
          <strong>${plate.shortLabel}</strong>
        </div>
      </button>
    `).join('');

    els.thumbs.querySelectorAll('.anatomy-thumb-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextIdx = Number(btn.dataset.plateIdx || 0);
        if (nextIdx === state.plateIndex) return;
        state.plateIndex = nextIdx;
        state.pinIndex = 0;
        renderAnatomyPlate();
        foley.click(1020);
      });
    });
  }

  function renderAnatomyPlate() {
    const plate = ANATOMY_PLATES[state.plateIndex];
    if (!plate) return;

    if (els.plateImg) {
      els.plateImg.style.opacity = '0.35';
      els.plateImg.src = plate.img;
      els.plateImg.alt = plate.title;
      els.plateImg.onload = () => { els.plateImg.style.opacity = '1'; };
    }

    if (els.lotPill) els.lotPill.textContent = plate.lotPill;
    if (els.code) els.code.textContent = plate.code;
    if (els.badge) els.badge.textContent = plate.badge;
    if (els.title) els.title.textContent = plate.title;
    if (els.desc) els.desc.textContent = plate.desc;
    if (els.silhouette) els.silhouette.textContent = plate.silhouette;
    if (els.fabric) els.fabric.textContent = plate.fabric;
    if (els.hardware) els.hardware.textContent = plate.hardware;
    if (els.provenance) els.provenance.textContent = plate.provenance;

    if (els.pinNodes) {
      els.pinNodes.innerHTML = plate.pins.map((pin, idx) => `
        <button type="button" class="garment-pin ${pin.x > 55 ? 'pin-left' : ''} ${pin.y > 62 ? 'pin-top' : ''} ${idx === state.pinIndex ? 'is-active' : ''}"
          style="left: ${pin.x}%; top: ${pin.y}%;" data-pin-idx="${idx}" aria-label="Pin ${pin.id}: ${pin.label}">
          <span>${pin.id}</span>
          <span class="pin-callout-pill">${pin.label.toUpperCase()}</span>
        </button>
      `).join('');

      els.pinNodes.querySelectorAll('.garment-pin').forEach((btn) => {
        const idx = Number(btn.dataset.pinIdx || 0);
        btn.addEventListener('click', () => selectPin(idx));
        btn.addEventListener('mouseenter', () => {
          if (state.pinIndex !== idx) selectPin(idx);
        });
      });
    }

    if (els.pinCards) {
      els.pinCards.innerHTML = plate.pins.map((pin, idx) => `
        <button type="button" class="pin-spec-item ${idx === state.pinIndex ? 'active' : ''}" data-pin-idx="${idx}">
          <span class="pin-spec-num">${pin.id}</span>
          <span class="pin-spec-copy">
            <strong>${pin.label}</strong>
            <span>${pin.detail}</span>
          </span>
        </button>
      `).join('');

      els.pinCards.querySelectorAll('.pin-spec-item').forEach((card) => {
        card.addEventListener('click', () => selectPin(Number(card.dataset.pinIdx || 0)));
      });
    }

    renderThumbs();
    renderPinSelection();
  }

  function renderBuilderLook() {
    const head = CAPSULE_SLOTS.head[state.headIdx];
    const upper = CAPSULE_SLOTS.upper[state.upperIdx];
    const lower = CAPSULE_SLOTS.lower[state.lowerIdx];

    const updates = [
      ['builder-head-img', 'src', head.img],
      ['builder-head-title', 'textContent', head.title],
      ['builder-head-tag', 'textContent', head.tag],
      ['builder-upper-img', 'src', upper.img],
      ['builder-upper-title', 'textContent', upper.title],
      ['builder-upper-tag', 'textContent', upper.tag],
      ['builder-lower-img', 'src', lower.img],
      ['builder-lower-title', 'textContent', lower.title],
      ['builder-lower-tag', 'textContent', lower.tag],
      ['spec-b-head', 'textContent', head.title],
      ['spec-b-upper', 'textContent', upper.title],
      ['spec-b-lower', 'textContent', lower.title],
      ['spec-b-hardware', 'textContent', `${upper.spec} • ${lower.spec} • ${head.spec}`],
      ['builder-look-id', 'textContent', `LOOK #ZNX-${state.headIdx + 1}${state.upperIdx + 1}${state.lowerIdx + 1} // CUSTOM CAPSULE SHEET`]
    ];

    updates.forEach(([id, prop, val]) => {
      const node = document.getElementById(id);
      if (node) node[prop] = val;
    });
  }

  function switchMode(mode) {
    const isBuilder = mode === 'builder';
    viewAnatomy.hidden = isBuilder;
    viewBuilder.hidden = !isBuilder;
    document.querySelectorAll('.btn-arch-mode').forEach((btn) => {
      const active = btn.dataset.archMode === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    foley.click(isBuilder ? 1240 : 960);
  }

  function cycleSlot(slotKey, delta) {
    const pool = CAPSULE_SLOTS[slotKey];
    const idxProp = `${slotKey}Idx`;
    state[idxProp] = (state[idxProp] + delta + pool.length) % pool.length;
    const presetLbl = document.getElementById('builder-preset-label');
    if (presetLbl) presetLbl.textContent = 'PRESET: CUSTOM STUDIO MIX';
    document.querySelectorAll('#builder-presets .model-btn').forEach((b) => b.classList.remove('active'));
    renderBuilderLook();
    foley.tick(1150, 0.045);
  }

  // Bind mode tabs
  document.querySelectorAll('.btn-arch-mode').forEach((btn) => {
    btn.addEventListener('click', () => switchMode(btn.dataset.archMode));
  });

  // Bind Anatomy actions
  document.getElementById('anatomy-zoom-btn')?.addEventListener('click', () => {
    const plate = ANATOMY_PLATES[state.plateIndex];
    openLightbox(plate.img, plate.title, plate.lotPill);
  });

  document.getElementById('btn-send-to-builder')?.addEventListener('click', () => {
    const plate = ANATOMY_PLATES[state.plateIndex];
    if (typeof plate.builderHeadIdx === 'number') state.headIdx = plate.builderHeadIdx;
    if (typeof plate.builderUpperIdx === 'number') state.upperIdx = plate.builderUpperIdx;
    if (typeof plate.builderLowerIdx === 'number') state.lowerIdx = plate.builderLowerIdx;
    switchMode('builder');
    renderBuilderLook();
  });

  document.getElementById('btn-brief-anatomy')?.addEventListener('click', () => {
    const plate = ANATOMY_PLATES[state.plateIndex];
    const activePin = plate.pins[state.pinIndex] || plate.pins[0];
    dispatchBrief(
      `Reference Piece: ${plate.title} (${plate.code})
Focus Detail: ${activePin.label} — ${plate.hardware}
Target Silhouette: ${plate.silhouette}`,
      'Cut-and-Sew'
    );
  });

  // Bind Builder slot controls & presets
  ['head', 'upper', 'lower'].forEach((slot) => {
    document.getElementById(`builder-${slot}-prev`)?.addEventListener('click', () => cycleSlot(slot, -1));
    document.getElementById(`builder-${slot}-next`)?.addEventListener('click', () => cycleSlot(slot, 1));
  });

  document.querySelectorAll('#builder-presets .model-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = CAPSULE_PRESETS[btn.dataset.preset];
      if (!preset) return;
      state.headIdx = preset.head;
      state.upperIdx = preset.upper;
      state.lowerIdx = preset.lower;
      document.querySelectorAll('#builder-presets .model-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const presetLbl = document.getElementById('builder-preset-label');
      if (presetLbl) presetLbl.textContent = preset.label;
      renderBuilderLook();
      foley.click(1080);
    });
  });

  document.getElementById('btn-shuffle-look')?.addEventListener('click', () => {
    state.headIdx = (state.headIdx + 1 + Math.floor(Math.random() * 2)) % CAPSULE_SLOTS.head.length;
    state.upperIdx = (state.upperIdx + 1 + Math.floor(Math.random() * 3)) % CAPSULE_SLOTS.upper.length;
    state.lowerIdx = (state.lowerIdx + 1 + Math.floor(Math.random() * 2)) % CAPSULE_SLOTS.lower.length;
    document.querySelectorAll('#builder-presets .model-btn').forEach((b) => b.classList.remove('active'));
    const presetLbl = document.getElementById('builder-preset-label');
    if (presetLbl) presetLbl.textContent = 'PRESET: SHUFFLED ATELIER MIX';
    renderBuilderLook();
    foley.tick(1600, 0.06);
  });

  document.getElementById('btn-dispatch-look')?.addEventListener('click', () => {
    const head = CAPSULE_SLOTS.head[state.headIdx];
    const upper = CAPSULE_SLOTS.upper[state.upperIdx];
    const lower = CAPSULE_SLOTS.lower[state.lowerIdx];
    dispatchBrief(
      `Custom Zenyx Look Direction:
• Head/Carry: ${head.title}
• Upper: ${upper.title}
• Lower/Footwear: ${lower.title}
• Hardware Notes: ${upper.spec} paired with ${lower.spec}`,
      'Full Streetwear'
    );
  });

  renderAnatomyPlate();
  renderBuilderLook();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initZenyxLookArchitect);
} else {
  initZenyxLookArchitect();
}

/* ==========================================================================
   7. CAD-TO-REALITY CALIPER SCRUBBER (4 CASES)
   ========================================================================== */
const CALIPER_CASES = {
  kfmd: {
    code: 'LOT #KFMD-2026',
    title: 'Qing Madi — Customized KFMD Collage Beanie & Tour Merch',
    desc: '2D monochrome Qing Madi portrait collage beanie CAD paired side-by-side with the finished knit beanie worn by Qing Madi alongside her custom KFMD tour windbreaker.',
    client: 'Qing Madi (KFMD Imprint)',
    deliv: 'Customized KFMD Beanie CAD, Windbreaker, Tour Tees',
    fabric: 'Sublimated Ribbed Knitwear + 480 GSM Fleece',
    proof: 'Qing Madi IRL Beanie Fitting & Private Jet Tour Session',
    beforeImg: './assets/images/qing_madi_merch_1.jpg',
    afterImg: './assets/images/kfmd_beanie_1.jpg',
    proofImg: './assets/images/kfmd_3.jpg',
    proofDesc: 'Qing Madi wearing custom "KFMD" sleeve windbreaker onboard tour charter jet.',
    leftLabel: 'BEFORE: 2D BEANIE CAD DESIGN',
    rightLabel: 'AFTER: WORN BY QING MADI IRL'
  },
  london: {
    code: 'LOT #LONDON-2025',
    title: 'Producer London — Cross Hardware Denim & Moto Racing Armor',
    desc: 'Tailored black industrial denim with custom cast iron/silver cross pocket hardware + front/rear moto racing leather armor for Nigerian hitmaker London (producer for Rema).',
    client: 'Producer London (Go Crazy Brand / Rema Producer)',
    deliv: 'Cross-Pocket Hardware Spec, Leather Moto Jacket CAD',
    fabric: '14oz Raw Black Twill Denim + Cast Alloy Badges',
    proof: 'Production Hardware Casting + On-Set Lookbook',
    beforeImg: './assets/images/GO_CRAZY_London_1.jpg',
    afterImg: './assets/images/london_leather_pant_front.jpg',
    proofImg: './assets/images/london_leather_pant_back.jpg',
    proofDesc: 'Rear cross pocket appliqué with metallic silver belt buckle on set.',
    leftLabel: 'STAGE A: CAD CHEST ARMOR & HARDWARE SPEC',
    rightLabel: 'STAGE B: PRODUCER LONDON HARDWARE DENIM'
  },
  jstr: {
    code: 'LOT #JSTR-LIN',
    title: 'JSTR (LIN) — "Lost In Your Love" Dual Tracksuit',
    desc: 'Organic asymmetric cut-and-sew curves, custom cast fang-heart chest patch, and star zipper hardware manufactured in dual colorways (Black/White & Brown/Crimson).',
    client: 'JSTR Clothing Brand',
    deliv: '2-Piece Tracksuit Tech Pack, Star Hardware Pull, Dual Colorways',
    fabric: '480 GSM Brushed Heavy Cotton Fleece',
    proof: 'White Studio Dual Shoot + Red-Room Campaign Shoot',
    beforeImg: './assets/images/zenyx_studio_1761896184_3755379837578532894_58038908946.jpg',
    afterImg: './assets/images/jstr_tracksuit_1.jpg',
    proofImg: './assets/images/zenyx_studio_1761896184_3755379837578538081_58038908946.jpg',
    proofDesc: 'On-street lookbook wall capture validating curved fleece insert proportion.',
    leftLabel: 'STAGE A: ANNOTATED JSTR TECH-PACK CAD',
    rightLabel: 'STAGE B: MANUFACTURED STUDIO LOOKBOOK'
  },
  bleest: {
    code: 'LOT #BLEEST-G',
    title: 'BLEEST — 10-Model Rhinestone G-Wagon Campaign',
    desc: 'Full-drop street campaign featuring all-over constellation rhinestone studs on heavyweight thermal zip hoodies, staged with a matte black Mercedes-AMG G-Wagon.',
    client: 'BLEEST Brand',
    deliv: 'Full-Zip Rhinestone Hoodie Pattern, Campaign Direction',
    fabric: '500 GSM Heavy French Terry + Heat-Set Glass Rhinestones',
    proof: '10-Model On-Location Fleet Shoot (Matte G-Wagon)',
    beforeImg: './assets/images/bleest_gwagon_trio.jpg',
    afterImg: './assets/images/bleest_gwagon_campaign_crew.jpg',
    proofImg: './assets/images/bleest_gwagon_trio.jpg',
    proofDesc: 'Trio hood silhouette showing rhinestone density and custom sleeve typography.',
    leftLabel: 'STAGE A: 3-MODEL HOOD SILHOUETTE FOCUS',
    rightLabel: 'STAGE B: 10-MODEL FLEET STREET EDITORIAL'
  },
  paddock: {
    code: 'LOT #ZNX-PIPED-2026',
    title: 'Curved-Piping Cut & Sew Tracksuit — Dual Colorway Matrix',
    desc: 'Engineered funnel-hood zip jacket paired with wide curved-piping flare sweatpants, developed across contrasting Obsidian Noir and Frost Chalk colorways with matching arc-seam geometry.',
    client: 'Zenyx Studio Mainline (@zenyx_studio)',
    deliv: 'Front/Back Cutline Grading, Contrast Piping Trim, 2 Colorways',
    fabric: '480 GSM Heavy Loopback Fleece + 3mm Reflective Piping',
    proof: 'Dual Colorway Studio Color-Way Spec Verification',
    beforeImg: './assets/images/zenyx_studio_1766410540_3793249000502125995_58038908946.jpg',
    afterImg: './assets/images/zenyx_studio_1766410540_3793249000493719631_58038908946.jpg',
    proofImg: './assets/images/1794881614951.jpeg',
    proofDesc: 'Early grid block specification charting color palette swatches alongside sleeve arc piping.',
    leftLabel: 'COLORWAY A: FROST CHALK / CRIMSON PIPING',
    rightLabel: 'COLORWAY B: OBSIDIAN NOIR / CRIMSON PIPING'
  }
};

const caliperStage = document.getElementById('caliper-stage');
const caliperClip = document.getElementById('caliper-clip');
const caliperHandle = document.getElementById('caliper-handle');
const caliperReadout = document.getElementById('caliper-readout');
let caliperDragging = false;

function setCaliperPercent(pct) {
  const clamped = Math.max(4, Math.min(96, pct));
  if (caliperClip) caliperClip.style.setProperty('--caliper-pct', `${clamped}%`);
  if (caliperHandle) caliperHandle.style.left = `${clamped}%`;
  if (caliperReadout) caliperReadout.textContent = `${clamped.toFixed(1)}%`;
}

if (caliperStage) {
  caliperStage.addEventListener('pointerdown', (e) => {
    caliperDragging = true;
    const rect = caliperStage.getBoundingClientRect();
    setCaliperPercent(((e.clientX - rect.left) / rect.width) * 100);
    foley.tick(1900, 0.05);
  });

  window.addEventListener('pointermove', (e) => {
    if (!caliperDragging) return;
    const rect = caliperStage.getBoundingClientRect();
    setCaliperPercent(((e.clientX - rect.left) / rect.width) * 100);
  });

  window.addEventListener('pointerup', () => {
    caliperDragging = false;
  });
}

document.querySelectorAll('.case-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.case-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const data = CALIPER_CASES[btn.dataset.case];
    if (!data) return;
    document.getElementById('spec-code').textContent = data.code;
    document.getElementById('spec-title').textContent = data.title;
    document.getElementById('spec-desc').textContent = data.desc;
    document.getElementById('spec-client').textContent = data.client;
    document.getElementById('spec-deliv').textContent = data.deliv;
    document.getElementById('spec-fabric').textContent = data.fabric;
    document.getElementById('spec-proof').textContent = data.proof;
    document.getElementById('caliper-img-before').src = data.beforeImg;
    document.getElementById('caliper-img-after').src = data.afterImg;
    const proofImg = document.getElementById('spec-proof-img');
    const proofDesc = document.getElementById('spec-proof-desc');
    if (proofImg && data.proofImg) proofImg.src = data.proofImg;
    if (proofDesc && data.proofDesc) proofDesc.textContent = data.proofDesc;
    document.getElementById('caliper-label-left').textContent = data.leftLabel;
    document.getElementById('caliper-label-right').textContent = data.rightLabel;
    foley.tick(1650, 0.07);
  });
});

/* ==========================================================================
   8. CURATED CATALOGUE RAISONNÉ (14 FLIPPABLE SPEC CARDS)
   ========================================================================== */
const ARCHIVE_ITEMS = [
  { id: 'KFMD_JET_TRACKSUIT', lot: 'LOT #01 // ARTIST TOUR CAPSULE', category: 'artist', verified: true, badge: '✓ WORN ON PRIVATE JET', title: 'Qing Madi — KFMD Private Jet Tour Tracksuit', subtitle: 'Custom wine/white windbreaker & anime-strip lounge pant worn on charter flight', img: './assets/images/qing_madi_tracksuit_1.jpg', specs: { client: 'Qing Madi (KFMD Imprint)', garment: '2-Piece Cut & Sew Tour Tracksuit', technique: 'Contrast Taslan Windbreaker + Sublimated Anime Leg Patch', notes: 'Photographed onboard international tour flight; bold KFMD left sleeve embroidery.' }, wbPos: { x: 120, y: 100, rot: -2 } },
  { id: 'LONDON_CROSS_DENIM', lot: 'LOT #02 // PRODUCER WARDROBE', category: 'artist', verified: true, badge: '✓ PRODUCER LONDON', title: 'London — Custom Cross Hardware Tailored Denim', subtitle: '14oz black twill denim with cast cross pocket hardware & studded leather belt', img: './assets/images/london_leather_pant_front.jpg', specs: { client: 'Producer London (Go Crazy Brand / Rema Producer)', garment: 'Heavyweight Tailored Denim Trouser', technique: 'Custom Cast Alloy Cross Pocket Hardware + Rivet Reinforcement', notes: 'Front and rear cross pocket details engineered for Nigerian hitmaker London.' }, wbPos: { x: 480, y: 80, rot: 3 } },
  { id: 'BLEEST_GWAGON', lot: 'LOT #03 // STREETWEAR CAMPAIGN', category: 'streetwear', verified: true, badge: '✓ 10-MODEL FLEET CAMPAIGN', title: 'BLEEST — Rhinestone Constellation Zip Hoodies', subtitle: 'Full-drop street campaign staged around matte-black Mercedes-AMG G-Wagon', img: './assets/images/bleest_gwagon_campaign_crew.jpg', specs: { client: 'BLEEST Brand', garment: 'Heavy French Terry Full-Zip Hoodie (500 GSM)', technique: 'All-Over Heat-Set Glass Rhinestones + Puffed Chest Logo', notes: 'Directed and engineered for a 10-model urban fleet editorial.' }, wbPos: { x: 840, y: 120, rot: -3 } },
  { id: 'JSTR_DUAL_SUIT', lot: 'LOT #04 // CUT & SEW PRODUCTION', category: 'streetwear', verified: true, badge: '✓ MANUFACTURED CUT & SEW', title: 'JSTR (LIN) — "Lost In Your Love" Dual Tracksuit', subtitle: 'Asymmetric contrast paneling in Black/White & Brown/Crimson with star zip', img: './assets/images/jstr_tracksuit_1.jpg', specs: { client: 'JSTR Clothing Brand', garment: 'Funnel-Neck Heavyweight Zip Tracksuit (480 GSM)', technique: 'Curved Cut-and-Sew Appliqué + Custom Cast Star Zipper Pull', notes: 'Engineered from 2D CAD tech pack to full dual-colorway studio lookbook.' }, wbPos: { x: 1220, y: 90, rot: 2 } },
  { id: 'JSTR_LOVE_LETTER', lot: 'LOT #05 // CUT & SEW PRODUCTION', category: 'streetwear', verified: true, badge: '✓ 3-COLORWAY EDITORIAL', title: 'JSTR — "Love Letter" Lounge Tracksuit Capsule', subtitle: 'Rich brown, deep teal, and pitch black fleece with arched typography', img: './assets/images/jstr_love_letter_tracksuits.jpg', specs: { client: 'JSTR Clothing Brand', garment: 'Full Hooded Lounge Tracksuits (460 GSM)', technique: 'Curved White Body Inserts + Puff Sleeve Typography', notes: '3-model campaign shoot highlighting relaxed tailoring and matching beanies.' }, wbPos: { x: 1600, y: 110, rot: -4 } },
  { id: 'SNOWFALL_RED_TEE', lot: 'LOT #06 // STREETWEAR DROP', category: 'streetwear', verified: true, badge: '✓ BRAND LOOKBOOK', title: 'Snowfall — Crimson Heavyweight Graphic Tee', subtitle: 'High-contrast monochrome portrait plate framed on rich crimson jersey', img: './assets/images/snowfall_tee_2.jpg', specs: { client: 'Independent Streetwear Label', garment: 'Heavyweight Boxy Drop-Shoulder Tee (300 GSM)', technique: 'Simulated Process Screenprint + Vintage Distressed Halftone', notes: 'On-location Lagos street editorial with bandana & denim styling.' }, wbPos: { x: 140, y: 480, rot: 2 } },
  { id: 'SNOWFALL_88_POLO', lot: 'LOT #07 // STREETWEAR DROP', category: 'streetwear', verified: true, badge: '✓ EQUESTRIAN KNITWEAR', title: 'Snowfall — "88" Equestrian Polo Capsule', subtitle: 'Knit polo shirts with equestrian rider embroidery, laurel wreath, and 88 back print', img: './assets/images/snowfall_88_polo_trio.jpg', specs: { client: 'Snowfall Brand', garment: 'Ribbed Knit Contrast-Collar Polo', technique: 'Chainstitch Embroidery + Heavyweight Back Flock Numbering', notes: 'Shot in studio with on-set camera review checking stitch precision.' }, wbPos: { x: 500, y: 500, rot: -2 } },
  { id: 'CLBM_NORTHERN_POLO', lot: 'LOT #08 // HERITAGE CAPSULE', category: 'streetwear', verified: true, badge: '✓ BRAND COLLECTION', title: 'CLBM — Northern Equestrian Calligraphy Polo', subtitle: 'Sage green & black paneled polo with northern Arabic calligraphy & matching cap', img: './assets/images/clbm_northern_4.jpg', specs: { client: 'CLBM Brand', garment: 'Paneled Sports Polo + 5-Panel Structured Cap', technique: 'Curved Cut-and-Sew Inserts + Gold Metal Shank Buttons', notes: 'Bridges northern Nigerian equestrian heritage with contemporary streetwear.' }, wbPos: { x: 880, y: 470, rot: 3 } },
  { id: 'SAINT_EON_GALLERY', lot: 'LOT #09 // STREETWEAR DROP', category: 'streetwear', verified: true, badge: '✓ GALLERY EDITORIAL', title: 'Saint Eon — Renaissance Graphic Tee', subtitle: 'High-density green & black marble angel graphic in black and white colorways', img: './assets/images/saint_eon_gallery_shoot.jpg', specs: { client: 'Saint Eon', garment: 'Boxy Heavy Cotton Tee (280 GSM)', technique: '4-Color Plastisol Screenprint with Micro-Grain Texture', notes: 'Photographed in a contemporary gallery apartment alongside African continent mirror.' }, wbPos: { x: 1240, y: 510, rot: -1 } },
  { id: 'MM1034_EAGLE_TEE', lot: 'LOT #10 // STREETWEAR DROP', category: 'streetwear', verified: true, badge: '✓ STREETWEAR ARCHIVE', title: '$MM 1034 — Sexxx Money Murda Eagle Tee', subtitle: 'Distressed American eagle & Franklin currency emblem on pitch-black cotton', img: './assets/images/mm1034_tee_1.jpg', specs: { client: '$MM 1034', garment: 'Vintage Wash Heavyweight Tee', technique: 'Discharge Screenprint for Ultra-Soft Hand Feel', notes: 'Styled with diamond tennis bracelets and custom cross hardware denim.' }, wbPos: { x: 1620, y: 490, rot: 2 } },
  { id: 'LIBERATED_HORSE', lot: 'LOT #11 // CULTURAL CAMPAIGN', category: 'artist', verified: true, badge: '✓ PAN-AFRICAN EDITORIAL', title: '"Liberated" — Coastal Equestrian Editorial', subtitle: 'Kwame Nkrumah Pan-African liberation portrait tee shot on horseback by the coast', img: './assets/images/liberated_horse_coastal.jpg', specs: { client: 'Independent Cultural Editorial', garment: 'Heavyweight Drop-Shoulder Tee', technique: 'Full-Color Photographic Transfer with Ghanaian Ribbon Graphic', notes: 'Equestrian editorial featuring live stallion, cowboy hat, and ocean horizon.' }, wbPos: { x: 220, y: 880, rot: -3 } },
  { id: 'FLY_FASHION', lot: 'LOT #12 // STREETWEAR DROP', category: 'streetwear', verified: true, badge: '✓ STREETWEAR ARCHIVE', title: 'Fly Fashion — Zip-Flare Sweatpants & Star Beanie', subtitle: 'Baggy fleece bottoms with elongated natural drawstrings and star-pattern knit', img: './assets/images/fly_fashion_lookbook_sitting.jpg', specs: { client: 'Fly Fashion', garment: 'Heavy Fleece Wide-Leg Sweatpant (450 GSM)', technique: 'Contrast Leg Piping + Hem Metal Zippers for Adjustable Flare', notes: 'Paired with matching jacquard-knit star beanies and baby tee.' }, wbPos: { x: 600, y: 890, rot: 2 } },
  { id: 'TWO_SEXCY_WAFFLE', lot: 'LOT #13 // TECHNICAL APPAREL', category: 'concept', verified: true, badge: '✓ MOTO-STREET STUDY', title: '2SEXCY — Moto Thermal Waffle Knit Long Sleeve', subtitle: 'Waffle-knit base layer styled with red Mechanix gloves and American flag beanie', img: './assets/images/2sexcy_waffle_longsleeve.jpg', specs: { client: '2SEXCY Capsule', garment: 'Heavyweight Waffle Thermal Long Sleeve', technique: 'Sublimated Calligraphy Linework + Distressed Rib Collar', notes: 'Explores cross-over between moto racing gear and distressed Y2K silhouettes.' }, wbPos: { x: 980, y: 860, rot: -2 } },
  { id: 'KFMD_CUSTOM_BEANIE', lot: 'LOT #14 // ARTIST HEADWEAR', category: 'artist', verified: true, badge: '✓ QING MADI BEANIE', title: 'Qing Madi — Customized KFMD Collage Beanie', subtitle: 'Monochrome Qing Madi KFMD portrait collage knit beanie worn by Qing Madi', img: './assets/images/kfmd_beanie_2.jpg', specs: { client: 'Qing Madi (KFMD Imprint)', garment: 'Sublimated Custom Fit Knit Beanie', technique: 'Arch-Framed Monochrome Collage Print (See Caliper Case 01 for 2D CAD)', notes: 'Worn by Qing Madi across tour sessions; 2D beanie CAD sheet indexed in archive.' }, wbPos: { x: 1360, y: 880, rot: 3 } },
  { id: 'CINEMA_CLASP_JACKET', lot: 'LOT #15 // HARDWARE OUTERWEAR', category: 'streetwear', verified: true, badge: '✓ IG ARCHIVE DROP', title: 'Zenyx — Cast-Clasp Graphic Cinema Hooded Jacket', subtitle: 'Monochrome cinema photography wrap with 10x leather toggle-hook clasps', img: './assets/images/zenyx_studio_1784805491_3947556247114570914_58038908946.jpg', specs: { client: 'Zenyx Studio Mainline (@zenyx_studio)', garment: 'Cropped Toggle-Clasp Hooded Shell', technique: 'All-Over Film Dye Sublimation + Cast Metal D-Ring Placket', notes: 'Published on @zenyx_studio showcasing storm-toggle hardware architecture.' }, wbPos: { x: 1700, y: 140, rot: -2 } },
  { id: 'LEOPARD_FEATHER_DENIM', lot: 'LOT #16 // HARDWARE DENIM', category: 'streetwear', verified: true, badge: '✓ IG ARCHIVE DROP', title: 'Zenyx — Leopard-Camo Feather-Hem Clasp Denim', subtitle: 'Enzyme-washed leopard flare trouser with chrome clasps & feather ankle cuff', img: './assets/images/zenyx_studio_1780114664_3908205962192242333_58038908946.jpg', specs: { client: 'Zenyx Studio Denim Lab (@zenyx_studio)', garment: '14oz Puddle Flare Hardware Trouser', technique: 'Triple Chrome Clasp Fly + Hand-Basted Feather Hem', notes: 'Extends Vivet Feather-Hem denim language into laser-etched leopard tonal wash.' }, wbPos: { x: 180, y: 1240, rot: 2 } },
  { id: 'ACID_CAMO_PADDOCK', lot: 'LOT #17 // CAPSULE UNIFORM KIT', category: 'artist', verified: true, badge: '✓ 3-PIECE CAMO KIT', title: 'Zenyx — Acid-Lime Star-Sigil Camo Capsule', subtitle: 'Coordinated crop, motocross V-neck jersey & mesh shorts with chrome star', img: './assets/images/zenyx_studio_1753370892_3683864510896217984_58038908946.jpg', specs: { client: 'Zenyx Studio Performance Drop', garment: '3-Piece Coordinated Jersey, Crop & Short Kit', technique: 'Sublimated Acid Camo + Crisp White Chrome Star Emblem', notes: 'Unified stage & festival merch kit engineered for high-energy live sets.' }, wbPos: { x: 560, y: 1260, rot: -3 } },
  { id: 'SYNTH_HARDWARE_DUFFLE', lot: 'LOT #18 // LEATHER ACCESSORIES', category: 'concept', verified: true, badge: '✓ HARDWARE STUDY', title: 'Zenyx — Analog Synth-Board Studded Weekender', subtitle: 'Trompe-l-oeil synthesizer PCB leather cabin duffle with pyramid stud straps', img: './assets/images/zenyx_studio_1762428176_3759842512232543831_58038908946.jpg', specs: { client: 'Zenyx Studio Objects (@zenyx_studio)', garment: 'Structured Weekender Cabin Bag', technique: 'Gloss Graphic Panel + Twin Pyramid-Studded Leather Straps', notes: 'Translates audio hardware aesthetics directly into structured travel luggage.' }, wbPos: { x: 960, y: 1230, rot: 2 } },
  { id: 'ZS25_PARIS_RACING', lot: 'LOT #19 // MOTORSPORT CAPSULE', category: 'streetwear', verified: true, badge: '✓ COLORBLOCK CAD', title: 'ZS No. 25 — Eiffel & Liberty Paddock Shirt', subtitle: 'Primary colorblocked collared shirt with architectural Paris travel artwork', img: './assets/images/zenyx_studio_1762543197_3760807379739345906_58038908946.jpg', specs: { client: 'Zenyx Studio International Drop', garment: 'Paneled Collared Short Sleeve Racing Shirt', technique: 'Multi-Panel Cut & Sew + High-Definition Architectural Print', notes: 'Pairs American stripe sleeves with Parisian postcard collage panels.' }, wbPos: { x: 1340, y: 1250, rot: -2 } },
  { id: 'FLAME_GOTHIC_HOODIE', lot: 'LOT #20 // HEAVY FLEECE DROP', category: 'concept', verified: true, badge: '✓ FRONT/BACK CAD', title: 'Zenyx — Gothic "B" Flame-Trim Full-Zip Hoodie', subtitle: 'Charcoal & crimson flame appliqué hoodie with scar-stitched contoured hood', img: './assets/images/zenyx_studio_1762176517_3757731446014920130_58038908946.jpg', specs: { client: 'Zenyx Studio Concept Lab', garment: '500 GSM Brushed Fleece Full-Zip', technique: 'Crimson Raglan Flame Appliqué + Cross-Stitch Hood Darts', notes: 'Matched front and back CAD plates detailing four-point chest star and back crest.' }, wbPos: { x: 1700, y: 920, rot: 3 } }
];

const projectsContainer = document.getElementById('projects-container');

function renderProjects(filter = 'all') {
  if (!projectsContainer) return;
  const list = filter === 'all'
    ? ARCHIVE_ITEMS
    : ARCHIVE_ITEMS.filter((item) => item.category === filter);

  projectsContainer.innerHTML = list.map((item) => `
    <article class="project-card" data-id="${item.id}">
      <div class="project-top-bar">
        <span>${item.lot}</span>
        <span class="${item.verified ? 'badge-verified' : 'badge-concept'}">${item.badge}</span>
      </div>
      <div class="project-media">
        <img src="${item.img}" alt="${item.title}" loading="lazy" decoding="async" />
        <div class="card-xray-specs">
          <div>
            <strong>DXF TECH-PACK SPECIFICATION // ${item.lot}</strong>
            <hr style="border-color: rgba(0,245,255,0.25); margin: 8px 0;" />
            <p>CLIENT: ${item.specs.client}</p>
            <p>GARMENT: ${item.specs.garment}</p>
            <p>TECHNIQUE: ${item.specs.technique}</p>
            <p style="margin-top:8px; color:#fff;">NOTE: ${item.specs.notes}</p>
          </div>
          <div>
            <span>SEAM ALLOWANCE: 12MM // GRAINLINE: VERTICAL ↑</span>
          </div>
        </div>
      </div>
      <div class="project-footer">
        <div>
          <h3>${item.title}</h3>
          <p>${item.subtitle}</p>
        </div>
        <button class="flip-btn" data-flip="${item.id}">[ FLIP SPEC SHEET ]</button>
      </div>
    </article>
  `).join('');

  projectsContainer.querySelectorAll('.flip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.project-card');
      card.classList.toggle('flipped');
      const isFlipped = card.classList.contains('flipped');
      btn.textContent = isFlipped ? '[ VIEW ARTWORK ]' : '[ FLIP SPEC SHEET ]';
      foley.tick(2050, 0.06);
    });
  });
}
renderProjects('all');

document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderProjects(btn.dataset.filter);
    foley.tick(1500, 0.06);
  });
});

/* ==========================================================================
   9. COMPLETE MASTER PRODUCTION VAULT (50+ ASSETS + LIGHTBOX)
   ========================================================================== */
const MASTER_VAULT_ASSETS = [
  { src: './assets/images/qing_madi_tracksuit_1.jpg', title: 'Qing Madi Jet Tracksuit Fitting', cat: 'artist', tag: 'TOUR JET' },
  { src: './assets/images/kfmd_3.jpg', title: 'Qing Madi KFMD Sleeve Laugh', cat: 'artist', tag: 'TOUR JET' },
  { src: './assets/images/bleest_gwagon_campaign_crew.jpg', title: 'BLEEST G-Wagon 10-Model Fleet', cat: 'shoots', tag: 'STREET FLEET' },
  { src: './assets/images/bleest_gwagon_trio.jpg', title: 'BLEEST G-Wagon Trio Hood Focus', cat: 'shoots', tag: 'CAMPAIGN' },
  { src: './assets/images/jstr_tracksuit_1.jpg', title: 'JSTR "Lost In Your Love" Dual Suit', cat: 'streetwear', tag: 'STUDIO LOOKBOOK' },
  { src: './assets/images/jstr_tracksuit_2.jpg', title: 'JSTR Studio Motion Editorial', cat: 'shoots', tag: 'MOTION BLUR' },
  { src: './assets/images/jstr_love_letter_tracksuits.jpg', title: 'JSTR "Love Letter" 3-Suit Lineup', cat: 'streetwear', tag: 'CUT & SEW' },
  { src: './assets/images/jstr_3.jpg', title: 'JSTR Red Room 3-Panel Campaign', cat: 'shoots', tag: 'EDITORIAL' },
  { src: './assets/images/london_leather_pant_front.jpg', title: 'Producer London Cross Hardware Front', cat: 'artist', tag: 'PRODUCER LONDON' },
  { src: './assets/images/london_leather_pant_back.jpg', title: 'Producer London Cross Pocket Rear', cat: 'artist', tag: 'PRODUCER LONDON' },
  { src: './assets/images/snowfall_tee_2.jpg', title: 'Snowfall Crimson Graphic Tee', cat: 'streetwear', tag: 'EDITORIAL' },
  { src: './assets/images/snowfall_88_polo_trio.jpg', title: 'Snowfall 88 Knit Polo Trio', cat: 'streetwear', tag: 'KNITWEAR' },
  { src: './assets/images/snowfall_88_polo_back.jpg', title: 'Snowfall 88 Equestrian Back Number', cat: 'streetwear', tag: 'BACK PRINT' },
  { src: './assets/images/snowfall_bts_camera_check.jpg', title: 'Snowfall On-Set DSLR Cam Check', cat: 'shoots', tag: 'BTS LOG' },
  { src: './assets/images/clbm_northern_4.jpg', title: 'CLBM Northern Calligraphy Polo', cat: 'streetwear', tag: 'EQUESTRIAN' },
  { src: './assets/images/clbm_northern_1.jpg', title: 'CLBM Northern Studio Lookbook', cat: 'shoots', tag: 'STUDIO' },
  { src: './assets/images/saint_eon_gallery_shoot.jpg', title: 'Saint Eon Minimal Gallery Shoot', cat: 'shoots', tag: 'GALLERY' },
  { src: './assets/images/saint_eon_tee_closeup.jpg', title: 'Saint Eon Angle Print Close-up', cat: 'streetwear', tag: 'SCREENPRINT' },
  { src: './assets/images/mm1034_tee_1.jpg', title: '$MM 1034 Eagle Emblem Shoot', cat: 'streetwear', tag: 'STREETWEAR' },
  { src: './assets/images/liberated_horse_coastal.jpg', title: 'Liberated Coastal Horseback Shoot', cat: 'shoots', tag: 'EQUESTRIAN' },
  { src: './assets/images/liberated_horse_closeup.jpg', title: 'Liberated Pan-African Close-up', cat: 'shoots', tag: 'EDITORIAL' },
  { src: './assets/images/fly_fashion_lookbook_sitting.jpg', title: 'Fly Fashion Zip-Flare Sweatpants', cat: 'streetwear', tag: 'FLARE SWEATS' },
  { src: './assets/images/fly_fashion_lookbook_standing.jpg', title: 'Fly Fashion Standing Lookbook', cat: 'streetwear', tag: 'STAR BEANIE' },
  { src: './assets/images/2sexcy_waffle_longsleeve.jpg', title: '2SEXCY Thermal Waffle Long Sleeve', cat: 'streetwear', tag: 'Y2K MOTO' },
  { src: './assets/images/kfmd_beanie_2.jpg', title: 'Qing Madi — Customized KFMD Beanie Look', cat: 'artist', tag: 'KFMD BEANIE' },
  { src: './assets/images/qing_madi_merch_2.png', title: 'Qing Madi KFMD Ludo Vector Plate', cat: 'cad', tag: 'VECTOR CAD' },
  { src: './assets/images/qing_madi_merch_1.jpg', title: 'Qing Madi Customized KFMD Beanie 2D CAD', cat: 'cad', tag: 'BEANIE CAD' },
  { src: './assets/images/qing_madi_merch_3.png', title: 'Qing Madi Tour Graphic Plate III', cat: 'cad', tag: 'VECTOR ART' },
  { src: './assets/images/qing_madi_merch_4.png', title: 'Qing Madi Tour Graphic Plate IV', cat: 'cad', tag: 'VECTOR ART' },
  { src: './assets/images/qing_madi_merch_5.png', title: 'Qing Madi Tour Graphic Plate V', cat: 'cad', tag: 'VECTOR ART' },
  { src: './assets/images/kfmd_beanie_1.jpg', title: 'KFMD Knit Beanie Spec Sheet', cat: 'cad', tag: 'HEADWEAR CAD' },
  { src: './assets/images/kfmd_2.jpg', title: 'Qing Madi Jet Side Piping Detail', cat: 'artist', tag: 'TOUR JET' },
  { src: './assets/images/kfmd_4.jpg', title: 'Jet Cabin iPad Fitting POV', cat: 'artist', tag: 'BTS FITTING' },
  { src: './assets/images/GO_CRAZY_London_1.jpg', title: 'London "GO CRAZY" Front Moto CAD', cat: 'cad', tag: 'LEATHER CAD' },
  { src: './assets/images/GO_CRAZY_London_2.jpg', title: 'London "GO CRAZY" Rear Moto CAD', cat: 'cad', tag: 'LEATHER CAD' },
  { src: './assets/images/clbm_northern_2.jpg', title: 'CLBM Northern Capsule Lookbook II', cat: 'shoots', tag: 'CAPSULE' },
  { src: './assets/images/clbm_northern_3.jpg', title: 'CLBM Northern Capsule Lookbook III', cat: 'shoots', tag: 'CAPSULE' },
  { src: './assets/images/snowfall_tee_1.jpg', title: 'Snowfall Heavyweight Tee Spec I', cat: 'cad', tag: 'STREETWEAR CAD' },
  { src: './assets/images/snowfall_tee_3.jpg', title: 'Snowfall Heavyweight Tee Spec III', cat: 'cad', tag: 'STREETWEAR CAD' },
  { src: './assets/images/snowfall_tee_4.jpg', title: 'Snowfall Heavyweight Tee Spec IV', cat: 'cad', tag: 'STREETWEAR CAD' },
  { src: './assets/images/mm1034_tee_2.jpg', title: '$MM 1034 Graphic Plate Detail', cat: 'cad', tag: 'STREETWEAR CAD' },
  { src: './assets/images/mm1034_tee_3.jpg', title: '$MM 1034 Back Print Spec', cat: 'cad', tag: 'STREETWEAR CAD' },
  { src: './assets/images/MOWALOLA_CONCEPT_1.jpg', title: 'Mowalola Star Cap Concept Study', cat: 'cad', tag: 'STUDIO LAB' },
  { src: './assets/images/mowalola_2.png', title: 'Mowalola Silhouette Study II', cat: 'cad', tag: 'STUDIO LAB' },
  { src: './assets/images/mowalola_3.png', title: 'Mowalola Denim Texture Spec', cat: 'cad', tag: 'STUDIO LAB' },
  { src: './assets/images/RAVE_BAG_1.jpg', title: 'Rave Bag Graphic Crossbody Concept', cat: 'cad', tag: 'STUDIO LAB' },
  { src: './assets/images/RUNWAY_1.jpg', title: 'Jacquard Runway Volume Study I', cat: 'shoots', tag: 'STUDIO LAB' },
  { src: './assets/images/RUNWAY_2.jpg', title: 'Jacquard Runway Volume Study II', cat: 'shoots', tag: 'STUDIO LAB' },
  { src: './assets/images/ZTTW_JERSEY_1.jpg', title: 'Zenith To The World Jersey Spec', cat: 'cad', tag: 'STUDIO LAB' },
  { src: './assets/images/1794453723671.jpeg', title: 'Tactical Bomber & Skull Gloves (Zenyx Star Emblem)', cat: 'streetwear', tag: 'STAR EMBLEM' },
  { src: './assets/images/zenyx_studio_1785937969_3957055943046338100_58038908946.jpg', title: 'Zenyx Studio Editorial Campaign Vol. 1', cat: 'shoots', tag: 'EDITORIAL' },
  { src: './assets/images/zenyx_studio_1788583013_3979243446813732759_58038908946.jpg', title: 'Zenyx Atelier Cut & Sew Silhouette A', cat: 'cad', tag: 'PATTERN ARCH' },
  { src: './assets/images/zenyx_studio_1788583013_3979243447719805989_58038908946.jpg', title: 'Zenyx Atelier Cut & Sew Silhouette B', cat: 'cad', tag: 'PATTERN ARCH' },
  { src: './assets/images/zenyx_studio_1788583013_3979243447811897150_58038908946.jpg', title: 'Zenyx Pattern & Hardware Spec', cat: 'cad', tag: 'HARDWARE CAD' },
  { src: './assets/images/zenyx_studio_1788583013_3979243447988225277_58038908946.jpg', title: 'Zenyx Finished Garment Construction', cat: 'streetwear', tag: 'STREETWEAR' },
  { src: './assets/images/zenyx_studio_1789541498_3987284018061120304_58038908946.jpg', title: 'Zenyx Seasonal Lookbook Frame 01', cat: 'shoots', tag: 'CAMPAIGN' },
  { src: './assets/images/zenyx_studio_1789541498_3987284020938518223_58038908946.jpg', title: 'Zenyx Seasonal Lookbook Frame 02', cat: 'shoots', tag: 'CAMPAIGN' },
  { src: './assets/images/zenyx_studio_1789541498_3987284023027317586_58038908946.jpg', title: 'Zenyx Precision Stitching Macro', cat: 'shoots', tag: 'BTS STITCH' },
  { src: './assets/images/zenyx_studio_1789541498_3987284027079114818_58038908946.jpg', title: 'Zenyx Studio Fitting Session Notes', cat: 'shoots', tag: 'FITTING BTS' },
  { src: './assets/images/zenyx_studio_1792236766_4009893388548573703_58038908946.jpg', title: 'Zenyx Outerwear Construction Profile', cat: 'streetwear', tag: 'CUT & SEW' },
  { src: './assets/images/zenyx_studio_1792406683_4011317001160125309_58038908946.jpg', title: 'Zenyx Heavyweight Tech Fleece Profile', cat: 'streetwear', tag: 'TECH FLEECE' },
  { src: './assets/images/1794881614951.jpeg', title: 'Zenyx Grid Spec Piped Hooded Tracksuit CAD', cat: 'cad', tag: 'GRID SPEC CAD' },
  { src: './assets/images/zenyx_studio_1753370892_3683864510879319395_58038908946.jpg', title: 'Acid-Lime Camo Star-Sigil Crop Top', cat: 'artist', tag: 'CAMO CAPSULE' },
  { src: './assets/images/zenyx_studio_1753370892_3683864510896217984_58038908946.jpg', title: 'Acid-Lime Camo Motocross V-Neck Jersey', cat: 'artist', tag: 'CAMO CAPSULE' },
  { src: './assets/images/zenyx_studio_1753370892_3683864511198140830_58038908946.jpg', title: 'Acid-Lime Camo Star-Sigil Mesh Shorts', cat: 'artist', tag: 'CAMO CAPSULE' },
  { src: './assets/images/zenyx_studio_1754507963_3693402946543869268_58038908946.jpg', title: '"69" Racing Crimson-Star 4-View Trucker Cap CAD', cat: 'cad', tag: 'HEADWEAR CAD' },
  { src: './assets/images/zenyx_studio_1754507963_3693402946552436423_58038908946.jpg', title: 'Zenyx Filigree Paisley Suede Mule Slides', cat: 'streetwear', tag: 'FOOTWEAR SPEC' },
  { src: './assets/images/zenyx_studio_1754507963_3693402946552446165_58038908946.jpg', title: 'KFMD "69" Racing Multi-Patch Trucker Cap CAD', cat: 'artist', tag: 'KFMD HEADWEAR' },
  { src: './assets/images/zenyx_studio_1756553049_3710558372085929223_58038908946.jpg', title: '"HALL OF FAME" WBC Champions Vintage Tee', cat: 'streetwear', tag: 'VINTAGE GRAPHIC' },
  { src: './assets/images/zenyx_studio_1756553049_3710558372413050336_58038908946.jpg', title: '"HALL OF FAME" Boxing Legends Graphic Plate', cat: 'cad', tag: 'ARTWORK PLATE' },
  { src: './assets/images/zenyx_studio_1756852656_3713071657997837354_58038908946.jpg', title: 'Pin-Up Racing Oval Crest Vector Emblem', cat: 'cad', tag: 'VECTOR EMBLEM' },
  { src: './assets/images/zenyx_studio_1756852656_3713071657997857310_58038908946.jpg', title: 'Pin-Up Racing Oval Crest Black Heavy Tee', cat: 'streetwear', tag: 'GRAPHIC TEE' },
  { src: './assets/images/zenyx_studio_1756852656_3713071658677368982_58038908946.jpg', title: 'Pin-Up Racing Oval Crest White Heavy Tee', cat: 'streetwear', tag: 'GRAPHIC TEE' },
  { src: './assets/images/zenyx_studio_1757013190_3714418318351281824_58038908946.jpg', title: '"Trikko" Emerald & Crimson Football Kit Jersey', cat: 'streetwear', tag: 'SPORTS KIT' },
  { src: './assets/images/zenyx_studio_1757186772_3715874426299413212_58038908946.jpg', title: 'Zenyx Iris-Eye Studded Chrome-Buckle Belt', cat: 'streetwear', tag: 'HARDWARE BELT' },
  { src: './assets/images/zenyx_studio_1757512177_3718604127535160163_58038908946.jpg', title: '"69 Zenyx Studio" Charcoal Camo V-Neck Jersey', cat: 'streetwear', tag: 'MOTO JERSEY' },
  { src: './assets/images/zenyx_studio_1758932506_3730518703281301000_58038908946.jpg', title: 'ZENYX RACING Crimson-Piped Moto Pullover CAD', cat: 'cad', tag: 'RACING CAD' },
  { src: './assets/images/zenyx_studio_1759863764_3738330667520886666_58038908946.jpg', title: 'Emerald Heraldic Crest Diagonal-Stripe Rugger', cat: 'streetwear', tag: 'CUT & SEW POLO' },
  { src: './assets/images/zenyx_studio_1759974131_3739256494538385265_58038908946.jpg', title: '"THIRSTY" Sakura Floral Contrast Camp Shirt', cat: 'streetwear', tag: 'BOTANICAL SHIRT' },
  { src: './assets/images/zenyx_studio_1761299220_3750372144015002150_58038908946.jpg', title: 'Light-Wash Red-Script Wide Bootcut Denim CAD', cat: 'cad', tag: 'DENIM CAD' },
  { src: './assets/images/zenyx_studio_1761756584_3754208788119827393_58038908946.jpg', title: 'ZENYX "RACER" Crimson & Cobalt Raglan Jersey', cat: 'cad', tag: 'MOTO CAD' },
  { src: './assets/images/zenyx_studio_1761896184_3755379837578532894_58038908946.jpg', title: 'JSTR "Lost In Your Love" Annotated Tech Pack', cat: 'cad', tag: 'JSTR TECH PACK' },
  { src: './assets/images/zenyx_studio_1761896184_3755379837578538081_58038908946.jpg', title: 'JSTR "Lost In Your Love" Street Wall Lookbook', cat: 'shoots', tag: 'STREET EDITORIAL' },
  { src: './assets/images/zenyx_studio_1762176517_3757731446014896433_58038908946.jpg', title: 'Gothic "B" Flame-Trim Full-Zip Hoodie Front CAD', cat: 'cad', tag: 'FLEECE CAD' },
  { src: './assets/images/zenyx_studio_1762176517_3757731446014920130_58038908946.jpg', title: 'Gothic "B" Flame-Trim Scar-Hood Back CAD', cat: 'cad', tag: 'FLEECE CAD' },
  { src: './assets/images/zenyx_studio_1762428176_3759842512232543831_58038908946.jpg', title: 'ZENYX Synth-Board Studded Leather Weekender', cat: 'streetwear', tag: 'HARDWARE BAG' },
  { src: './assets/images/zenyx_studio_1762543197_3760807379420637490_58038908946.jpg', title: 'ZS No. 25 Liberty & Paris Paddock Jacket Back', cat: 'cad', tag: 'PADDOCK CAD' },
  { src: './assets/images/zenyx_studio_1762543197_3760807379739345906_58038908946.jpg', title: 'ZS No. 25 Eiffel Tower Heraldic Racing Front', cat: 'cad', tag: 'PADDOCK CAD' },
  { src: './assets/images/zenyx_studio_1762679670_3761952194153685901_58038908946.jpg', title: 'Mowalola Chrome-Chain Custom Skateboard Deck', cat: 'shoots', tag: 'OBJECTS ARCHIVE' },
  { src: './assets/images/zenyx_studio_1762893465_3763745638605950307_58038908946.jpg', title: 'Renaissance Over-Dyed Distressed Flare Denim', cat: 'streetwear', tag: 'DISTRESSED DENIM' },
  { src: './assets/images/zenyx_studio_1762953349_3764247982091332272_58038908946.jpg', title: 'Chrome Eyelet & Bullet-Hole Studio Weekender', cat: 'streetwear', tag: 'HARDWARE BAG' },
  { src: './assets/images/zenyx_studio_1763046363_3765028243649344213_58038908946.jpg', title: 'Monochrome-Magenta Brushstroke Weekender Bag', cat: 'streetwear', tag: 'CARRYALL SPEC' },
  { src: './assets/images/zenyx_studio_1763295768_3767120401265116040_58038908946.jpg', title: 'Stars & Stripes Collage Camo Carpenter Pant', cat: 'shoots', tag: 'WORKWEAR DENIM' },
  { src: './assets/images/zenyx_studio_1763420388_3768165793150803347_58038908946.jpg', title: 'Mowalola Portrait Punk Collage Duffle Bag', cat: 'streetwear', tag: 'CONCEPT BAG' },
  { src: './assets/images/zenyx_studio_1764027573_3773259231139481279_58038908946.jpg', title: 'Baroque Classical Oil-Painting Zip Camp Shirt', cat: 'streetwear', tag: 'CUT & SEW SHIRT' },
  { src: './assets/images/zenyx_studio_1764411341_3776478502913068882_58038908946.jpg', title: 'Acid-Wash Corset-Ribbed Hoodie Prototype', cat: 'streetwear', tag: 'HEAVY KNIT' },
  { src: './assets/images/zenyx_studio_1765193572_3783040333798456833_58038908946.jpg', title: 'Monochrome Zine Collage Baggy Work Trousers', cat: 'streetwear', tag: 'COLLAGE DENIM' },
  { src: './assets/images/zenyx_studio_1766410540_3793249000493719631_58038908946.jpg', title: 'Curved-Piping Tracksuit CAD — Obsidian Noir', cat: 'cad', tag: 'TRACKSUIT CAD' },
  { src: './assets/images/zenyx_studio_1766410540_3793249000502125995_58038908946.jpg', title: 'Curved-Piping Tracksuit CAD — Frost Chalk', cat: 'cad', tag: 'TRACKSUIT CAD' },
  { src: './assets/images/zenyx_studio_1767537888_3802705884049053189_58038908946.jpg', title: 'Cross-Pierced Union-Flag Pyramid-Stud Cap', cat: 'shoots', tag: 'HARDWARE CAP' },
  { src: './assets/images/zenyx_studio_1771271755_3834026705547741987_58038908946.jpg', title: 'Classical Fresco Tapestry Aged Weekender', cat: 'shoots', tag: 'TAPESTRY BAG' },
  { src: './assets/images/zenyx_studio_1773490381_3852638193027962842_58038908946.jpg', title: 'Graphic Comic Noir Tactical Utility Backpack', cat: 'streetwear', tag: 'UTILITY PACK' },
  { src: './assets/images/zenyx_studio_1775176068_3866778549826891950_58038908946.jpg', title: 'Moto Heritage Billiard-8 Leather Weekender', cat: 'streetwear', tag: 'MOTO CARRYALL' },
  { src: './assets/images/zenyx_studio_1776604126_3878758032502994826_58038908946.jpg', title: 'Zenyx Flag-Waistband Script Selvedge Jorts CAD', cat: 'cad', tag: 'DENIM CAD' },
  { src: './assets/images/zenyx_studio_1780114664_3908205962192242333_58038908946.jpg', title: 'Leopard-Camo Cross-Clasp Feather-Hem Denim', cat: 'streetwear', tag: 'HARDWARE DENIM' },
  { src: './assets/images/zenyx_studio_1780314977_3909887072387216996_58038908946.jpg', title: 'Monochrome Vintage Music Collage Waffle Longsleeve', cat: 'streetwear', tag: 'WAFFLE KNIT' },
  { src: './assets/images/zenyx_studio_1781431965_3919257112181998836_58038908946.jpg', title: 'Pitch-Black "Irregular Character" Studded Clog', cat: 'streetwear', tag: 'HARDWARE CLOG' },
  { src: './assets/images/zenyx_studio_1784805491_3947556247114570914_58038908946.jpg', title: 'Cast-Clasp Graphic Cinema Fur-Hooded Jacket', cat: 'streetwear', tag: 'HARDWARE SHELL' },
  { src: './assets/images/zenyx_studio_1784890028_3948265408089297825_58038908946.jpg', title: 'Archive Grunge Pyramid-Studded Leather Duffle', cat: 'streetwear', tag: 'HARDWARE DUFFLE' },
  { src: './assets/images/zenyx_studio_1785497971_3953364974090576762_58038908946.jpg', title: 'Sun-Bleached Studded Hem & Triple-Patch Hoodie', cat: 'streetwear', tag: 'HEAVY FLEECE' },
  { src: './assets/images/alpha_streetwear_backprint.jpg', title: 'ALPHA Lead Never Follow Backprint Tee', cat: 'streetwear', tag: 'SCREENPRINT TEE' }
];

const vaultGrid = document.getElementById('vault-grid');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxTag = document.getElementById('lightbox-tag');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');

function openLightbox(src, caption, tag) {
  if (!lightbox || !lightboxImg) return;
  lightboxImg.src = src;
  if (lightboxTag) lightboxTag.textContent = tag || 'ZENYX ARCHIVE';
  if (lightboxCaption) lightboxCaption.textContent = caption || '';
  lightbox.classList.add('is-open');
  lightbox.setAttribute('aria-hidden', 'false');
  foley.click(1100);
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('is-open');
  lightbox.setAttribute('aria-hidden', 'true');
  foley.click(700);
}

if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightbox) {
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});

const vaultPagination = document.getElementById('vault-pagination');
const VAULT_PAGE_SIZE = 24;
let vaultCurrentFilter = 'all';
let vaultVisibleCount = 18;

function updateVaultFilterCounts() {
  const counts = {
    all: MASTER_VAULT_ASSETS.length,
    cad: MASTER_VAULT_ASSETS.filter((i) => i.cat === 'cad').length,
    artist: MASTER_VAULT_ASSETS.filter((i) => i.cat === 'artist').length,
    streetwear: MASTER_VAULT_ASSETS.filter((i) => i.cat === 'streetwear').length,
    shoots: MASTER_VAULT_ASSETS.filter((i) => i.cat === 'shoots').length
  };
  const labels = {
    all: `ALL PIECES (${counts.all})`,
    cad: `2D SKETCHES & CAD (${counts.cad})`,
    artist: `ARTIST WORK (${counts.artist})`,
    streetwear: `STREETWEAR & BAGS (${counts.streetwear})`,
    shoots: `CAMPAIGN SHOOTS (${counts.shoots})`
  };
  document.querySelectorAll('#vault-filters .vault-btn').forEach((btn) => {
    const key = btn.dataset.vault;
    if (labels[key]) btn.textContent = labels[key];
  });
}

function renderVault(filter = 'all', resetLimit = true) {
  if (!vaultGrid) return;
  vaultCurrentFilter = filter;
  if (resetLimit) vaultVisibleCount = 18;

  const list = filter === 'all'
    ? MASTER_VAULT_ASSETS
    : MASTER_VAULT_ASSETS.filter((item) => item.cat === filter);

  const visible = list.slice(0, vaultVisibleCount);
  vaultGrid.innerHTML = visible.map((item) => `
    <article class="vault-card" data-src="${item.src}" data-title="${item.title}" data-tag="${item.tag}" title="Click to view ${item.title} full size">
      <img src="${item.src}" alt="${item.title}" class="vault-thumb" loading="lazy" decoding="async" />
      <div class="vault-meta">
        <strong>${item.title}</strong>
        <span>${item.tag}</span>
      </div>
    </article>
  `).join('');

  vaultGrid.querySelectorAll('.vault-card').forEach((card) => {
    card.addEventListener('click', () => {
      openLightbox(card.dataset.src, card.dataset.title, card.dataset.tag);
    });
  });

  if (vaultPagination) {
    const remaining = Math.max(0, list.length - visible.length);
    if (remaining > 0) {
      const nextStep = Math.min(VAULT_PAGE_SIZE, remaining);
      vaultPagination.innerHTML = `
        <button type="button" class="vault-load-more-btn" id="vault-load-more" title="Reveal next batch of studio images">[ SHOW ${nextStep} MORE PIECES (${remaining} LEFT) ]</button>
        <span class="vault-status-note">SHOWING ${visible.length} OF ${list.length}</span>
      `;
      document.getElementById('vault-load-more')?.addEventListener('click', () => {
        vaultVisibleCount += VAULT_PAGE_SIZE;
        renderVault(vaultCurrentFilter, false);
        foley.click(1120);
      });
    } else {
      vaultPagination.innerHTML = `<span class="vault-status-note">SHOWING ALL ${list.length} PIECES IN THIS CATEGORY</span>`;
    }
  }
}

updateVaultFilterCounts();
renderVault('all');

document.querySelectorAll('#vault-filters .vault-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#vault-filters .vault-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderVault(btn.dataset.vault, true);
    foley.click(1050);
  });
});

/* ==========================================================================
   10. INFINITE SPATIAL WORKBENCH MODE
   ========================================================================== */
const wbSection = document.getElementById('workbench-section');
const wbViewport = document.getElementById('workbench-viewport');
const wbCanvas = document.getElementById('workbench-canvas');
const radarFrustum = document.getElementById('radar-frustum');
const btnViewMode = document.getElementById('btn-view-mode');

let wbState = { open: false, x: -60, y: -40, scale: 0.85, dragging: false, sx: 0, sy: 0 };

function populateWorkbench() {
  if (!wbCanvas) return;
  wbCanvas.innerHTML = ARCHIVE_ITEMS.map((item) => `
    <div class="wb-polaroid" style="left:${item.wbPos.x}px; top:${item.wbPos.y}px; transform:rotate(${item.wbPos.rot}deg);" data-id="${item.id}">
      <img src="${item.img}" alt="${item.title}" loading="lazy" decoding="async" />
      <strong>${item.title}</strong>
      <span>${item.lot} • CLICK TO INSPECT SPEC</span>
    </div>
  `).join('');

  wbCanvas.querySelectorAll('.wb-polaroid').forEach((card) => {
    card.addEventListener('click', () => {
      const item = ARCHIVE_ITEMS.find((i) => i.id === card.dataset.id);
      if (!item) return;
      foley.tick(2300, 0.07);
      openLightbox(
        item.img,
        `${item.title} — ${item.specs.client} (${item.specs.garment} // ${item.specs.technique})`,
        item.lot
      );
    });
  });
}
populateWorkbench();

function updateWorkbenchTransform() {
  if (!wbCanvas) return;
  wbCanvas.style.transform = `translate3d(${wbState.x}px, ${wbState.y}px, 0) scale(${wbState.scale})`;
  const rx = Math.max(0, Math.min(110, (-wbState.x / 2000) * 110));
  const ry = Math.max(0, Math.min(74, (-wbState.y / 1400) * 74));
  if (radarFrustum) {
    radarFrustum.style.left = `${rx}px`;
    radarFrustum.style.top = `${ry}px`;
  }
}

function toggleWorkbench(force) {
  wbState.open = typeof force === 'boolean' ? force : !wbState.open;
  if (wbSection) wbSection.hidden = !wbState.open;
  if (btnViewMode) {
    btnViewMode.classList.toggle('active', wbState.open);
    btnViewMode.textContent = wbState.open
      ? '[ WORKBENCH ACTIVE ⇄ EDITORIAL ]'
      : '[ WORKBENCH ⊞ ]';
  }
  if (wbState.open) updateWorkbenchTransform();
  foley.tick(1750, 0.08);
}

if (btnViewMode) btnViewMode.addEventListener('click', () => toggleWorkbench());
document.getElementById('wb-close')?.addEventListener('click', () => toggleWorkbench(false));
document.getElementById('wb-reset')?.addEventListener('click', () => {
  wbState.x = -60;
  wbState.y = -40;
  wbState.scale = 0.85;
  updateWorkbenchTransform();
});

if (wbViewport) {
  wbViewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.wb-polaroid')) return;
    wbState.dragging = true;
    wbState.sx = e.clientX - wbState.x;
    wbState.sy = e.clientY - wbState.y;
  });

  window.addEventListener('pointermove', (e) => {
    if (!wbState.dragging) return;
    wbState.x = Math.min(200, Math.max(-1800, e.clientX - wbState.sx));
    wbState.y = Math.min(150, Math.max(-1200, e.clientY - wbState.sy));
    updateWorkbenchTransform();
  });

  window.addEventListener('pointerup', () => {
    wbState.dragging = false;
  });

  wbViewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    wbState.scale = Math.min(1.5, Math.max(0.4, wbState.scale - e.deltaY * 0.0008));
    updateWorkbenchTransform();
  }, { passive: false });
}

/* ==========================================================================
   11. BOOKING FORM HANDLER
   ========================================================================== */
window.handleBookingSubmit = () => {
  foley.tick(2400, 0.09);
  const form = document.getElementById('booking-form');
  const name = form?.querySelector('input[type="text"]')?.value?.trim() || 'Client';
  const scope = form?.querySelector('select')?.value?.trim() || 'Custom Garment Inquiry';
  const details = form?.querySelector('textarea')?.value?.trim() || 'General inquiry';
  const brief = `ZENYX STUDIO COMMISSION BRIEF\nClient: ${name}\nScope: ${scope}\nDetails:\n${details}`;
  const msgEl = document.getElementById('booking-confirm-msg');
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(brief).catch(() => {});
    if (msgEl) msgEl.textContent = '✓ BRIEF COPIED TO CLIPBOARD — Paste into @zenyx_studio DM:';
  } else if (msgEl) {
    msgEl.textContent = '✓ BRIEF READY — Send to Ebun via @zenyx_studio DM:';
  }
  const confirmEl = document.getElementById('booking-confirm');
  if (confirmEl) confirmEl.hidden = false;
};

/* ==========================================================================
   12. STAGGERED SCROLL REVEAL OBSERVER (SLOW GRADUAL ATELIER ENTRANCE)
   ========================================================================== */
function initStaggeredScroll() {
  const sections = Array.from(document.querySelectorAll('.stagger-section'));
  if (!sections.length) return;

  function revealSection(sec) {
    if (sec.classList.contains('is-revealed')) return;
    sec.classList.add('is-revealed');
    // If caliper section, trigger teaser proof scrub once
    if (sec.classList.contains('caliper-section') && !sec.dataset.teaserRun) {
      sec.dataset.teaserRun = 'true';
      const handle = document.getElementById('caliper-handle');
      const clip = document.getElementById('caliper-clip');
      const readout = document.getElementById('caliper-readout');
      if (handle && clip && readout) {
        let start = null;
        function sweep(time) {
          if (!start) start = time;
          const progress = (time - start) / 1600;
          if (progress < 1) {
            const val = 50 + Math.sin(progress * Math.PI * 2) * 14;
            handle.style.left = `${val}%`;
            clip.style.setProperty('--caliper-pct', `${val}%`);
            readout.textContent = `${val.toFixed(1)}%`;
            requestAnimationFrame(sweep);
          } else {
            handle.style.left = '50%';
            clip.style.setProperty('--caliper-pct', '50%');
            readout.textContent = '50.0%';
          }
        }
        setTimeout(() => requestAnimationFrame(sweep), 650);
      }
    }
  }

  function revealVisibleSections() {
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    sections.forEach((sec) => {
      if (sec.classList.contains('is-revealed')) return;
      const rect = sec.getBoundingClientRect();
      if (rect.top < vh * 0.96 && rect.bottom > 0) {
        revealSection(sec);
      }
    });
  }

  if (!('IntersectionObserver' in window)) {
    sections.forEach(revealSection);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        revealSection(entry.target);
      }
    });
  }, {
    threshold: 0.01,
    rootMargin: '0px 0px -10px 0px'
  });

  sections.forEach((sec) => observer.observe(sec));
  window.addEventListener('scroll', revealVisibleSections, { passive: true });
  window.addEventListener('resize', revealVisibleSections, { passive: true });
  revealVisibleSections();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStaggeredScroll);
} else {
  initStaggeredScroll();
}
