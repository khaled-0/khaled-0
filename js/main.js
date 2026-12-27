const toggle = document.querySelector('.theme');
const system = matchMedia('(prefers-color-scheme: dark)');
let preference;
try {
  preference = localStorage.getItem('theme');
} catch { /* Storage is optional. */ }

function applyTheme() {
  const dark = preference ? preference === 'dark' : system.matches;
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  toggle.setAttribute('aria-pressed', String(dark));
}

applyTheme();
toggle.hidden = false;
system.addEventListener('change', applyTheme);
toggle.addEventListener('click', () => {
  preference = toggle.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  applyTheme();
  try {
    localStorage.setItem('theme', preference);
  } catch { /* Keep the choice for this page view. */ }
});

const sidebar = document.querySelector('#sidebar');
const collapse = sidebar.querySelector('.collapse');
const desktop = matchMedia('(min-width: 1080px)');

function layoutSidebar() {
  if (sidebar.matches(':popover-open')) sidebar.hidePopover();
  sidebar.toggleAttribute('popover', !desktop.matches);
  collapse.hidden = !desktop.matches;
}
layoutSidebar();
desktop.addEventListener('change', layoutSidebar);
collapse.addEventListener('click', () => {
  const compact = document.body.classList.toggle('compact');
  collapse.setAttribute('aria-expanded', String(!compact));
  collapse.setAttribute('aria-label', compact ? 'Expand sidebar' : 'Collapse sidebar');
});
sidebar.addEventListener('click', event => {
  if (event.target.closest('a') && sidebar.matches(':popover-open')) sidebar.hidePopover();
});

const links = [...sidebar.querySelectorAll('.links a')];
const sections = links.map(link => document.querySelector(link.hash));
function markSection() {
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
  const index = bottom ? links.length - 1 : sections.findLastIndex(section =>
    section.getBoundingClientRect().top <= innerHeight * 0.25
  );
  const active = links[Math.max(0, index)];
  if (active.hasAttribute('aria-current')) return;
  sidebar.querySelector('[aria-current]').removeAttribute('aria-current');
  active.setAttribute('aria-current', 'location');
}
markSection();
window.addEventListener('scroll', markSection, { passive: true });
window.addEventListener('resize', markSection);

// Mouse hover previews the links. A click pins them; touch and keyboard
// use the browser's native disclosure behavior.
for (const panel of document.querySelectorAll('.reveal')) {
  const summary = panel.querySelector('summary');
  let preview = false;
  panel.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || panel.open) return;
    preview = true;
    panel.open = true;
  });
  panel.addEventListener('pointerleave', () => {
    if (preview && !panel.contains(document.activeElement)) panel.open = false;
  });
  summary.addEventListener('click', event => {
    if (preview && panel.open && event.detail) event.preventDefault();
    preview = false;
  });
  panel.addEventListener('focusout', event => {
    if (preview && !panel.contains(event.relatedTarget) && !panel.matches(':hover')) panel.open = false;
  });
}

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || sidebar.matches(':popover-open')) return;
  for (const panel of document.querySelectorAll('details[open]')) {
    if (panel.contains(document.activeElement)) panel.querySelector('summary').focus();
    panel.open = false;
  }
});
