import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const FRONTEND = path.resolve('frontend');

const limits = {
  javascript: 900 * 1024,
  css: 700 * 1024,
  initialImages: 12,
  animationDeclarations: 180
};

// 1. Production JS initial bundle size (dist/js/main.js + intro.js)
const mainJsPath = path.join(DIST, 'js/main.js');
const introJsPath = path.join(DIST, 'js/intro.js');
let jsBytes = 0;
if (fs.existsSync(mainJsPath)) jsBytes += fs.statSync(mainJsPath).size;
if (fs.existsSync(introJsPath)) jsBytes += fs.statSync(introJsPath).size;

// 2. Production CSS size (dist/css/*.css)
const cssDir = path.join(DIST, 'css');
let cssBytes = 0;
if (fs.existsSync(cssDir)) {
  const cssFiles = fs.readdirSync(cssDir).filter(f => f.endsWith('.css')).map(f => path.join(cssDir, f));
  cssBytes = cssFiles.reduce((sum, file) => sum + fs.statSync(file).size, 0);
}

// 3. Homepage CSS Animation / Transition layer declarations
const homepageCssFiles = ['styles.css', 'intro.css', 'arcade-os.css', 'boot-experience.css', 'adaptive-ui.css']
  .map(f => path.join(FRONTEND, 'css', f))
  .filter(f => fs.existsSync(f));
const homepageCssSource = homepageCssFiles.map(file => fs.readFileSync(file, 'utf8')).join('\n');
const animationDeclarations = (homepageCssSource.match(/\b(?:animation|transition)\s*:/g) || []).length;

// 4. Initial non-lazy images on index.html
const homepagePath = fs.existsSync(path.join(DIST, 'index.html'))
  ? path.join(DIST, 'index.html')
  : path.join(FRONTEND, 'index.html');
const homepage = fs.readFileSync(homepagePath, 'utf8');
const initialImages = [...homepage.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)]
  .filter(match => !/loading=["']lazy["']/i.test(match[0])).length;

const metrics = { javascript: jsBytes, css: cssBytes, initialImages, animationDeclarations };
const failures = [];
if (jsBytes > limits.javascript) failures.push(`JavaScript initial bundle ${jsBytes} > ${limits.javascript}`);
if (cssBytes > limits.css) failures.push(`CSS ${cssBytes} > ${limits.css}`);
if (initialImages > limits.initialImages) failures.push(`Initial images ${initialImages} > ${limits.initialImages}`);
if (animationDeclarations > limits.animationDeclarations) failures.push(`Animation layer count ${animationDeclarations} > ${limits.animationDeclarations}`);

console.table({
  JavaScript: { value: `${(jsBytes / 1024).toFixed(1)} KB`, budget: `${limits.javascript / 1024} KB` },
  CSS: { value: `${(cssBytes / 1024).toFixed(1)} KB`, budget: `${limits.css / 1024} KB` },
  'Initial images': { value: initialImages, budget: limits.initialImages },
  'Animation declarations': { value: animationDeclarations, budget: limits.animationDeclarations }
});

if (failures.length) {
  failures.forEach(item => console.error(`Budget exceeded: ${item}`));
  process.exit(1);
}
console.log('Performance budgets passed.');
