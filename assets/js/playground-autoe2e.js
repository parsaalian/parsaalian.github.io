// AutoE2E playground: drag components onto three pages and watch the inferred features and tests change.
// The model's rankings are written by hand below. The scoring is the paper's: a rank becomes a
// geometric score, and each action adds the difference between its score with the previous action
// and the previous action's own score (Equations 6-8 in the paper).
(function () {
  const P = 0.5, R = 3;
  const rankScore = r => (r - 1) * Math.log(1 - P) + Math.log(P);
  const BEYOND = R * Math.log(1 - P) + Math.log(P); // a feature that wasn't in the list
  const CUTOFF = Math.log(P);

  const FEATURES = {
    S: 'Search for products', V: 'View a product', A: 'Add a product to the cart',
    C: 'View the cart', O: 'Check out', R: 'Review a product', K: 'Post a comment',
    H: 'Contact support', L: 'Log in', U: 'Create an account',
  };

  // nav: the component leads to another page
  const COMPONENTS = {
    search: { label: 'Search bar', nav: true, step: 'search for “lamp”' },
    product: { label: 'Product card', nav: true, step: 'open the product' },
    addcart: { label: 'Add to cart', nav: true, step: 'click Add to cart' },
    cart: { label: 'Cart icon', nav: true, step: 'open the cart' },
    rating: { label: 'Star rating', nav: false, step: 'pick four stars' },
    comment: { label: 'Comment box', nav: false, step: 'write a comment' },
    continue: { label: 'Continue', nav: true, step: 'click Continue' },
    card: { label: 'Card form', nav: false, step: 'fill in the card details' },
    login: { label: 'Login form', nav: true, step: 'log in' },
  };

  // What the model answers, ranked. Keys: "b" (the action alone), "b@context" (on a kind of page),
  // "a>b" (the action b, reached through action a).
  const RANKED = {
    search: ['S', 'V'],
    product: ['V', 'A', 'R'],
    addcart: ['A', 'C', 'O'],
    cart: ['C', 'O'],
    rating: ['R'],
    comment: ['K', 'H', 'R'],
    continue: ['U', 'O', 'L'],
    card: ['O'],
    login: ['L', 'U'],
    'comment@product': ['R', 'K'],
    'continue@checkout': ['O'],
    'continue@account': ['U', 'L'],
    'search>product': ['V', 'A'],
    'product>addcart': ['A'],
    'product>rating': ['R', 'V'],
    'addcart>cart': ['C', 'O'],
    'addcart>continue': ['O', 'C'],
    'cart>continue': ['O', 'C'],
    'cart>card': ['O'],
    'continue>card': ['O'],
  };

  const context = page =>
    page.includes('card') ? 'checkout' :
    page.includes('login') ? 'account' :
    page.some(c => c === 'product' || c === 'rating' || c === 'addcart') ? 'product' : '';

  const ranked = (b, ctx, prev) =>
    RANKED[b + '@' + ctx] || (prev && RANKED[prev + '>' + b]) || RANKED[b];

  // A page is reached through one component on the page before it: the one the reader picked,
  // or else the last one placed that leads somewhere.
  function compute(pages, choice) {
    choice = choice || [];
    const reached = [true], via = [null];
    for (let k = 1; k < pages.length; k++) {
      const navs = reached[k - 1] ? pages[k - 1].filter(c => COMPONENTS[c].nav) : [];
      const lead = navs.includes(choice[k]) ? choice[k] : navs[navs.length - 1] || null;
      via[k] = lead;
      reached[k] = !!lead;
    }
    const scores = {}, evidence = {};
    pages.forEach((page, k) => {
      if (!reached[k]) return;
      const prev = via[k];
      const prevList = prev ? ranked(prev, context(pages[k - 1]), null) : null;
      page.forEach(b => {
        ranked(b, context(page), prev).forEach((f, i) => {
          const j = prevList ? prevList.indexOf(f) : -1;
          const gain = rankScore(i + 1) - (j >= 0 ? rankScore(j + 1) : BEYOND);
          scores[f] = (scores[f] || 0) + gain;
          (evidence[f] = evidence[f] || []).push({ k, b, gain });
        });
      });
    });
    const features = Object.keys(scores)
      .map(f => {
        // The test follows the path to the deepest action that raised the feature, and on that
        // page also takes the other actions that raised it.
        const up = evidence[f].filter(e => e.gain > 0);
        const best = up.slice().sort((x, y) => y.k - x.k || y.gain - x.gain)[0];
        const steps = [];
        if (best) {
          for (let j = 1; j <= best.k; j++) steps.push(via[j]);
          // on one page, fill things in before clicking what leaves the page
          up.filter(e => e.k === best.k && !steps.includes(e.b))
            .sort((x, y) => COMPONENTS[x.b].nav - COMPONENTS[y.b].nav)
            .forEach(e => steps.push(e.b));
        }
        return { f, label: FEATURES[f], score: scores[f], kept: scores[f] > CUTOFF && !!best, steps };
      })
      .sort((x, y) => y.score - x.score);
    return { reached, via, features };
  }

  if (typeof module !== 'undefined') module.exports = { compute, COMPONENTS, FEATURES };
  if (typeof document === 'undefined') return;

  // ---- UI ----
  const root = document.getElementById('playground');
  if (!root) return;
  const START = [['search'], ['product'], []];
  let pages = START.map(p => p.slice());
  let armed = null; // a component picked by click or keyboard, waiting for a page
  let choice = []; // choice[k]: the component on page k-1 that leads to page k

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const $ = s => root.querySelector(s);

  function chip(id, from) {
    const c = el('button', 'pg-chip pg-' + id);
    c.type = 'button';
    c.dataset.id = id;
    if (from != null) c.dataset.from = from;
    c.append(el('span', 'pg-glyph'), el('span', 'pg-name', COMPONENTS[id].label));
    if (from != null) {
      const x = el('span', 'pg-x', '×');
      x.setAttribute('aria-hidden', 'true');
      c.append(x);
      c.setAttribute('aria-label', COMPONENTS[id].label + ', on page ' + (+from + 1) + '. Press to remove.');
    }
    return c;
  }

  function render() {
    const { reached, via, features } = compute(pages, choice);

    const pal = $('.pg-palette');
    pal.replaceChildren(...Object.keys(COMPONENTS).map(id => {
      const c = chip(id, null);
      c.classList.toggle('armed', armed === id);
      c.setAttribute('aria-pressed', armed === id ? 'true' : 'false');
      return c;
    }));

    const wrap = $('.pg-pages');
    const nodes = [];
    pages.forEach((page, k) => {
      if (k > 0) {
        const navs = reached[k - 1] ? pages[k - 1].filter(c => COMPONENTS[c].nav) : [];
        const a = el(navs.length > 1 ? 'button' : 'div', 'pg-arrow' + (via[k] ? '' : ' broken'));
        if (navs.length > 1) {
          a.type = 'button';
          a.dataset.arrow = k;
          a.title = 'Change what leads to page ' + (k + 1);
        }
        a.append(el('span', 'pg-arrow-line'), el('span', 'pg-arrow-text',
          via[k] ? 'via ' + COMPONENTS[via[k]].label.toLowerCase() + (navs.length > 1 ? ' ↻' : '') :
          reached[k - 1] ? 'nothing leads here' : ''));
        nodes.push(a);
      }
      const p = el('div', 'pg-page' + (reached[k] ? '' : ' unreached'));
      p.dataset.page = k;
      p.tabIndex = 0;
      p.setAttribute('role', 'group');
      p.setAttribute('aria-label', 'Page ' + (k + 1) + (reached[k] ? '' : ', not reached'));
      const bar = el('div', 'pg-page-bar');
      bar.append(el('span', '', 'page ' + (k + 1)));
      p.append(bar);
      const body = el('div', 'pg-page-body');
      page.forEach(id => body.append(chip(id, k)));
      if (!page.length) body.append(el('div', 'pg-empty', armed ? 'tap to place here' : 'drop components here'));
      p.append(body);
      if (!reached[k]) p.append(el('div', 'pg-note', 'never reached'));
      nodes.push(p);
    });
    wrap.replaceChildren(...nodes);

    const max = Math.max(4.5, ...features.map(f => f.score));
    const board = $('.pg-board');
    board.replaceChildren(el('div', 'pg-head label', 'Features, by score'));
    if (!features.length) board.append(el('p', 'pg-none', 'No actions, no votes.'));
    features.forEach(f => {
      const row = el('div', 'pg-row' + (f.kept ? '' : ' cut'));
      row.append(el('span', 'pg-feat', f.label));
      const track = el('span', 'pg-track');
      const fill = el('span', 'pg-fill');
      fill.style.width = Math.max(0, (f.score / max) * 100) + '%';
      track.append(fill);
      row.append(track, el('span', 'pg-score', f.score.toFixed(1)));
      board.append(row);
    });

    const tests = $('.pg-tests');
    tests.replaceChildren(el('div', 'pg-head label', 'Generated tests'));
    const kept = features.filter(f => f.kept);
    if (!kept.length) tests.append(el('p', 'pg-none', 'Nothing to test yet.'));
    kept.slice(0, 5).forEach(f => {
      const t = el('div', 'pg-test');
      t.append(el('div', 'pg-test-name', f.label));
      const ol = el('ol');
      f.steps.forEach(s => ol.append(el('li', '', COMPONENTS[s].step)));
      t.append(ol);
      tests.append(t);
    });
    if (kept.length > 5) tests.append(el('p', 'pg-none', 'and ' + (kept.length - 5) + ' more, with lower scores'));
  }

  function place(id, k, from) {
    if (from != null) pages[from] = pages[from].filter(c => c !== id);
    if (k != null && !pages[k].includes(id) && pages[k].length < 4) pages[k].push(id);
    else if (k != null && from != null && !pages[k].includes(id)) pages[from].push(id); // full: put it back
    armed = null;
    render();
  }

  // Drag with pointer events, so it works with a mouse, a pen or a finger.
  let drag = null;
  root.addEventListener('pointerdown', e => {
    const c = e.target.closest('.pg-chip');
    if (!c || e.button > 0) return;
    drag = { id: c.dataset.id, from: c.dataset.from != null ? +c.dataset.from : null, x: e.clientX, y: e.clientY, ghost: null, src: c };
    c.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      drag.ghost = drag.src.cloneNode(true);
      drag.ghost.classList.add('pg-ghost');
      document.body.append(drag.ghost);
      drag.src.classList.add('dragging');
    }
    drag.ghost.style.transform = `translate(${e.clientX + 8}px, ${e.clientY + 8}px)`;
    const over = document.elementFromPoint(e.clientX, e.clientY);
    root.querySelectorAll('.pg-page').forEach(p => p.classList.toggle('over', !!over && p.contains(over)));
  });
  const end = e => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.ghost) { // a click
      if (d.from != null) place(d.id, null, d.from);
      else { armed = armed === d.id ? null : d.id; render(); }
      return;
    }
    d.ghost.remove();
    const over = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY);
    const page = over && over.closest && over.closest('.pg-page');
    if (page && root.contains(page)) place(d.id, +page.dataset.page, d.from);
    else if (d.from != null) place(d.id, null, d.from); // dragged off a page: remove it
    else render();
  };
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', end);

  // Keyboard and tap: pick a component, then a page.
  root.addEventListener('click', e => {
    const arrow = e.target.closest('[data-arrow]');
    if (arrow) {
      const k = +arrow.dataset.arrow;
      const { via } = compute(pages, choice);
      const navs = pages[k - 1].filter(c => COMPONENTS[c].nav);
      choice[k] = navs[(navs.indexOf(via[k]) + 1) % navs.length];
      render();
      return;
    }
    if (e.detail !== 0) { // mouse and touch clicks are handled by the pointer events
      const p = e.target.closest('.pg-page');
      if (p && armed && !e.target.closest('.pg-chip')) place(armed, +p.dataset.page, null);
      return;
    }
    const c = e.target.closest('.pg-chip');
    if (c) {
      if (c.dataset.from != null) place(c.dataset.id, null, +c.dataset.from);
      else { armed = armed === c.dataset.id ? null : c.dataset.id; render(); }
    }
  });
  root.addEventListener('keydown', e => {
    const p = e.target.closest('.pg-page');
    if (p && armed && (e.key === 'Enter' || e.key === ' ') && e.target === p) {
      e.preventDefault();
      place(armed, +p.dataset.page, null);
      p.focus();
    }
  });
  root.querySelector('.pg-reset').addEventListener('click', () => {
    pages = START.map(p => p.slice());
    armed = null;
    choice = [];
    render();
  });

  render();
})();
