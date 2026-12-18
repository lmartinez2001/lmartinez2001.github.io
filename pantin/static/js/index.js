// Core page interactions: BibTeX copy, scroll-to-top, smooth anchor scrolling, accessible tab fallback.

function copyBibTeX() {
  const codeEl = document.getElementById('bibtex-code');
  const button = document.querySelector('.copy-bibtex-btn');
  if (!codeEl || !button) return;
  const label = button.querySelector('.copy-text');
  const text = codeEl.textContent.trim();

  const onCopied = () => {
    button.classList.add('copied');
    if (label) label.textContent = 'Copied!';
    setTimeout(() => {
      button.classList.remove('copied');
      if (label) label.textContent = 'Copy';
    }, 2000);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(onCopied).catch(() => {
      fallbackCopyText(text, onCopied);
    });
  } else {
    fallbackCopyText(text, onCopied);
  }
}

function fallbackCopyText(text, callback) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
    if (callback) callback();
  } catch (_) {
    // Ignore clipboard failure in restricted contexts
  }
  document.body.removeChild(textarea);
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initScrollToTop() {
  const btn = document.querySelector('.scroll-to-top');
  if (!btn) return;
  const toggle = () => {
    btn.classList.toggle('visible', window.scrollY > 320);
  };
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
}

function initTabGroups() {
  // Tab groups using [data-tab-btn]/[data-tab-panel] are wired by static/js/widgets.js.
  // Bind any remaining [data-tabs] group that does not use widgets.js attributes.
  document.querySelectorAll('[data-tabs]').forEach((group) => {
    if (group.querySelector('[data-tab-btn]') || group.dataset.tabsBound === 'true') return;
    group.dataset.tabsBound = 'true';

    const tabs = [...group.querySelectorAll('[role="tab"]')];
    const panels = [...group.querySelectorAll('[role="tabpanel"]')];
    if (!tabs.length || !panels.length) return;

    function activate(tab) {
      const targetId = tab.getAttribute('aria-controls');
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
        t.setAttribute('tabindex', active ? '0' : '-1');
      });
      panels.forEach((p) => {
        p.hidden = p.id !== targetId;
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const next = (idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
          activate(tabs[next]);
          tabs[next].focus();
        }
      });
    });
  });
}

function initSectionNav() {
  const links = [...document.querySelectorAll('.section-nav a')];
  if (!links.length) return;
  const secs = links.map((a) => document.querySelector(a.hash)).filter(Boolean);
  if (!secs.length) return;

  let pinned = null;

  const mark = (id) => {
    for (const a of links) {
      const on = a.hash === `#${id}`;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  };

  const update = () => {
    if (pinned) {
      mark(pinned);
      return;
    }
    const line = window.innerHeight * 0.3;
    let cur = null;
    for (const s of secs) {
      if (s.getBoundingClientRect().top <= line) cur = s;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      cur = secs[secs.length - 1];
    }
    mark(cur ? cur.id : null);
  };

  links.forEach((a) => {
    a.addEventListener('click', () => {
      pinned = a.hash.slice(1);
      mark(pinned);
    });
  });

  const release = () => {
    if (pinned) {
      pinned = null;
      update();
    }
  };

  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((evt) => {
    window.addEventListener(
      evt,
      (e) => {
        if (!(evt === 'mousedown' && e.target.closest('.section-nav a'))) release();
      },
      { passive: true }
    );
  });

  let raf = 0;
  window.addEventListener(
    'scroll',
    () => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          update();
        });
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', update);
  update();
}

document.addEventListener('DOMContentLoaded', () => {
  initScrollToTop();
  initTabGroups();
  initSectionNav();
});
