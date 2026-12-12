import fs from 'fs';
import path from 'path';

const mainPath = path.resolve('frontend/js/main.js');
let content = fs.readFileSync(mainPath, 'utf8');

// Replace top heavy static imports
const targetImportStart = 'import { initArcadeCinematicScene }';
const targetImportEnd = 'import { initAdaptiveHost } from "./shared/adaptive/adaptive-host.js";';

const replacementImports = `import { initProjectEnvironment } from "./modules/project-environment.js";
import { initPublicProjectCatalog } from "./modules/public-project-catalog.js";
import { ArcadeModuleLoader } from "./arcade-module-loader.js";
import { ExperienceController } from "./modules/experience-controller.js";
import { GlobalPortfolioShell, isCaseStudyPage } from "./modules/global-portfolio-shell.js";
import { initFlagshipExperiences } from "./modules/flagship-experiences.js";
import { initBootExperience } from "./modules/boot-experience.js";`;

const importStartIndex = content.indexOf(targetImportStart);
const importEndIndex = content.indexOf(targetImportEnd) + targetImportEnd.length;

if (importStartIndex !== -1 && importEndIndex !== -1) {
  content = content.substring(0, importStartIndex) + replacementImports + content.substring(importEndIndex);
}

// Replace global window assignments
const targetGlobals = `window.ArcadeExperience = ExperienceController;
window.ArcadeModuleLoader = ArcadeModuleLoader;
window.ArcadeOS = ArcadeOS;
window.ArcadeRegistry = window.ArcadeRegistry || ArcadeRegistry;
window.registerAllArcadeApps = registerAllArcadeApps;
window.ArcadeOutcomeScreen = ArcadeOutcomeScreen;
window.ArcadeEnvironmentService = ArcadeEnvironmentService;
window.Arcade3DPlanetEngine = Arcade3DPlanetEngine;`;

const replacementGlobals = `window.ArcadeExperience = ExperienceController;
window.ArcadeModuleLoader = ArcadeModuleLoader;`;

content = content.replace(targetGlobals, replacementGlobals);

// Replace desktop block
const targetDesktopStart = 'if (desktopArcadeAvailable) {\n  registerAllArcadeApps();';
const targetDesktopEnd = 'initProductProofGallery();\n}';

const replacementDesktop = `async function initDesktopArcade() {
  const [
    { ArcadeOS },
    { ArcadeRegistry, registerAllArcadeApps },
    { ArcadeOutcomeScreen },
    { ArcadeEnvironmentService },
    { Arcade3DPlanetEngine },
    { ArcadeDeveloperMode },
    { initArcadeCinematicScene },
    { initArcadeHardwareInputFixes },
    { initArcadeStandaloneBridge },
    { initProjectLaunch },
    { initCursorSystem },
    { initCommandPalette },
    { initProductProofGallery },
    { initAdaptiveHost }
  ] = await Promise.all([
    import("./arcade-os.js"),
    import("./arcade-apps.js"),
    import("./modules/arcade-outcome-screen.js"),
    import("./modules/arcade-environment-service.js"),
    import("./modules/arcade-3d-planet-engine.js"),
    import("./modules/arcade-developer-mode.js"),
    import("./modules/arcade-cinematic-scene.js"),
    import("./modules/arcade-hardware-input-fixes.js"),
    import("./modules/arcade-standalone-bridge.js"),
    import("./modules/project-launches.js"),
    import("./modules/cursor-system.js"),
    import("./modules/command-palette.js"),
    import("./modules/product-proof-gallery.js"),
    import("./shared/adaptive/adaptive-host.js")
  ]);

  window.ArcadeOS = ArcadeOS;
  window.ArcadeRegistry = window.ArcadeRegistry || ArcadeRegistry;
  window.registerAllArcadeApps = registerAllArcadeApps;
  window.ArcadeOutcomeScreen = ArcadeOutcomeScreen;
  window.ArcadeEnvironmentService = ArcadeEnvironmentService;
  window.Arcade3DPlanetEngine = Arcade3DPlanetEngine;

  registerAllArcadeApps();
  ArcadeDeveloperMode.init();
  ArcadeEnvironmentService.init();
  Arcade3DPlanetEngine.init();
  initOS();

  GlobalPortfolioShell.init();
  window.ArcadeAdaptive = initAdaptiveHost({
    moduleId: "arcade-os",
    projectSelector: "[data-project-id]",
    searchSelector: "#cmd-input, #nimo-input",
    fabricContainer: "#machine-bg"
  });

  initProjectLaunch();
  initCursorSystem();
  initCommandPalette();
  if (!caseStudy) {
    initArcadeCinematicScene();
    initArcadeHardwareInputFixes();
    initArcadeStandaloneBridge();
  }

  const proofStyle = document.createElement("link");
  proofStyle.rel = "stylesheet";
  proofStyle.href = "/assets/case-studies/product-proof-gallery.css";
  document.head.appendChild(proofStyle);
  initProductProofGallery();
}

if (desktopArcadeAvailable) {
  initDesktopArcade();
}`;

const dStart = content.indexOf('if (desktopArcadeAvailable) {\n  registerAllArcadeApps();');
const dEnd = content.indexOf('initProductProofGallery();\n}') + 'initProductProofGallery();\n}'.length;

if (dStart !== -1 && dEnd !== -1) {
  content = content.substring(0, dStart) + replacementDesktop + content.substring(dEnd);
}

// Remove redundant block near bottom
const dupBlock = `if (desktopArcadeAvailable) {\n  initArcadeCinematicScene();\n  initArcadeHardwareInputFixes();\n  initArcadeStandaloneBridge();\n}`;
content = content.replace(dupBlock, '');

fs.writeFileSync(mainPath, content, 'utf8');
console.log('main.js refactored successfully.');
