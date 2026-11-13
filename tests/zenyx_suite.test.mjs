import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');

/**
 * Verifies every path segment exists on disk with an exact case-sensitive filename match
 * so Windows NTFS development cannot mask a 404 on Linux/Vercel CDN.
 */
function assertExactCaseExists(rootDir, relPath) {
  const cleanRel = relPath.replace(/\\/g, '/').replace(/^\.\//, '');
  assert.ok(!cleanRel.startsWith('..'), `Relative path escapes standalone root: ${relPath}`);

  const parts = cleanRel.split('/').filter(Boolean);
  let cur = rootDir;
  for (const part of parts) {
    assert.ok(fs.existsSync(cur), `Directory missing: ${cur}`);
    const entries = fs.readdirSync(cur);
    assert.ok(
      entries.includes(part),
      `Case-mismatch or missing segment "${part}" while resolving "${relPath}" in ${cur}`
    );
    cur = path.join(cur, part);
  }
}

test('1. Syntax and config check: JS modules compile cleanly and vercel.json is valid JSON', () => {
  const modules = [
    'app.js',
    'core-engine/audio-foley.js',
    'core-engine/xray-mode.js'
  ];
  for (const rel of modules) {
    const abs = path.join(ROOT, rel);
    assert.ok(fs.existsSync(abs), `Module missing: ${rel}`);
    execSync(`node --check "${abs}"`, { stdio: 'pipe' });
  }

  const vercelCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  assert.equal(vercelCfg.version, 2, 'vercel.json must define version 2');
});

test('2. Standalone asset & ES-import integrity: zero root escapes, case-exact files & git tracked', () => {
  const trackedSet = new Set(
    execSync('git ls-files', { cwd: ROOT, encoding: 'utf8' })
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
  );

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  const js = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');

  // Assert zero parent-escaping paths anywhere in HTML/CSS/JS
  const escapedImports = [...js.matchAll(/import\s+[^;]*?from\s+['"](\.\.\/[^'"]+)['"]/g)].map((m) => m[1]);
  assert.deepEqual(escapedImports, [], `JS imports must not escape standalone root: ${escapedImports.join(', ')}`);

  // Collect all local ES imports
  const jsImports = [...js.matchAll(/import\s+[^;]*?from\s+['"](\.[^'"]+)['"]/g)].map((m) =>
    m[1].replace(/^\.\//, '')
  );

  // Collect all local asset/stylesheet/script paths across HTML, CSS, JS
  const localRefs = [
    ...[...html.matchAll(/(?:src|href)=["'](\.[^"']+)["']/g)].map((m) => m[1].replace(/^\.\//, '')),
    ...[...css.matchAll(/url\(['"]?(\.[^'")]+)['"]?\)/g)].map((m) => m[1].replace(/^\.\//, '')),
    ...[...(html + '\n' + js).matchAll(/['"](\.\/assets\/[^'"\s>]+)['"]/g)].map((m) => m[1].replace(/^\.\//, ''))
  ];

  const allUnique = [...new Set([...jsImports, ...localRefs])];
  assert.ok(allUnique.length >= 60, `Expected >= 60 referenced local files, found ${allUnique.length}`);

  for (const rel of allUnique) {
    assertExactCaseExists(ROOT, rel);
    assert.ok(trackedSet.has(rel), `Local file exists on disk but is NOT tracked in git: ${rel}`);
  }

  // Ensure dead Three.js / Specimen Lab strings were cleanly removed
  assert.ok(!/three\.min\.js/i.test(html), 'index.html must not load unused three.min.js');
  assert.ok(!/LIQUID GLASS SPECIMEN LAB/i.test(html), 'Stale Liquid Glass Specimen Lab markup still present');
});

test('3. Integration test: full DOM init, Anatomy pins, Capsule Look Builder, Brief dispatch & Vault', async () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const existingIds = new Set([...html.matchAll(/id=["']([^"']+)["']/g)].map((m) => m[1]));

  const elementsById = new Map();
  const selectorMap = new Map();

  function makeEl(id = '', tag = 'div', dataset = {}) {
    const listeners = {};
    const classes = new Set();
    const el = {
      id,
      tagName: tag.toUpperCase(),
      dataset: { ...dataset },
      style: { setProperty: () => {}, removeProperty: () => {} },
      classList: {
        add: (...c) => c.forEach((x) => classes.add(x)),
        remove: (...c) => c.forEach((x) => classes.delete(x)),
        toggle: (c, force) => {
          const on = force !== undefined ? Boolean(force) : !classes.has(c);
          if (on) classes.add(c);
          else classes.delete(c);
          return on;
        },
        contains: (c) => classes.has(c)
      },
      addEventListener: (ev, fn) => {
        if (!listeners[ev]) listeners[ev] = [];
        listeners[ev].push(fn);
      },
      removeEventListener: () => {},
      trigger: (ev, extra = {}) => {
        (listeners[ev] || []).forEach((fn) =>
          fn({ preventDefault: () => {}, stopPropagation: () => {}, target: el, currentTarget: el, clientX: 100, clientY: 100, ...extra })
        );
      },
      querySelectorAll: (sel) => selectorMap.get(sel) || [],
      querySelector: (sel) => (selectorMap.get(sel) || [])[0] || makeEl(sel),
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600, bottom: 600, right: 800 }),
      getContext: () => ({
        clearRect: () => {}, beginPath: () => {}, moveTo: () => {}, lineTo: () => {},
        stroke: () => {}, fill: () => {}, arc: () => {}, fillRect: () => {},
        strokeRect: () => {}, fillText: () => {}, save: () => {}, restore: () => {},
        translate: () => {}, scale: () => {},
        createLinearGradient: () => ({ addColorStop: () => {} }),
        createRadialGradient: () => ({ addColorStop: () => {} })
      }),
      appendChild: () => {},
      insertAdjacentHTML: () => {},
      remove: () => {},
      setPointerCapture: () => {},
      matches: () => false,
      closest: () => makeEl(),
      focus: () => {},
      contains: () => false,
      setAttribute(k, v) { this[k] = v; },
      getAttribute(k) { return this[k] || null; },
      removeAttribute(k) { delete this[k]; },
      scrollIntoView: () => {},
      hidden: html.includes(`id="${id}"`) && new RegExp(`id="${id}"[^>]*hidden`).test(html),
      innerHTML: '',
      textContent: '',
      value: '',
      clientWidth: 800,
      clientHeight: 600,
      offsetTop: 100,
      options: [{ value: 'Full Streetwear Collection Direction', textContent: 'Full Streetwear Collection Direction' }]
    };
    return el;
  }

  for (const id of existingIds) elementsById.set(id, makeEl(id));

  const themeOpts = ['muslin', 'pitch', 'blueprint', 'olive'].map((t) => makeEl(`t-${t}`, 'button', { setTheme: t }));
  const archModeBtns = ['anatomy', 'builder'].map((m) => makeEl(`arch-${m}`, 'button', { archMode: m }));
  const presetBtns = ['vivet', 'raceway', 'runway', 'stage'].map((p) => makeEl(`p-${p}`, 'button', { preset: p }));
  const caseBtns = ['kfmd', 'london', 'jstr', 'bleest'].map((c) => makeEl(`case-${c}`, 'button', { case: c }));
  const vaultBtns = ['all', 'shoots', 'cad', 'artist', 'streetwear'].map((v) => makeEl(`v-${v}`, 'button', { vault: v }));

  selectorMap.set('.theme-opt', themeOpts);
  selectorMap.set('.btn-arch-mode', archModeBtns);
  selectorMap.set('#builder-presets .model-btn', presetBtns);
  selectorMap.set('.case-btn', caseBtns);
  selectorMap.set('#vault-filters .vault-btn', vaultBtns);

  const briefTextarea = makeEl('brief-textarea', 'textarea');
  const briefSelect = makeEl('brief-select', 'select');
  const drawerEl = elementsById.get('commission-drawer');
  drawerEl.querySelector = (sel) => (sel === 'textarea' ? briefTextarea : sel === 'select' ? briefSelect : makeEl(sel));

  const origSetTimeout = setTimeout;
  const origSetInterval = setInterval;
  const unrefTimeout = (...a) => { const h = origSetTimeout(...a); h?.unref?.(); return h; };
  const unrefInterval = (...a) => { const h = origSetInterval(...a); h?.unref?.(); return h; };

  const docEl = makeEl('html', 'html');
  globalThis.window = {
    scrollY: 0,
    innerWidth: 1440,
    innerHeight: 900,
    devicePixelRatio: 1,
    addEventListener: () => {},
    removeEventListener: () => {},
    matchMedia: () => ({ matches: false, addEventListener: () => {} }),
    setTimeout: unrefTimeout,
    clearTimeout,
    setInterval: unrefInterval,
    clearInterval,
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
    localStorage: { getItem: () => null, setItem: () => {} },
    location: { search: '' },
    AudioContext: class {
      createOscillator() { return { type: 'triangle', frequency: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }, connect: () => {}, start: () => {}, stop: () => {} }; }
      createBiquadFilter() { return { type: 'bandpass', frequency: { value: 0, setValueAtTime: () => {}, setTargetAtTime: () => {} }, Q: { value: 0, setValueAtTime: () => {} }, connect: () => {} }; }
      createGain() { return { gain: { value: 0, setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, setTargetAtTime: () => {} }, connect: () => {} }; }
      createStereoPanner() { return { pan: { setValueAtTime: () => {} }, connect: () => {} }; }
      createBuffer() { return { getChannelData: () => new Float32Array(100) }; }
      createBufferSource() { return { buffer: null, loop: false, connect: () => {}, start: () => {} }; }
    },
    webkitAudioContext: class {},
    IntersectionObserver: class { observe() {} unobserve() {} disconnect() {} }
  };
  Object.assign(globalThis, {
    IntersectionObserver: globalThis.window.IntersectionObserver,
    setTimeout: unrefTimeout,
    setInterval: unrefInterval,
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {}
  });
  globalThis.document = {
    readyState: 'complete',
    documentElement: docEl,
    body: makeEl('body', 'body'),
    getElementById: (id) => elementsById.get(id) || null,
    querySelector: (sel) => (selectorMap.get(sel) || [])[0] || makeEl(sel),
    querySelectorAll: (sel) => selectorMap.get(sel) || [],
    createElement: (tag) => makeEl('', tag),
    elementFromPoint: () => null,
    addEventListener: () => {}
  };

  await import('../app.js');

  // Theme & Blueprint slate controls
  elementsById.get('btn-theme').trigger('click');
  assert.equal(elementsById.get('theme-menu').hidden, false);
  themeOpts[1].trigger('click');
  assert.equal(docEl.getAttribute('data-theme'), 'pitch');
  elementsById.get('btn-blueprint-slate').trigger('click');
  assert.equal(docEl.getAttribute('data-cad-slate'), 'blueprint');

  // Mode 01: Hardware Anatomy rendered
  assert.ok(elementsById.get('anatomy-pin-nodes').innerHTML.includes('garment-pin'), 'Anatomy pins rendered');
  assert.ok(elementsById.get('anatomy-thumbs').innerHTML.includes('anatomy-thumb-btn'), 'Anatomy plate thumbnails rendered');

  // Mode 02: Capsule Look Builder + Preset + Dispatch to Brief
  archModeBtns[1].trigger('click');
  assert.equal(elementsById.get('architect-view-builder').hidden, false);
  presetBtns[1].trigger('click');
  assert.equal(elementsById.get('builder-upper-title').textContent, 'GO CRAZY Fastlane Racing Shell');
  elementsById.get('btn-dispatch-look').trigger('click');
  assert.ok(briefTextarea.value.includes('GO CRAZY Fastlane Racing Shell'), 'Dispatch must populate commission brief textarea');

  // Caliper & Master Vault
  caseBtns[1].trigger('click');
  assert.equal(elementsById.get('spec-code').textContent, 'LOT #LONDON-2025');
  assert.ok(elementsById.get('vault-grid').innerHTML.includes('vault-card'));
  vaultBtns[2].trigger('click');
  assert.ok(elementsById.get('vault-grid').innerHTML.includes('vault-card'));
});

test('4. Unit tests: FoleyEngine & ExperienceController standalone exports', async () => {
  const { FoleyEngine } = await import('../core-engine/audio-foley.js');
  const { ExperienceController } = await import('../core-engine/xray-mode.js');
  const f = new FoleyEngine();
  assert.doesNotThrow(() => f.click(950));
  const exp = new ExperienceController({ totalArtifacts: 10, foley: f });
  assert.equal(exp.toggleXRay(), true);
});
