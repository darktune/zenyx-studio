import { FoleyEngine } from '../../packages/core-engine/audio-foley.js';
import { ExperienceController } from '../../packages/core-engine/xray-mode.js';

/* ==========================================================================
   0. CORE ENGINE & FOLEY SOUND
   ========================================================================== */
const foley = new FoleyEngine();
const exp = new ExperienceController({
  totalArtifacts: 50,
  foley,
  onProgressChange: ({ count, total, percent }) => {
    // optional progress tracking
  }
});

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
    if (bpSlateLabel) bpSlateLabel.textContent = '2D BLUEPRINT: ON';
    foley.tick(1600, 0.1);
  } else {
    document.documentElement.removeAttribute('data-cad-slate');
    btnBlueprintSlate?.classList.remove('active');
    if (bpSlateLabel) bpSlateLabel.textContent = '2D CAD BLUEPRINT';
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
    realImg: './assets/images/qing_madi_jet_smile.jpg',
    cadImg: './assets/images/qing_madi_tracksuit_1.jpg',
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
    realImg: './assets/images/jstr_dual_studio_lookbook.jpg',
    cadImg: './assets/images/jstr_tracksuit_1.jpg',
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
      if (stageFlipText) stageFlipText.textContent = 'VIEW FLAT CAD SPEC';
    } else {
      stageImg.src = item.cadImg;
      stageImg.alt = item.cadAlt;
      if (stageBadgeText) stageBadgeText.textContent = item.cadBadge;
      if (stageFlipText) stageFlipText.textContent = 'VIEW REALITY SHOOT';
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
   6. LIQUID GLASS SPECIMEN LAB & TEXTILE ANATOMY (APPLE-INSPIRED REFRACTION & FOLEY)
   Inspired by: dashersw/liquid-glass-js, collidingScopes/liquid-logo, adeolaadeoti-portfolio
   ========================================================================== */
const SPECIMENS = {
  qm: {
    code: 'LOT #QM-480-TERRY',
    title: 'Qing Madi KFMD Metallic Concert Tracksuit',
    desc: 'Custom liquid-chrome foil bonded onto 480 GSM circular-knit French Terry. Engineered with oversized articulated raglan sleeves, anime-patch chest embroidery, and hand-finished satin neck taping.',
    img: './assets/images/qing_madi_tracksuit_1.jpg',
    weave: '480 GSM Loopback French Terry',
    finish: 'Liquid Silver Foil Transfer',
    seam: '12mm Triple-Needle Flat-Fell',
    hardware: 'Gunmetal Matte #8 YKK / Star Studs',
    hudLot: 'SPECIMEN #QM-480 // HIGH-STREET METALLIC'
  },
  snowfall: {
    code: 'LOT #SNOW-320-PIQUE',
    title: 'Snowfall 88 Structured Mercerized Polo',
    desc: 'High-density 320 GSM organic cotton piqué with custom heat-set rib collar designed to resist rolling. Features tonal micro-embroidery, split tennis hem, and mother-of-pearl buttons.',
    img: './assets/images/snowfall_red_tee_editorial.jpg',
    weave: '320 GSM Mercerized Organic Piqué',
    finish: 'Enzyme-Washed Matte Finish',
    seam: '8mm Overlocked Stretch Seam',
    hardware: 'Laser-Etched Natural Shell Buttons',
    hudLot: 'SPECIMEN #SNOW-320 // STRUCTURED PIQUÉ'
  },
  bleest: {
    code: 'LOT #BLST-520-FLEECE',
    title: 'BLEEST G-Wagon Campaign Oversized Crew',
    desc: 'Ultra-heavy 520 GSM loopback cotton fleece engineered for an architectural boxy silhouette. Custom rib gusseting along side seams and high-density puffed silicone typography.',
    img: './assets/images/bleest_gwagon_campaign_crew.jpg',
    weave: '520 GSM Heavy Loopback Fleece',
    finish: 'Vintage Carbon Pigment Wash',
    seam: 'Twin-Needle Topstitch + Interlock',
    hardware: 'Reinforced Ribbed Collar & Cuffs',
    hudLot: 'SPECIMEN #BLST-520 // ARCHITECTURAL FLEECE'
  },
  london: {
    code: 'LOT #LNDN-1.4MM-HIDE',
    title: 'London Runway Moto Leather Silhouette',
    desc: '1.4mm vegetable-tanned oil-washed cowhide engineered with articulated knee darting for motorcycle flex. Raw edge hem finish and heavy antiqued gunmetal hardware.',
    img: './assets/images/london_leather_pant_front.jpg',
    weave: '1.4mm Full-Grain Oil-Washed Cowhide',
    finish: 'Hand-Waxed Vintage Patina',
    seam: 'Heavy Tex-90 Bonded Nylon Stitched',
    hardware: 'YKK Antiqued Brass #10 Zippers',
    hudLot: 'SPECIMEN #LNDN-1.4MM // RUNWAY COWHIDE'
  }
};

let activeSpecimenKey = 'qm';

// DOM Elements
const specimenStage = document.getElementById('specimen-stage');
const specimenDisplay = document.getElementById('specimen-display');
const specimenMainImg = document.getElementById('specimen-main-img');
const liquidLoupe = document.getElementById('liquid-loupe');
const loupeZoom = document.getElementById('loupe-zoom');
const specimenHudLot = document.getElementById('specimen-hud-lot');
const specimenHudCoords = document.getElementById('specimen-hud-coords');
const glassRefractSlider = document.getElementById('glass-refract-slider');
const refractValTag = document.getElementById('refract-val-tag');

const specimenCode = document.getElementById('specimen-code');
const specimenTitle = document.getElementById('specimen-title');
const specimenDesc = document.getElementById('specimen-desc');
const specWeave = document.getElementById('spec-weave');
const specFinish = document.getElementById('spec-finish');
const specSeam = document.getElementById('spec-seam');
const specHardware = document.getElementById('spec-hardware');

// Initialize Loupe Zoom Background
function updateLoupeZoomSource(imgSrc) {
  if (loupeZoom) {
    loupeZoom.style.backgroundImage = `url('${imgSrc}')`;
  }
}
updateLoupeZoomSource(SPECIMENS.qm.img);

// --------------------------------------------------------------------------
// LIQUID GLASS LOUPE CURSOR CONTROLLER (dashersw/liquid-glass-js inspired)
// --------------------------------------------------------------------------
let targetLoupeX = 0;
let targetLoupeY = 0;
let currentLoupeX = 0;
let currentLoupeY = 0;
let isLoupeHovered = false;
let loupeRafId = null;

function renderLoupe() {
  if (!isLoupeHovered && Math.abs(targetLoupeX - currentLoupeX) < 0.1 && Math.abs(targetLoupeY - currentLoupeY) < 0.1) {
    loupeRafId = null;
    return;
  }

  // Smooth lerp for liquid inertia
  currentLoupeX += (targetLoupeX - currentLoupeX) * 0.22;
  currentLoupeY += (targetLoupeY - currentLoupeY) * 0.22;

  if (liquidLoupe && specimenDisplay) {
    liquidLoupe.style.transform = `translate(${currentLoupeX}px, ${currentLoupeY}px) translate(-50%, -50%)`;

    // Map percentage to zoom background
    const rect = specimenDisplay.getBoundingClientRect();
    const pctX = Math.max(0, Math.min(100, (currentLoupeX / rect.width) * 100));
    const pctY = Math.max(0, Math.min(100, (currentLoupeY / rect.height) * 100));
    if (loupeZoom) {
      loupeZoom.style.backgroundPosition = `${pctX}% ${pctY}%`;
    }

    if (specimenHudCoords) {
      specimenHudCoords.textContent = `LOUPE: ${Math.round(currentLoupeX)}px, ${Math.round(currentLoupeY)}px // MAG: 2.8X`;
    }
  }

  loupeRafId = requestAnimationFrame(renderLoupe);
}

function handleDisplayPointer(e) {
  if (!specimenDisplay) return;
  const rect = specimenDisplay.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;

  targetLoupeX = clientX - rect.left;
  targetLoupeY = clientY - rect.top;

  if (!isLoupeHovered) {
    isLoupeHovered = true;
    specimenDisplay.classList.add('is-active');
  }

  if (!loupeRafId) {
    loupeRafId = requestAnimationFrame(renderLoupe);
  }
}

if (specimenDisplay) {
  specimenDisplay.addEventListener('mousemove', handleDisplayPointer);
  specimenDisplay.addEventListener('mouseenter', handleDisplayPointer);
  specimenDisplay.addEventListener('mouseleave', () => {
    isLoupeHovered = false;
    specimenDisplay.classList.remove('is-active');
  });

  specimenDisplay.addEventListener('touchstart', (e) => {
    handleDisplayPointer(e);
  }, { passive: true });

  specimenDisplay.addEventListener('touchmove', (e) => {
    handleDisplayPointer(e);
  }, { passive: true });

  specimenDisplay.addEventListener('touchend', () => {
    isLoupeHovered = false;
    specimenDisplay.classList.remove('is-active');
  });
}

// Optical Refraction Index Slider
if (glassRefractSlider && refractValTag && liquidLoupe) {
  glassRefractSlider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value) / 100;
    let label = 'CROWN';
    if (val >= 1.70) label = 'SAPPHIRE';
    else if (val >= 1.50) label = 'FLINT';
    else if (val < 1.30) label = 'AIR / VACUUM';

    refractValTag.textContent = `η ${val.toFixed(2)} (${label})`;

    // Dynamically modulate caustic blur and contrast
    const blurPx = (val * 5.2).toFixed(1);
    const contrastVal = (1.0 + (val - 1.0) * 0.2).toFixed(2);
    liquidLoupe.style.backdropFilter = `blur(${blurPx}px) contrast(${contrastVal}) brightness(1.08) saturate(1.2)`;
    foley.tick(1200 + val * 200, 0.05);
  });
}

