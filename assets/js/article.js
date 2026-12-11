// Step-through figures in articles. A figure with data-seq="n" gets back and next buttons and shows
// one step at a time: the figure gets data-step="k", and each [data-at] inside it is shown from step
// data-at until step data-until. The text for each step comes from the figure's ol.fig-steps.
// Without JavaScript, figures show their final frame.
(function () {
  document.querySelectorAll('[data-seq]').forEach(fig => {
    const n = +fig.dataset.seq;
    const parts = fig.querySelectorAll('[data-at]');
    const texts = [...fig.querySelectorAll('.fig-steps li')].map(li => li.textContent);
    let step = 0;

    const bar = document.createElement('div');
    bar.className = 'fig-ctrl';
    bar.innerHTML =
      '<button type="button" class="fig-btn" data-go="-1" aria-label="Previous step">←</button>' +
      '<button type="button" class="fig-btn" data-go="1" aria-label="Next step">→</button>' +
      '<span class="fig-count"></span><p class="fig-say" aria-live="polite"></p>';
    const win = fig.querySelector('.viz-win, .fig-pair');
    win.after(bar);
    const prev = bar.querySelector('[data-go="-1"]'), next = bar.querySelector('[data-go="1"]');

    const show = () => {
      fig.dataset.step = step;
      parts.forEach(p => {
        const at = +p.dataset.at, until = p.dataset.until;
        p.classList.toggle('on', step >= at && (until === undefined || step < +until));
      });
      bar.querySelector('.fig-count').textContent = (step + 1) + ' / ' + n;
      bar.querySelector('.fig-say').textContent = texts[step] || '';
      prev.disabled = step === 0;
      next.textContent = step === n - 1 ? '↺' : '→';
      next.setAttribute('aria-label', step === n - 1 ? 'Start again' : 'Next step');
    };
    const go = d => { step = d > 0 ? (step + 1) % n : Math.max(0, step - 1); show(); };

    bar.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
    win.addEventListener('click', () => go(1)); // clicking the figure moves it on too
    win.style.cursor = 'pointer';
    fig.classList.add('live');
    show();
  });
})();
