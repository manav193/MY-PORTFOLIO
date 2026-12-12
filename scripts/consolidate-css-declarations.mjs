import fs from 'fs';
import path from 'path';

function consolidateStyles() {
  const file = path.resolve('frontend/css/styles.css');
  let css = fs.readFileSync(file, 'utf8');

  // Remove duplicate .aurora-bg block
  css = css.replace(
    /\/\* ANIMATED AURORA MESH BACKGROUND \*\/\r?\n\.aurora-bg \{\r?\n  position: fixed; inset: 0; z-index: -1;\r?\n  background: var\(--color-bg\); overflow: hidden; pointer-events: none;\r?\n\}/g,
    '/* ANIMATED AURORA MESH BACKGROUND */'
  );

  // Remove duplicate .reveal-up and .reveal-scale blocks (lines 239-259)
  const dupReveal = /\.reveal-up \{\r?\n  opacity: 0;\r?\n  transform: translate3d\(0, 32px, 0\);\r?\n  transition: opacity 1\.2s var\(--motion-momentum\), transform 1\.2s var\(--motion-momentum\);\r?\n  will-change: opacity, transform;\r?\n\}\r?\n\.reveal-up\.is-visible \{\r?\n  opacity: 1;\r?\n  transform: translate3d\(0, 0, 0\);\r?\n\}\r?\n\r?\n\.reveal-scale \{\r?\n  opacity: 0;\r?\n  transform: scale\(0\.95\) translate3d\(0, 20px, 0\);\r?\n  transition: opacity 1\.2s var\(--motion-spring\), transform 1\.2s var\(--motion-spring\);\r?\n  will-change: opacity, transform;\r?\n\}\r?\n\.reveal-scale\.is-visible \{\r?\n  opacity: 1;\r?\n  transform: scale\(1\) translate3d\(0, 0, 0\);\r?\n\}/;
  css = css.replace(dupReveal, '');

  // Consolidate exhibit titles: remove individual transition lines and add single combined rule
  css = css.replace(/\.exhibit-full-bleed \.exhibit-title \{ font-size: 2rem; font-weight: 400; letter-spacing: -0\.04em; margin-bottom: 24px; color: #f1f4f2; text-shadow: none; transition: transform 0\.6s var\(--spring\); \}/,
    '.exhibit-full-bleed .exhibit-title { font-size: 2rem; font-weight: 400; letter-spacing: -0.04em; margin-bottom: 24px; color: #f1f4f2; text-shadow: none; }');
  css = css.replace(/\.exhibit-diptych \.exhibit-title \{ font-size: 2rem; font-weight: 400; letter-spacing: -0\.04em; margin-bottom: 32px; transition: transform 0\.6s var\(--spring\); \}/,
    '.exhibit-diptych .exhibit-title { font-size: 2rem; font-weight: 400; letter-spacing: -0.04em; margin-bottom: 32px; }');
  css = css.replace(/\.exhibit-floating \.exhibit-title \{ font-size: 2rem; font-weight: 400; letter-spacing: -0\.04em; margin-bottom: 24px; transition: transform 0\.6s var\(--spring\); \}/,
    '.exhibit-floating .exhibit-title { font-size: 2rem; font-weight: 400; letter-spacing: -0.04em; margin-bottom: 24px; }');

  css += '\n.exhibit-full-bleed .exhibit-title, .exhibit-diptych .exhibit-title, .exhibit-floating .exhibit-title { transition: transform 0.6s var(--spring); }\n';

  // Consolidate exhibit image transitions
  css = css.replace(/\.exhibit-full-bleed \.exhibit-visual img \{ width: 100%; height: 100%; object-fit: cover; animation: breathe 10s infinite alternate ease-in-out; transition: transform 1\.2s var\(--living-ease\); \}/,
    '.exhibit-full-bleed .exhibit-visual img { width: 100%; height: 100%; object-fit: cover; animation: breathe 10s infinite alternate ease-in-out; }');
  css = css.replace(/\.exhibit-diptych \.exhibit-visual img \{ width: 90%; height: 90%; object-fit: contain; animation: breathe-subtle 8s infinite alternate ease-in-out; transition: transform 1\.2s var\(--living-ease\); \}/,
    '.exhibit-diptych .exhibit-visual img { width: 90%; height: 90%; object-fit: contain; animation: breathe-subtle 8s infinite alternate ease-in-out; }');
  css = css.replace(/\.exhibit-floating \.exhibit-visual img \{ width: 100%; height: 100%; object-fit: cover; animation: breathe 12s infinite alternate ease-in-out; transition: transform 1\.2s var\(--living-ease\); \}/,
    '.exhibit-floating .exhibit-visual img { width: 100%; height: 100%; object-fit: cover; animation: breathe 12s infinite alternate ease-in-out; }');

  css += '\n.exhibit-full-bleed .exhibit-visual img, .exhibit-diptych .exhibit-visual img, .exhibit-floating .exhibit-visual img { transition: transform 1.2s var(--living-ease); }\n';

  // Consolidate NIMO button / chip transitions
  css = css.replace(/\.nimo-close-btn \{ transition: color 0\.2s, background 0\.2s; \}/, '.nimo-close-btn {}');
  css = css.replace(/\.nimo-action-btn \{ transition: background 0\.2s, transform 0\.2s; \}/, '.nimo-action-btn {}');
  css = css.replace(/\.nimo-chip \{ transition: background 0\.2s, color 0\.2s, border-color 0\.2s; \}/, '.nimo-chip {}');
  css += '\n.nimo-close-btn, .nimo-action-btn, .nimo-chip { transition: background 0.2s, color 0.2s, border-color 0.2s, transform 0.2s; }\n';

  fs.writeFileSync(file, css, 'utf8');
}

function consolidateArcadeOS() {
  const file = path.resolve('frontend/css/arcade-os.css');
  let css = fs.readFileSync(file, 'utf8');

  // Remove duplicate .sys-back-btn (line 36 and line 55)
  // Consolidate simple 0.15s ease transitions
  css = css.replace(/\.placeholder-back-btn \{ transition: all 0\.15s ease; \}/, '.placeholder-back-btn {}');
  css = css.replace(/\.snake-menu-btn \{ transition: all 0\.15s ease; \}/, '.snake-menu-btn {}');
  css = css.replace(/\.avatar-option \{ transition: all 0\.15s; \}/, '.avatar-option {}');
  css = css.replace(/\.filter-btn \{ transition: all 0\.15s ease; \}/, '.filter-btn {}');
  css = css.replace(/\.builder-tab-btn \{ transition: all 0\.15s ease; \}/, '.builder-tab-btn {}');
  css = css.replace(/\.theme-swatch-btn \{ transition: all 0\.1s ease; \}/, '.theme-swatch-btn {}');

  css += '\n.placeholder-back-btn, .snake-menu-btn, .avatar-option, .filter-btn, .builder-tab-btn, .theme-swatch-btn { transition: all 0.15s ease; }\n';

  // Consolidate 0.2s ease transitions
  css = css.replace(/\.breakout-menu-btn \{ transition: all 0\.2s; \}/, '.breakout-menu-btn {}');
  css = css.replace(/\.sys-back-btn \{ transition: all 0\.2s ease; \}/g, '.sys-back-btn {}');
  css = css.replace(/\.sys-btn \{ transition: all 0\.2s; \}/, '.sys-btn {}');
  css = css.replace(/\.achievement-card \{ transition: all 0\.2s ease; \}/, '.achievement-card {}');
  css = css.replace(/\.modal-btn \{ transition: all 0\.2s ease; \}/, '.modal-btn {}');
  css = css.replace(/\.category-tab \{ transition: all 0\.2s cubic-bezier\(0\.16, 1, 0\.3, 1\); \}/, '.category-tab {}');

  css += '\n.breakout-menu-btn, .sys-back-btn, .sys-btn, .achievement-card, .modal-btn, .category-tab { transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1); }\n';

  fs.writeFileSync(file, css, 'utf8');
}

consolidateStyles();
consolidateArcadeOS();
console.log('CSS consolidation completed.');