// --------------------------------------------------------------------------
// SPECIMEN SWITCHER CONTROLLER
// --------------------------------------------------------------------------
document.querySelectorAll('#specimen-switcher .model-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.specimen;
    const data = SPECIMENS[key];
    if (!data) return;

    activeSpecimenKey = key;
    document.querySelectorAll('#specimen-switcher .model-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    // Cross-fade image
    if (specimenMainImg) {
      specimenMainImg.style.opacity = '0';
      setTimeout(() => {
        specimenMainImg.src = data.img;
        updateLoupeZoomSource(data.img);
        specimenMainImg.style.opacity = '1';
      }, 160);
    }

    if (specimenCode) specimenCode.textContent = data.code;
    if (specimenTitle) specimenTitle.textContent = data.title;
    if (specimenDesc) specimenDesc.textContent = data.desc;
    if (specWeave) specWeave.textContent = data.weave;
    if (specFinish) specFinish.textContent = data.finish;
    if (specSeam) specSeam.textContent = data.seam;
    if (specHardware) specHardware.textContent = data.hardware;
    if (specimenHudLot) specimenHudLot.textContent = data.hudLot;

    foley.click(1250);
  });
});

// --------------------------------------------------------------------------
// ATELIER FOLEY PROCEDURAL AUDIO SYNTHESIZER (Web Audio API)
// --------------------------------------------------------------------------
class AtelierFoleySynth {
  constructor() {
    this.ctx = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Heavy tailor forged shears cut
  shear() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // White noise scrape
    const bufferSize = this.ctx.sampleRate * 0.18;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(800, now + 0.16);
    filter.Q.value = 4.0;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    // Sharp metallic blade strike tone
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1420, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.08);

    oscGain.gain.setValueAtTime(0.18, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);

