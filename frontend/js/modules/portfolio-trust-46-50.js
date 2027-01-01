const PROJECT_TRUST = {
  'arcade-os': { maturity: 'Live Product', repo: 'https://github.com/manav193/ARCADE-OS' },
  nimo: { maturity: 'Live Product', repo: 'https://github.com/manav193/NIMO-CORE' },
  toolverse: { maturity: 'Live Product', repo: 'https://github.com/manav193/ToolVerse' },
  'shift-zero': { maturity: 'Interactive Prototype', repo: 'https://github.com/manav193/SHIFT-ZERO' },
  love: { maturity: 'Archived Experiment', repo: '' },
  'velora-bites': { maturity: 'Live Product', repo: 'https://github.com/manav193/VELDORA-BITES' },
  nintendo: { maturity: 'UI Concept', repo: '' },
  nike: { maturity: 'UI Concept', repo: '' },
  promptai: { maturity: 'UI Concept', repo: '' }
};

const SERVICES = [
  { id: 'portfolio', name: 'Portfolio', url: () => `${location.origin}/`, kind: 'site' },
  { id: 'toolverse', name: 'ToolVerse', url: () => 'https://toolverse.codes/', kind: 'site' },
  { id: 'veldora', name: 'VELDORA', url: () => 'https://veldora-bites.vercel.app/', kind: 'site' },
  { id: 'arcade', name: 'ArcadeOS', url: () => 'https://arcade-os-one.vercel.app/', kind: 'site' },
  { id: 'priyas-kitchen', name: "Priya's Kitchen", url: () => 'https://priya-s-kitchen-blond.vercel.app/', kind: 'site' },
  { id: 'nimo', name: 'NIMO Worker', url: () => 'https://nimo-core.manav-nimo.workers.dev/api/health', kind: 'worker' }
];

function normalizeRepo(url) {
  try {
    const parsed = new URL(url, location.href);
    if (parsed.hostname !== 'github.com') return '';
    const parts = parsed.pathname.replace(/^\/+|\/+$/g, '').split('/');
    if (parts.length !== 2) return '';
    return `https://github.com/${parts[0]}/${parts[1]}`;
  } catch {
    return '';
  }
}

function applyProjectTrust() {
  document.querySelectorAll('[data-project-id]').forEach(card => {
    const config = PROJECT_TRUST[card.dataset.projectId];
    if (!config) return;

    if (card.dataset.maturity !== config.maturity) card.dataset.maturity = config.maturity;

    let badge = card.querySelector('[data-project-maturity]');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'project-maturity-badge';
      badge.dataset.projectMaturity = '';
      const heading = card.querySelector('.project-heading-row, .project-content, h3');
      if (heading?.classList?.contains('project-heading-row')) heading.appendChild(badge);
      else card.querySelector('.project-content')?.prepend(badge);
    }
    if (badge && badge.textContent !== config.maturity) badge.textContent = config.maturity;

    card.querySelectorAll('a[href*="github.com"]').forEach(link => {
      const actual = normalizeRepo(link.href);
      const expected = normalizeRepo(config.repo);
      if (!expected || actual !== expected) {
        link.remove();
        return;
      }
      if (link.href !== `${expected}/` && link.href !== expected) link.href = expected;
      const label = `Open exact ${card.querySelector('h3')?.textContent?.trim() || 'project'} repository on GitHub`;
      if (link.getAttribute('aria-label') !== label) link.setAttribute('aria-label', label);
    });
  });
}

async function probe(service) {
  const started = performance.now();
  const latency = () => Math.round(performance.now() - started);
  const attempt = async (mode) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      return await fetch(service.url(), {
        method: 'GET', cache: 'no-store', signal: controller.signal, mode,
        headers: { Accept: service.kind === 'worker' ? 'application/json' : 'text/html,application/xhtml+xml' }
      });
    } finally { clearTimeout(timer); }
  };
  try {
    // First try a normal CORS request so a real HTTP status can be shown.
    const response = await attempt(service.kind === 'worker' ? 'no-cors' : 'cors');
    return { ok: response.ok, reachable: response.type === 'opaque', status: response.status, latency: latency() };
  } catch (error) {
    if (error?.name === 'AbortError' || service.kind === 'worker') {
      return { ok: false, reachable: false, status: 0, latency: latency(), reason: error?.name === 'AbortError' ? 'Timed out' : 'Unreachable' };
    }
    // A cross-origin site without CORS headers makes fetch() throw even when
    // the site is up. Retry in no-cors mode: an opaque response proves the
    // server answered (status stays hidden, so we never claim "Operational"),
    // while a truly down site (DNS/connection failure) still throws here.
    try {
      const opaque = await attempt('no-cors');
      return { ok: false, reachable: opaque.type === 'opaque', status: 0, latency: latency() };
    } catch (retryError) {
      return { ok: false, reachable: false, status: 0, latency: latency(), reason: retryError?.name === 'AbortError' ? 'Timed out' : 'Unreachable' };
    }
  }
}

function healthMarkup(service) {
  return `<article class="deployment-health-card is-checking" data-health-service="${service.id}"><div><span class="deployment-health-dot" aria-hidden="true"></span><strong>${service.name}</strong></div><p data-health-state>Checking latest endpoint…</p><small data-health-meta>Live browser probe</small></article>`;
}

function mountHealthDashboard() {
  if (document.body.dataset.projectTheme || document.querySelector('[data-deployment-health-dashboard]')) return;
  const work = document.querySelector('#work');
  if (!work) return;
  const section = document.createElement('section');
  section.className = 'deployment-health-dashboard';
  section.dataset.deploymentHealthDashboard = '';
  section.innerHTML = `<div class="deployment-health-heading"><span>DEPLOYMENT HEALTH</span><h2>Latest public endpoints, checked from this browser.</h2><p>Each status represents the current endpoint response, not an intermediate deployment attempt.</p></div><div class="deployment-health-grid">${SERVICES.map(healthMarkup).join('')}</div><button type="button" class="btn-secondary" data-refresh-health>Refresh health</button>`;
  work.before(section);

  const refresh = async () => {
    const refreshButton = section.querySelector('[data-refresh-health]');
    refreshButton.disabled = true;
    await Promise.all(SERVICES.map(async service => {
      const card = section.querySelector(`[data-health-service="${service.id}"]`);
      if (!card) return;
      card.className = 'deployment-health-card is-checking';
      card.querySelector('[data-health-state]').textContent = 'Checking latest endpoint…';
      const result = await probe(service);
      card.classList.remove('is-checking');
      card.classList.toggle('is-online', result.ok || result.reachable);
      card.classList.toggle('is-offline', !result.ok && !result.reachable);
      card.querySelector('[data-health-state]').textContent = result.ok ? 'Operational' : (result.reachable ? 'Reachable (status hidden by CORS)' : (result.reason || `HTTP ${result.status}`));
      card.querySelector('[data-health-meta]').textContent = `${result.latency} ms · ${result.status ? `HTTP ${result.status}` : (result.reachable ? 'Server responded, status hidden' : 'No response')}`;
    }));
    refreshButton.disabled = false;
    section.dataset.checkedAt = new Date().toISOString();
  };

  section.querySelector('[data-refresh-health]').addEventListener('click', refresh);
  refresh();
}

export function initPortfolioTrust4650() {
  applyProjectTrust();
  mountHealthDashboard();
  const work = document.querySelector('#work');
  if (!work) return;
  let scheduled = false;
  const scheduleTrustRefresh = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; applyProjectTrust(); });
  };
  new MutationObserver(scheduleTrustRefresh).observe(work, { childList: true, subtree: true });
}
