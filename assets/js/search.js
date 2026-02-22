/* ============================================================
   ANDREA CAMBÓN – ESCRIBANA
   search.js — Búsqueda client-side sobre search-index.json
   ============================================================ */

(function () {
  'use strict';

  /* ── Refs ─────────────────────────────────────────────── */
  const form        = document.getElementById('search-form');
  const input       = document.getElementById('search-input');
  const initial     = document.getElementById('search-initial');
  const noResults   = document.getElementById('search-no-results');
  const noResText   = document.getElementById('no-results-text');
  const countEl     = document.getElementById('search-count');
  const listEl      = document.getElementById('search-results-list');
  const suggestions = document.getElementById('search-suggestions');

  if (!form || !input) return;

  /* ── Index cache ──────────────────────────────────────── */
  let searchIndex = null;
  let fetchPromise = null;

  async function loadIndex() {
    if (searchIndex) return searchIndex;
    if (fetchPromise) return fetchPromise;
    fetchPromise = fetch('/assets/data/search-index.json')
      .then(r => {
        if (!r.ok) throw new Error('No se pudo cargar el índice de búsqueda.');
        return r.json();
      })
      .then(data => {
        searchIndex = data;
        return data;
      });
    return fetchPromise;
  }

  /* ── Normalize: remove accents, lowercase ─────────────── */
  function normalize(str) {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  /* ── Score relevance ──────────────────────────────────── */
  function scoreEntry(entry, terms) {
    let score = 0;
    const normTitle    = normalize(entry.title);
    const normDesc     = normalize(entry.description);
    const normKeywords = normalize((entry.keywords || []).join(' '));
    const normContent  = normalize(entry.content || '');

    terms.forEach(term => {
      if (normTitle.includes(term))    score += 10;
      if (normKeywords.includes(term)) score += 8;
      if (normDesc.includes(term))     score += 5;
      if (normContent.includes(term))  score += 2;
    });
    return score;
  }

  /* ── Highlight matches in text ────────────────────────── */
  function highlight(text, terms) {
    if (!text) return '';
    let result = text;
    terms.forEach(term => {
      if (!term) return;
      // Build regex that matches accented variants too
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      try {
        const rx = new RegExp(`(${escaped})`, 'gi');
        result = result.replace(rx, '<mark>$1</mark>');
      } catch (_) { /* skip invalid regex */ }
    });
    return result;
  }

  /* ── Snippet: extract relevant fragment ──────────────── */
  function getSnippet(text, terms, maxLen = 160) {
    if (!text) return '';
    const normText = normalize(text);
    let bestIdx = -1;
    let bestTerm = '';
    terms.forEach(term => {
      const idx = normText.indexOf(term);
      if (idx !== -1 && (bestIdx === -1 || idx < bestIdx)) {
        bestIdx = idx;
        bestTerm = term;
      }
    });
    if (bestIdx === -1) {
      return text.length > maxLen ? text.slice(0, maxLen) + '…' : text;
    }
    const start = Math.max(0, bestIdx - 40);
    const end   = Math.min(text.length, start + maxLen);
    let snippet = (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
    return snippet;
  }

  /* ── Render results ───────────────────────────────────── */
  function renderResults(results, query, terms) {
    // Hide all states
    initial.hidden   = true;
    noResults.hidden = true;
    countEl.hidden   = true;
    listEl.hidden    = true;
    listEl.innerHTML = '';

    if (results.length === 0) {
      noResText.textContent = `No encontramos resultados para "${query}".`;
      noResults.hidden = false;
      return;
    }

    // Count
    countEl.hidden = false;
    countEl.textContent = results.length === 1
      ? `Se encontró 1 resultado para "${query}"`
      : `Se encontraron ${results.length} resultados para "${query}"`;

    // List
    listEl.hidden = false;
    results.forEach(({ entry }) => {
      const snippet   = getSnippet(entry.content || entry.description, terms);
      const hlTitle   = highlight(entry.title, terms);
      const hlSnippet = highlight(snippet, terms);
      const hlDesc    = highlight(entry.description, terms);

      const li = document.createElement('li');
      li.innerHTML = `
        <article class="search-result-item">
          <span class="search-result-tag">${escapeHtml(entry.category)}</span>
          <h3><a href="${escapeHtml(entry.url)}">${hlTitle}</a></h3>
          <p>${hlSnippet || hlDesc}</p>
          <a href="${escapeHtml(entry.url)}" class="link-arrow" aria-label="Ir a ${escapeHtml(entry.title)}">Ver página →</a>
        </article>
      `;
      listEl.appendChild(li);
    });
  }

  /* ── Escape HTML ──────────────────────────────────────── */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ── Search logic ─────────────────────────────────────── */
  async function runSearch(query) {
    query = query.trim();
    if (!query) {
      // Reset to initial
      initial.hidden   = false;
      noResults.hidden = true;
      countEl.hidden   = true;
      listEl.hidden    = true;
      listEl.innerHTML = '';
      suggestions.style.display = '';
      return;
    }

    // Hide suggestions while searching
    suggestions.style.display = 'none';

    let index;
    try {
      index = await loadIndex();
    } catch (err) {
      noResText.textContent = 'Error al cargar el índice de búsqueda. Intentá de nuevo.';
      initial.hidden   = true;
      noResults.hidden = false;
      countEl.hidden   = true;
      listEl.hidden    = true;
      return;
    }

    const rawTerms = normalize(query).split(/\s+/).filter(t => t.length >= 2);
    if (rawTerms.length === 0) {
      renderResults([], query, []);
      return;
    }

    // Score & filter
    const scored = index
      .map(entry => ({ entry, score: scoreEntry(entry, rawTerms) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score);

    renderResults(scored, query, rawTerms);
  }

  /* ── Events ───────────────────────────────────────────── */

  // Form submit
  form.addEventListener('submit', e => {
    e.preventDefault();
    runSearch(input.value);
  });

  // Live search (debounced)
  let debounceTimer;
  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => runSearch(input.value), 280);
  });

  // Suggestion tags
  document.querySelectorAll('.suggestion-tag').forEach(btn => {
    btn.addEventListener('click', () => {
      const term = btn.dataset.term;
      input.value = term;
      input.focus();
      runSearch(term);
    });
  });

  // URL param: ?q=término
  const urlParams = new URLSearchParams(window.location.search);
  const qParam    = urlParams.get('q');
  if (qParam) {
    input.value = qParam;
    // Wait for DOM to settle
    requestAnimationFrame(() => runSearch(qParam));
  }

  // Preload index on hover/focus of search input
  input.addEventListener('focus', loadIndex, { once: true });

})();