    whiteNoise.start(now);
    osc.start(now);
    whiteNoise.stop(now + 0.2);
    osc.stop(now + 0.1);
  }

  // Industrial pneumatic steam iron hiss
  steam() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 0.55;

    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3800, now);
    filter.frequency.exponentialRampToValueAtTime(1200, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.02, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + duration);
  }

  // Heavy wooden loom shuttle and warp click
  loom() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(260, now);
    osc1.frequency.exponentialRampToValueAtTime(75, now + 0.12);
    gain1.gain.setValueAtTime(0.35, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);

    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(680, now + 0.06);
    osc2.frequency.exponentialRampToValueAtTime(180, now + 0.18);
    gain2.gain.setValueAtTime(0.22, now + 0.06);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);

    osc1.start(now);
    osc1.stop(now + 0.14);
    osc2.start(now + 0.06);
    osc2.stop(now + 0.2);
  }

  // Rapid metallic YKK zipper pull
  zipper() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const clicks = 8;
    for (let i = 0; i < clicks; i++) {
      const t = now + i * 0.022;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1100 + i * 140, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.018);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.02);
    }
  }
}

const atelierFoley = new AtelierFoleySynth();

document.querySelectorAll('.btn-foley').forEach((btn) => {
  btn.addEventListener('click', () => {
    const foleyType = btn.dataset.foley;
    if (typeof atelierFoley[foleyType] === 'function') {
      atelierFoley[foleyType]();
    }
    btn.classList.add('playing');
    setTimeout(() => btn.classList.remove('playing'), 220);
  });
});

// --------------------------------------------------------------------------
// LIQUID CHROME STAR EMBLEM CRUCIBLE (collidingScopes/liquid-logo inspired)
// Interactive 2D fluid spring-physics star simulation
// --------------------------------------------------------------------------
const liquidStarCanvas = document.getElementById('liquid-star-canvas');
let crucibleMode = 'chrome'; // 'chrome' | 'ferro' | 'glass'

function initLiquidStarCrucible() {
  if (!liquidStarCanvas) return;
  const ctx = liquidStarCanvas.getContext('2d');
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const width = liquidStarCanvas.clientWidth || 340;
  const height = liquidStarCanvas.clientHeight || 180;
  liquidStarCanvas.width = width * dpr;
  liquidStarCanvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  const centerX = width / 2;
  const centerY = height / 2;
  const outerR = Math.min(width, height) * 0.38;
  const innerR = outerR * 0.22;
  const numPoints = 32;

  // Generate 4-pointed star base geometry with high resolution
  const basePoints = [];
  const points = [];

  for (let i = 0; i < numPoints; i++) {
    const angle = (i / numPoints) * Math.PI * 2 - Math.PI / 2;
    // 4 sharp peaks at 0, pi/2, pi, 3pi/2
    const cos4 = Math.cos(4 * angle);
    const r = innerR + (outerR - innerR) * Math.pow(Math.max(0, cos4), 1.6);
    const bx = centerX + Math.cos(angle) * r;
    const by = centerY + Math.sin(angle) * r;

    basePoints.push({ x: bx, y: by, r });
    points.push({
      x: bx,
      y: by,
      vx: 0,
      vy: 0,
      angle
    });
  }

  let mouseX = -1000;
  let mouseY = -1000;
  let prevMouseX = -1000;
  let prevMouseY = -1000;
  let isPointerDown = false;

  function updatePointer(e) {
    const rect = liquidStarCanvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    prevMouseX = mouseX;
    prevMouseY = mouseY;
    mouseX = cx - rect.left;
    mouseY = cy - rect.top;
  }

  liquidStarCanvas.addEventListener('mousemove', updatePointer);
  liquidStarCanvas.addEventListener('mousedown', (e) => {
    isPointerDown = true;
    updatePointer(e);
    atelierFoley.loom();
  });
  window.addEventListener('mouseup', () => { isPointerDown = false; });
  liquidStarCanvas.addEventListener('mouseleave', () => {
    mouseX = -1000;
    mouseY = -1000;
  });

  liquidStarCanvas.addEventListener('touchstart', (e) => {
    isPointerDown = true;
    updatePointer(e);
    atelierFoley.loom();
  }, { passive: true });
  liquidStarCanvas.addEventListener('touchmove', updatePointer, { passive: true });
  liquidStarCanvas.addEventListener('touchend', () => {
    isPointerDown = false;
    mouseX = -1000;
    mouseY = -1000;
  });

  // Mode buttons
  document.querySelectorAll('.btn-crucible-mode').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.btn-crucible-mode').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      crucibleMode = btn.dataset.mode || 'chrome';
      atelierFoley.shear();
    });
  });

  let time = 0;

  function animate() {
    time += 0.028;
    ctx.clearRect(0, 0, width, height);

    // Physics update
    const mouseVx = (mouseX - prevMouseX) * 0.35;
    const mouseVy = (mouseY - prevMouseY) * 0.35;
    const interactRadius = isPointerDown ? 75 : 55;

    for (let i = 0; i < numPoints; i++) {
      const p = points[i];
      const bp = basePoints[i];

      // Subtle organic liquid idle wave
      const idleWave = Math.sin(time * 2 + i * 0.4) * 1.5;
      const targetX = bp.x + Math.cos(p.angle) * idleWave;
      const targetY = bp.y + Math.sin(p.angle) * idleWave;

      // Mouse displacement
      const dx = mouseX - p.x;
      const dy = mouseY - p.y;
      const dist = Math.hypot(dx, dy);

      if (dist < interactRadius && dist > 0) {
        const force = (1 - dist / interactRadius) * (isPointerDown ? 18 : 10);
        p.vx -= (dx / dist) * force - mouseVx * 0.4;
        p.vy -= (dy / dist) * force - mouseVy * 0.4;
      }

      // Spring restorative tension + viscous friction damping
      const tension = 0.075;
      const friction = 0.86;
      p.vx += (targetX - p.x) * tension;
      p.vy += (targetY - p.y) * tension;
      p.vx *= friction;
      p.vy *= friction;

      p.x += p.vx;
      p.y += p.vy;
    }

    // Draw Smooth Spline Star
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 0; i < numPoints; i++) {
      const p1 = points[i];
      const p2 = points[(i + 1) % numPoints];
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      ctx.quadraticCurveTo(p1.x, p1.y, midX, midY);
    }
    ctx.closePath();

    // Mode-specific liquid chrome / ferrofluid / glass styling
    if (crucibleMode === 'chrome') {
      const grad = ctx.createLinearGradient(0, centerY - outerR, width, centerY + outerR);
      grad.addColorStop(0, '#EAE9E6');
      grad.addColorStop(0.35, '#8C8882');
      grad.addColorStop(0.5, '#FFFFFF');
      grad.addColorStop(0.7, '#24211D');
      grad.addColorStop(1, '#B0ACA6');
      ctx.fillStyle = grad;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.45)';
      ctx.shadowBlur = 18;
      ctx.fill();

      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
    } else if (crucibleMode === 'ferro') {
      const rad = ctx.createRadialGradient(centerX, centerY, 5, centerX, centerY, outerR);
      rad.addColorStop(0, '#151312');
      rad.addColorStop(0.7, '#080706');
      rad.addColorStop(1, '#9E1B1B');
      ctx.fillStyle = rad;
      ctx.shadowColor = 'rgba(158, 27, 27, 0.65)';
      ctx.shadowBlur = 24;
      ctx.fill();

      ctx.lineWidth = 1.8;
      ctx.strokeStyle = '#9E1B1B';
      ctx.stroke();
    } else if (crucibleMode === 'glass') {
      const grad = ctx.createLinearGradient(centerX - outerR, centerY - outerR, centerX + outerR, centerY + outerR);
      grad.addColorStop(0, 'rgba(0, 229, 255, 0.45)');
      grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.65)');
      grad.addColorStop(1, 'rgba(255, 0, 128, 0.45)');
      ctx.fillStyle = grad;
      ctx.shadowColor = 'rgba(0, 229, 255, 0.55)';
      ctx.shadowBlur = 20;
      ctx.fill();

      ctx.lineWidth = 2.0;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.stroke();
    }

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

