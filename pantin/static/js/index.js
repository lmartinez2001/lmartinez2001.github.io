function copyBibTeX() {
  const text = document.getElementById('bibtex-code').textContent;
  const button = document.querySelector('.copy-bibtex-btn');
  const label = button.querySelector('.copy-text');
  navigator.clipboard.writeText(text).then(() => {
    button.classList.add('copied');
    label.textContent = 'Copied!';
    setTimeout(() => {
      button.classList.remove('copied');
      label.textContent = 'Copy';
    }, 2000);
  });
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('scroll', () => {
  const btn = document.querySelector('.scroll-to-top');
  if (btn) btn.classList.toggle('visible', window.scrollY > 300);
});
