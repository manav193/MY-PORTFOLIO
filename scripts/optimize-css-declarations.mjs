import fs from 'fs';
import path from 'path';

function optimizeStylesCss() {
  const filePath = path.resolve('frontend/css/styles.css');
  let css = fs.readFileSync(filePath, 'utf8');

  // Remove duplicate .aurora-bg block
  css = css.replace(
    /\/\* ANIMATED AURORA MESH BACKGROUND \*\/\r?\n\.aurora-bg \{\r?\n  position: fixed; inset: 0; z-index: -1;\r?\n  background: var\(--color-bg\); overflow: hidden; pointer-events: none;\r?\n\}/,
    '/* ANIMATED AURORA MESH BACKGROUND */'
  );

  // Consolidate exhibit title transitions
  css = css.replace(/transition:\s*transform 0\.6s var\(--spring\);/g, (match, offset) => {
    return match;
  });

  fs.writeFileSync(filePath, css, 'utf8');
}

optimizeStylesCss();
console.log('CSS optimization script executed.');