// Start liquid star crucible on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLiquidStarCrucible);
} else {
  initLiquidStarCrucible();
}
/* ==========================================================================
   7. CAD-TO-REALITY CALIPER SCRUBBER (4 CASES)
   ========================================================================== */
const CALIPER_CASES = {
  kfmd: {
    code: 'LOT #KFMD-2026',
    title: 'Qing Madi — KFMD Private Jet Tour Tracksuit',
    desc: 'Custom cut-and-sew wine/white windbreaker jacket with bold "KFMD" sleeve typography + anime-panel fleece track pants worn by Qing Madi onboard private charter flight.',
    client: 'Qing Madi (KFMD Imprint)',
    deliv: 'Windbreaker CAD, Anime Leg Pant, Ludo Tee',
    fabric: 'Waterproof Taslan Nylon + Sublimated Fleece',
    proof: 'Private Jet Charter Session (Lagos ⇄ Int\'l Tour)',
    beforeImg: './assets/images/qing_madi_tracksuit_1.jpg',
    afterImg: './assets/images/qing_madi_jet_smile.jpg',
    proofImg: './assets/images/qing_madi_jet_laugh.jpg',
    proofDesc: 'Qing Madi laughing onboard private jet showing custom "KFMD" sleeve embroidery.',
    leftLabel: 'STAGE A: 2D VECTOR FLAT CAD SPEC',
    rightLabel: 'STAGE B: PHYSICAL GARMENT ON TOUR JET'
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
    beforeImg: './assets/images/jstr_tracksuit_1.jpg',
    afterImg: './assets/images/jstr_dual_studio_lookbook.jpg',
    proofImg: './assets/images/jstr_studio_motion_blur.jpg',
    proofDesc: 'Studio motion blur capture showing full dual-colorway draping.',
    leftLabel: 'STAGE A: 2D FLAT PIPING & HARDWARE CAD',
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
  }
};

const caliperStage = document.getElementById('caliper-stage');
const caliperClip = document.getElementById('caliper-clip');
const caliperHandle = document.getElementById('caliper-handle');
const caliperReadout = document.getElementById('caliper-readout');
let caliperDragging = false;

function setCaliperPercent(pct) {
  const clamped = Math.max(4, Math.min(96, pct));
  if (caliperClip) caliperClip.style.width = `${clamped}%`;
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
  { id: 'KFMD_JET_TRACKSUIT', lot: 'LOT #01 // ARTIST TOUR CAPSULE', category: 'artist', verified: true, badge: '✓ WORN ON PRIVATE JET', title: 'Qing Madi — KFMD Private Jet Tour Tracksuit', subtitle: 'Custom wine/white windbreaker & anime-strip lounge pant worn on charter flight', img: './assets/images/qing_madi_jet_smile.jpg', specs: { client: 'Qing Madi (KFMD Imprint)', garment: '2-Piece Cut & Sew Tour Tracksuit', technique: 'Contrast Taslan Windbreaker + Sublimated Anime Leg Patch', notes: 'Photographed onboard international tour flight; bold KFMD left sleeve embroidery.' }, wbPos: { x: 120, y: 100, rot: -2 } },
  { id: 'LONDON_CROSS_DENIM', lot: 'LOT #02 // PRODUCER WARDROBE', category: 'artist', verified: true, badge: '✓ PRODUCER LONDON', title: 'London — Custom Cross Hardware Tailored Denim', subtitle: '14oz black twill denim with cast cross pocket hardware & studded leather belt', img: './assets/images/london_leather_pant_front.jpg', specs: { client: 'Producer London (Go Crazy Brand / Rema Producer)', garment: 'Heavyweight Tailored Denim Trouser', technique: 'Custom Cast Alloy Cross Pocket Hardware + Rivet Reinforcement', notes: 'Front and rear cross pocket details engineered for Nigerian hitmaker London.' }, wbPos: { x: 480, y: 80, rot: 3 } },
  { id: 'BLEEST_GWAGON', lot: 'LOT #03 // STREETWEAR CAMPAIGN', category: 'streetwear', verified: true, badge: '✓ 10-MODEL FLEET CAMPAIGN', title: 'BLEEST — Rhinestone Constellation Zip Hoodies', subtitle: 'Full-drop street campaign staged around matte-black Mercedes-AMG G-Wagon', img: './assets/images/bleest_gwagon_campaign_crew.jpg', specs: { client: 'BLEEST Brand', garment: 'Heavy French Terry Full-Zip Hoodie (500 GSM)', technique: 'All-Over Heat-Set Glass Rhinestones + Puffed Chest Logo', notes: 'Directed and engineered for a 10-model urban fleet editorial.' }, wbPos: { x: 840, y: 120, rot: -3 } },
  { id: 'JSTR_DUAL_SUIT', lot: 'LOT #04 // CUT & SEW PRODUCTION', category: 'streetwear', verified: true, badge: '✓ MANUFACTURED CUT & SEW', title: 'JSTR (LIN) — "Lost In Your Love" Dual Tracksuit', subtitle: 'Asymmetric contrast paneling in Black/White & Brown/Crimson with star zip', img: './assets/images/jstr_dual_studio_lookbook.jpg', specs: { client: 'JSTR Clothing Brand', garment: 'Funnel-Neck Heavyweight Zip Tracksuit (480 GSM)', technique: 'Curved Cut-and-Sew Appliqué + Custom Cast Star Zipper Pull', notes: 'Engineered from 2D CAD tech pack to full dual-colorway studio lookbook.' }, wbPos: { x: 1220, y: 90, rot: 2 } },
  { id: 'JSTR_LOVE_LETTER', lot: 'LOT #05 // CUT & SEW PRODUCTION', category: 'streetwear', verified: true, badge: '✓ 3-COLORWAY EDITORIAL', title: 'JSTR — "Love Letter" Lounge Tracksuit Capsule', subtitle: 'Rich brown, deep teal, and pitch black fleece with arched typography', img: './assets/images/jstr_love_letter_tracksuits.jpg', specs: { client: 'JSTR Clothing Brand', garment: 'Full Hooded Lounge Tracksuits (460 GSM)', technique: 'Curved White Body Inserts + Puff Sleeve Typography', notes: '3-model campaign shoot highlighting relaxed tailoring and matching beanies.' }, wbPos: { x: 1600, y: 110, rot: -4 } },
  { id: 'SNOWFALL_RED_TEE', lot: 'LOT #06 // STREETWEAR DROP', category: 'streetwear', verified: true, badge: '✓ BRAND LOOKBOOK', title: 'Snowfall — Crimson Heavyweight Graphic Tee', subtitle: 'High-contrast monochrome portrait plate framed on rich crimson jersey', img: './assets/images/snowfall_red_tee_editorial.jpg', specs: { client: 'Independent Streetwear Label', garment: 'Heavyweight Boxy Drop-Shoulder Tee (300 GSM)', technique: 'Simulated Process Screenprint + Vintage Distressed Halftone', notes: 'On-location Lagos street editorial with bandana & denim styling.' }, wbPos: { x: 140, y: 480, rot: 2 } },
  { id: 'SNOWFALL_88_POLO', lot: 'LOT #07 // STREETWEAR DROP', category: 'streetwear', verified: true, badge: '✓ EQUESTRIAN KNITWEAR', title: 'Snowfall — "88" Equestrian Polo Capsule', subtitle: 'Knit polo shirts with equestrian rider embroidery, laurel wreath, and 88 back print', img: './assets/images/snowfall_88_polo_trio.jpg', specs: { client: 'Snowfall Brand', garment: 'Ribbed Knit Contrast-Collar Polo', technique: 'Chainstitch Embroidery + Heavyweight Back Flock Numbering', notes: 'Shot in studio with on-set camera review checking stitch precision.' }, wbPos: { x: 500, y: 500, rot: -2 } },
  { id: 'CLBM_NORTHERN_POLO', lot: 'LOT #08 // HERITAGE CAPSULE', category: 'streetwear', verified: true, badge: '✓ BRAND COLLECTION', title: 'CLBM — Northern Equestrian Calligraphy Polo', subtitle: 'Sage green & black paneled polo with northern Arabic calligraphy & matching cap', img: './assets/images/clbm_northern_polo_model.jpg', specs: { client: 'CLBM Brand', garment: 'Paneled Sports Polo + 5-Panel Structured Cap', technique: 'Curved Cut-and-Sew Inserts + Gold Metal Shank Buttons', notes: 'Bridges northern Nigerian equestrian heritage with contemporary streetwear.' }, wbPos: { x: 880, y: 470, rot: 3 } },
  { id: 'SAINT_EON_GALLERY', lot: 'LOT #09 // STREETWEAR DROP', category: 'streetwear', verified: true, badge: '✓ GALLERY EDITORIAL', title: 'Saint Eon — Renaissance Graphic Tee', subtitle: 'High-density green & black marble angel graphic in black and white colorways', img: './assets/images/saint_eon_gallery_shoot.jpg', specs: { client: 'Saint Eon', garment: 'Boxy Heavy Cotton Tee (280 GSM)', technique: '4-Color Plastisol Screenprint with Micro-Grain Texture', notes: 'Photographed in a contemporary gallery apartment alongside African continent mirror.' }, wbPos: { x: 1240, y: 510, rot: -1 } },
  { id: 'MM1034_EAGLE_TEE', lot: 'LOT #10 // STREETWEAR DROP', category: 'streetwear', verified: true, badge: '✓ STREETWEAR ARCHIVE', title: '$MM 1034 — Sexxx Money Murda Eagle Tee', subtitle: 'Distressed American eagle & Franklin currency emblem on pitch-black cotton', img: './assets/images/mm1034_eagle_tee_shoot.jpg', specs: { client: '$MM 1034', garment: 'Vintage Wash Heavyweight Tee', technique: 'Discharge Screenprint for Ultra-Soft Hand Feel', notes: 'Styled with diamond tennis bracelets and custom cross hardware denim.' }, wbPos: { x: 1620, y: 490, rot: 2 } },
  { id: 'LIBERATED_HORSE', lot: 'LOT #11 // CULTURAL CAMPAIGN', category: 'artist', verified: true, badge: '✓ PAN-AFRICAN EDITORIAL', title: '"Liberated" — Coastal Equestrian Editorial', subtitle: 'Kwame Nkrumah Pan-African liberation portrait tee shot on horseback by the coast', img: './assets/images/liberated_horse_coastal.jpg', specs: { client: 'Independent Cultural Editorial', garment: 'Heavyweight Drop-Shoulder Tee', technique: 'Full-Color Photographic Transfer with Ghanaian Ribbon Graphic', notes: 'Equestrian editorial featuring live stallion, cowboy hat, and ocean horizon.' }, wbPos: { x: 220, y: 880, rot: -3 } },
  { id: 'FLY_FASHION', lot: 'LOT #12 // STREETWEAR DROP', category: 'streetwear', verified: true, badge: '✓ STREETWEAR ARCHIVE', title: 'Fly Fashion — Zip-Flare Sweatpants & Star Beanie', subtitle: 'Baggy fleece bottoms with elongated natural drawstrings and star-pattern knit', img: './assets/images/fly_fashion_lookbook_sitting.jpg', specs: { client: 'Fly Fashion', garment: 'Heavy Fleece Wide-Leg Sweatpant (450 GSM)', technique: 'Contrast Leg Piping + Hem Metal Zippers for Adjustable Flare', notes: 'Paired with matching jacquard-knit star beanies and baby tee.' }, wbPos: { x: 600, y: 890, rot: 2 } },
  { id: 'TWO_SEXCY_WAFFLE', lot: 'LOT #13 // TECHNICAL APPAREL', category: 'concept', verified: true, badge: '✓ MOTO-STREET STUDY', title: '2SEXCY — Moto Thermal Waffle Knit Long Sleeve', subtitle: 'Waffle-knit base layer styled with red Mechanix gloves and American flag beanie', img: './assets/images/2sexcy_waffle_longsleeve.jpg', specs: { client: '2SEXCY Capsule', garment: 'Heavyweight Waffle Thermal Long Sleeve', technique: 'Sublimated Calligraphy Linework + Distressed Rib Collar', notes: 'Explores cross-over between moto racing gear and distressed Y2K silhouettes.' }, wbPos: { x: 980, y: 860, rot: -2 } },
  { id: 'ZENYX_CRIMSON_PORTRAIT', lot: 'LOT #14 // ATELIER STATEMENT', category: 'concept', verified: true, badge: '✓ DESIGNER PORTRAIT', title: 'Zenyx Atelier — Crimson Gothic Crewneck', subtitle: 'Heavy crimson French terry with tonal gothic "Barely" script embroidery', img: './assets/images/zenyx_crimson_crewneck_portrait.jpg', specs: { client: 'Zenyx Studio Signature Archive', garment: 'Oversized Raglan Crewneck (520 GSM)', technique: 'Tonal 3D Puff Embroidery + Triple-Stitch Seams', notes: 'Statement atelier piece styled with layered diamond crosses and silk headwrap.' }, wbPos: { x: 1360, y: 880, rot: 3 } }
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
        <img src="${item.img}" alt="${item.title}" loading="lazy" />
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
  // 1. Uploaded Real Photos
  { src: './assets/images/qing_madi_jet_smile.jpg', title: 'Qing Madi Jet Tracksuit Fitting', cat: 'artist', tag: 'TOUR JET' },
  { src: './assets/images/qing_madi_jet_laugh.jpg', title: 'Qing Madi KFMD Sleeve Laugh', cat: 'artist', tag: 'TOUR JET' },
  { src: './assets/images/bleest_gwagon_campaign_crew.jpg', title: 'BLEEST G-Wagon 10-Model Fleet', cat: 'shoots', tag: 'STREET FLEET' },
  { src: './assets/images/bleest_gwagon_trio.jpg', title: 'BLEEST G-Wagon Trio Hood Focus', cat: 'shoots', tag: 'CAMPAIGN' },
  { src: './assets/images/jstr_dual_studio_lookbook.jpg', title: 'JSTR "Lost In Your Love" Dual Suit', cat: 'streetwear', tag: 'STUDIO LOOKBOOK' },
  { src: './assets/images/jstr_studio_motion_blur.jpg', title: 'JSTR Studio Motion Editorial', cat: 'shoots', tag: 'MOTION BLUR' },
  { src: './assets/images/jstr_love_letter_tracksuits.jpg', title: 'JSTR "Love Letter" 3-Suit Lineup', cat: 'streetwear', tag: 'CUT & SEW' },
  { src: './assets/images/jstr_red_room_triptych.jpg', title: 'JSTR Red Room 3-Panel Campaign', cat: 'shoots', tag: 'EDITORIAL' },
  { src: './assets/images/london_leather_pant_front.jpg', title: 'Producer London Cross Hardware Front', cat: 'artist', tag: 'PRODUCER LONDON' },
  { src: './assets/images/london_leather_pant_back.jpg', title: 'Producer London Cross Pocket Rear', cat: 'artist', tag: 'PRODUCER LONDON' },
  { src: './assets/images/snowfall_red_tee_editorial.jpg', title: 'Snowfall Crimson Graphic Tee', cat: 'streetwear', tag: 'EDITORIAL' },
  { src: './assets/images/snowfall_88_polo_trio.jpg', title: 'Snowfall 88 Knit Polo Trio', cat: 'streetwear', tag: 'KNITWEAR' },
  { src: './assets/images/snowfall_88_polo_back.jpg', title: 'Snowfall 88 Equestrian Back Number', cat: 'streetwear', tag: 'BACK PRINT' },
  { src: './assets/images/snowfall_bts_camera_check.jpg', title: 'Snowfall On-Set DSLR Cam Check', cat: 'shoots', tag: 'BTS LOG' },
  { src: './assets/images/clbm_northern_polo_model.jpg', title: 'CLBM Northern Calligraphy Polo', cat: 'streetwear', tag: 'EQUESTRIAN' },
  { src: './assets/images/clbm_northern_polo_studio.jpg', title: 'CLBM Northern Studio Lookbook', cat: 'shoots', tag: 'STUDIO' },
  { src: './assets/images/saint_eon_gallery_shoot.jpg', title: 'Saint Eon Minimal Gallery Shoot', cat: 'shoots', tag: 'GALLERY' },
  { src: './assets/images/saint_eon_tee_closeup.jpg', title: 'Saint Eon Angle Print Close-up', cat: 'streetwear', tag: 'SCREENPRINT' },
  { src: './assets/images/mm1034_eagle_tee_shoot.jpg', title: '$MM 1034 Eagle Emblem Shoot', cat: 'streetwear', tag: 'STREETWEAR' },
  { src: './assets/images/liberated_horse_coastal.jpg', title: 'Liberated Coastal Horseback Shoot', cat: 'shoots', tag: 'EQUESTRIAN' },
  { src: './assets/images/liberated_horse_closeup.jpg', title: 'Liberated Pan-African Close-up', cat: 'shoots', tag: 'EDITORIAL' },
  { src: './assets/images/fly_fashion_lookbook_sitting.jpg', title: 'Fly Fashion Zip-Flare Sweatpants', cat: 'streetwear', tag: 'FLARE SWEATS' },
  { src: './assets/images/fly_fashion_lookbook_standing.jpg', title: 'Fly Fashion Standing Lookbook', cat: 'streetwear', tag: 'STAR BEANIE' },
  { src: './assets/images/2sexcy_waffle_longsleeve.jpg', title: '2SEXCY Thermal Waffle Long Sleeve', cat: 'streetwear', tag: 'Y2K MOTO' },
  { src: './assets/images/zenyx_crimson_crewneck_portrait.jpg', title: 'Zenyx Crimson Gothic Crewneck', cat: 'shoots', tag: 'ATELIER PORTRAIT' },

  // 2. Behance Scraped CAD & Production Specs
  { src: './assets/images/qing_madi_tracksuit_1.jpg', title: 'Qing Madi KFMD Tracksuit CAD Spec', cat: 'cad', tag: 'CAD TECH PACK' },
  { src: './assets/images/qing_madi_merch_2.png', title: 'Qing Madi KFMD Ludo Vector Plate', cat: 'cad', tag: 'VECTOR CAD' },
  { src: './assets/images/qing_madi_merch_1.jpg', title: 'Qing Madi Tour Merch Arch Tee Mockup', cat: 'cad', tag: 'MERCH MOCKUP' },
  { src: './assets/images/qing_madi_merch_3.png', title: 'Qing Madi Tour Graphic Plate III', cat: 'cad', tag: 'VECTOR ART' },
  { src: './assets/images/qing_madi_merch_4.png', title: 'Qing Madi Tour Graphic Plate IV', cat: 'cad', tag: 'VECTOR ART' },
  { src: './assets/images/qing_madi_merch_5.png', title: 'Qing Madi Tour Graphic Plate V', cat: 'cad', tag: 'VECTOR ART' },
  { src: './assets/images/kfmd_beanie_1.jpg', title: 'KFMD Knit Beanie Spec Sheet', cat: 'cad', tag: 'HEADWEAR CAD' },
  { src: './assets/images/kfmd_beanie_2.jpg', title: 'KFMD Knit Beanie Colorway II', cat: 'cad', tag: 'HEADWEAR CAD' },
  { src: './assets/images/kfmd_2.jpg', title: 'Qing Madi Jet Side Piping Detail', cat: 'artist', tag: 'TOUR JET' },
  { src: './assets/images/kfmd_3.jpg', title: 'Qing Madi Jet Tracksuit Editorial', cat: 'artist', tag: 'TOUR JET' },
  { src: './assets/images/kfmd_4.jpg', title: 'Jet Cabin iPad Fitting POV', cat: 'artist', tag: 'BTS FITTING' },
  { src: './assets/images/GO_CRAZY_London_1.jpg', title: 'London "GO CRAZY" Front Moto CAD', cat: 'cad', tag: 'LEATHER CAD' },
  { src: './assets/images/GO_CRAZY_London_2.jpg', title: 'London "GO CRAZY" Rear Moto CAD', cat: 'cad', tag: 'LEATHER CAD' },
  { src: './assets/images/jstr_tracksuit_1.jpg', title: 'JSTR Tracksuit Flat Piping Spec', cat: 'cad', tag: 'CUT & SEW CAD' },
  { src: './assets/images/jstr_tracksuit_2.jpg', title: 'JSTR Tracksuit Colorway Spec II', cat: 'cad', tag: 'CUT & SEW CAD' },
  { src: './assets/images/jstr_3.jpg', title: 'JSTR Red Room Campaign High-Res', cat: 'shoots', tag: 'EDITORIAL' },
  { src: './assets/images/clbm_northern_1.jpg', title: 'CLBM Northern Capsule Lookbook I', cat: 'shoots', tag: 'CAPSULE' },
  { src: './assets/images/clbm_northern_2.jpg', title: 'CLBM Northern Capsule Lookbook II', cat: 'shoots', tag: 'CAPSULE' },
  { src: './assets/images/clbm_northern_3.jpg', title: 'CLBM Northern Capsule Lookbook III', cat: 'shoots', tag: 'CAPSULE' },
  { src: './assets/images/clbm_northern_4.jpg', title: 'CLBM Northern Capsule Lookbook IV', cat: 'shoots', tag: 'CAPSULE' },
  { src: './assets/images/snowfall_tee_1.jpg', title: 'Snowfall Heavyweight Tee Spec I', cat: 'cad', tag: 'STREETWEAR CAD' },
  { src: './assets/images/snowfall_tee_2.jpg', title: 'Snowfall Heavyweight Tee Spec II', cat: 'cad', tag: 'STREETWEAR CAD' },
  { src: './assets/images/snowfall_tee_3.jpg', title: 'Snowfall Heavyweight Tee Spec III', cat: 'cad', tag: 'STREETWEAR CAD' },
  { src: './assets/images/snowfall_tee_4.jpg', title: 'Snowfall Heavyweight Tee Spec IV', cat: 'cad', tag: 'STREETWEAR CAD' },
  { src: './assets/images/mm1034_tee_1.jpg', title: '$MM 1034 Heavy Wash Front CAD', cat: 'cad', tag: 'STREETWEAR CAD' },
  { src: './assets/images/mm1034_tee_2.jpg', title: '$MM 1034 Graphic Plate Detail', cat: 'cad', tag: 'STREETWEAR CAD' },
  { src: './assets/images/mm1034_tee_3.jpg', title: '$MM 1034 Back Print Spec', cat: 'cad', tag: 'STREETWEAR CAD' },
  { src: './assets/images/MOWALOLA_CONCEPT_1.jpg', title: 'Mowalola Star Cap Concept Study', cat: 'cad', tag: 'STUDIO LAB' },
  { src: './assets/images/MOWALOLA_CONCEPT_2.jpg', title: 'Mowalola Silhouette Study II', cat: 'cad', tag: 'STUDIO LAB' },
  { src: './assets/images/mowalola_2.png', title: 'Mowalola Cutaway Render', cat: 'cad', tag: 'STUDIO LAB' },
  { src: './assets/images/mowalola_3.png', title: 'Mowalola Denim Texture Spec', cat: 'cad', tag: 'STUDIO LAB' },
  { src: './assets/images/RAVE_BAG_1.jpg', title: 'Rave Bag Graphic Crossbody Concept', cat: 'cad', tag: 'STUDIO LAB' },
  { src: './assets/images/RUNWAY_1.jpg', title: 'Jacquard Runway Volume Study I', cat: 'shoots', tag: 'STUDIO LAB' },
  { src: './assets/images/RUNWAY_2.jpg', title: 'Jacquard Runway Volume Study II', cat: 'shoots', tag: 'STUDIO LAB' },
  { src: './assets/images/ZTTW_JERSEY_1.jpg', title: 'Zenith To The World Jersey Spec', cat: 'cad', tag: 'STUDIO LAB' },

  // 3. Instagram Atelier & Editorial Archive (Extracted)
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
  { src: './assets/images/zenyx_studio_1792406683_4011317001160125309_58038908946.jpg', title: 'Zenyx Heavyweight Tech Fleece Profile', cat: 'streetwear', tag: 'TECH FLEECE' }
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

function renderVault(filter = 'all') {
  if (!vaultGrid) return;
  const list = filter === 'all'
    ? MASTER_VAULT_ASSETS
    : MASTER_VAULT_ASSETS.filter((item) => item.cat === filter);

  vaultGrid.innerHTML = list.map((item) => `
    <article class="vault-card" data-src="${item.src}" data-title="${item.title}" data-tag="${item.tag}">
      <img src="${item.src}" alt="${item.title}" class="vault-thumb" loading="lazy" />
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
}

renderVault('all');

document.querySelectorAll('#vault-filters .vault-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#vault-filters .vault-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderVault(btn.dataset.vault);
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
      <img src="${item.img}" alt="${item.title}" />
      <strong>${item.title}</strong>
      <span>${item.lot} • CLICK TO INSPECT SPEC</span>
    </div>
  `).join('');

  wbCanvas.querySelectorAll('.wb-polaroid').forEach((card) => {
    card.addEventListener('click', () => {
      const item = ARCHIVE_ITEMS.find((i) => i.id === card.dataset.id);
      if (!item) return;
      foley.tick(2300, 0.07);
      alert(`${item.title}\n\nClient: ${item.specs.client}\nGarment: ${item.specs.garment}\nTechnique: ${item.specs.technique}\n\n${item.specs.notes}`);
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
  const confirmEl = document.getElementById('booking-confirm');
  if (confirmEl) confirmEl.hidden = false;
};

/* ==========================================================================
   12. STAGGERED SCROLL REVEAL OBSERVER (SLOW GRADUAL ATELIER ENTRANCE)
   ========================================================================== */
function initStaggeredScroll() {
  const sections = document.querySelectorAll('.stagger-section');
  if (!('IntersectionObserver' in window)) {
    sections.forEach((sec) => sec.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        // If caliper section, trigger teaser proof scrub once
        if (entry.target.classList.contains('caliper-section') && !entry.target.dataset.teaserRun) {
          entry.target.dataset.teaserRun = 'true';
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
                clip.style.width = `${val}%`;
                readout.textContent = `${val.toFixed(1)}%`;
                requestAnimationFrame(sweep);
              } else {
                handle.style.left = '50%';
                clip.style.width = '50%';
                readout.textContent = '50.0%';
              }
            }
            setTimeout(() => requestAnimationFrame(sweep), 650);
          }
        }
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -50px 0px'
  });

  sections.forEach((sec) => observer.observe(sec));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStaggeredScroll);
} else {
  initStaggeredScroll();
}
