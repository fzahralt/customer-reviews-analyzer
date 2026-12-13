const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const demoReviews = [
  { id: 'demo-1', review: 'The product quality is fantastic and delivery was quick.', sentiment: 'positive', confidence: 97.4, created_at: new Date(Date.now() - 18 * 60000).toISOString() },
  { id: 'demo-2', review: 'I waited two weeks and the package arrived damaged.', sentiment: 'negative', confidence: 94.1, created_at: new Date(Date.now() - 54 * 60000).toISOString() },
  { id: 'demo-3', review: 'It works as expected. Nothing particularly special.', sentiment: 'neutral', confidence: 86.8, created_at: new Date(Date.now() - 2 * 3600000).toISOString() },
  { id: 'demo-4', review: 'Customer support was kind, patient, and genuinely helpful.', sentiment: 'positive', confidence: 96.2, created_at: new Date(Date.now() - 4 * 3600000).toISOString() },
  { id: 'demo-5', review: 'The app keeps crashing and I cannot finish my order.', sentiment: 'negative', confidence: 98.3, created_at: new Date(Date.now() - 7 * 3600000).toISOString() },
  { id: 'demo-6', review: 'The colour is exactly as shown in the pictures.', sentiment: 'positive', confidence: 91.6, created_at: new Date(Date.now() - 12 * 3600000).toISOString() },
  { id: 'demo-7', review: 'Easy to use, thoughtfully designed, and worth the price.', sentiment: 'positive', confidence: 95.7, created_at: new Date(Date.now() - 20 * 3600000).toISOString() },
  { id: 'demo-8', review: 'The product is fine, although the packaging could be better.', sentiment: 'neutral', confidence: 79.5, created_at: new Date(Date.now() - 29 * 3600000).toISOString() },
];

let reviews = loadSavedReviews() || [...demoReviews];
let usingDemo = !loadSavedReviews();
let toastTimer;

function loadSavedReviews() {
  try {
    const saved = localStorage.getItem('sentra-reviews-v1');
    return saved ? JSON.parse(saved) : null;
  } catch { return null; }
}
function saveReviews() {
  try { localStorage.setItem('sentra-reviews-v1', JSON.stringify(reviews.slice(0, 500))); } catch { /* private browsing may block storage */ }
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Just now';
  const diff = Math.max(0, Date.now() - date.getTime());
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
function getStats(items) {
  const counts = { positive: 0, negative: 0, neutral: 0 };
  items.forEach(item => { if (counts[item.sentiment] !== undefined) counts[item.sentiment]++; });
  const total = items.length;
  const pct = key => total ? counts[key] / total * 100 : 0;
  return { total, counts, positivePct: pct('positive'), negativePct: pct('negative'), neutralPct: pct('neutral') };
}
function percent(value) { return `${value.toFixed(1)}%`; }
function updateDashboard() {
  const stats = getStats(reviews);
  const { total, counts } = stats;
  $('#totalMetric').textContent = total.toLocaleString();
  $('#positiveMetric').innerHTML = `${stats.positivePct.toFixed(1)}<span>%</span>`;
  $('#negativeMetric').innerHTML = `${stats.negativePct.toFixed(1)}<span>%</span>`;
  $('#neutralMetric').innerHTML = `${stats.neutralPct.toFixed(1)}<span>%</span>`;
  $('#positiveCount').textContent = `${counts.positive} reviews`;
  $('#negativeCount').textContent = `${counts.negative} reviews`;
  $('#neutralCount').textContent = `${counts.neutral} reviews`;
  $('#donutTotal').textContent = total.toLocaleString();
  $('#positiveLegendPct').textContent = percent(stats.positivePct);
  $('#negativeLegendPct').textContent = percent(stats.negativePct);
  $('#neutralLegendPct').textContent = percent(stats.neutralPct);
  $('#snapshotPositive').textContent = percent(stats.positivePct);
  $('#snapshotNegative').textContent = percent(stats.negativePct);
  $('#donutChart').style.background = total
    ? `conic-gradient(var(--green-strong) 0 ${stats.positivePct}%, #ff858a ${stats.positivePct}% ${stats.positivePct + stats.negativePct}%, #d9b77b ${stats.positivePct + stats.negativePct}% 100%)`
    : 'conic-gradient(#29323d 0 100%)';
  $('#positiveBar').style.height = `${Math.max(stats.positivePct, 2)}%`;
  $('#negativeBar').style.height = `${Math.max(stats.negativePct, 2)}%`;
  $('#neutralBar').style.height = `${Math.max(stats.neutralPct, 2)}%`;
  $('#navReviewCount').textContent = String(total).padStart(2, '0');
  $('#reviewHeadingCount').textContent = String(total).padStart(2, '0');
  const negative = reviews.filter(item => item.sentiment === 'negative');
  const positive = reviews.filter(item => item.sentiment === 'positive');
  if (total === 0) {
    $('#insightText').textContent = 'Add customer feedback to reveal sentiment patterns and opportunities to improve.';
  } else if (negative.length && negative.length >= positive.length) {
    $('#insightText').textContent = `Negative feedback is the strongest signal in this dataset. Review ${negative.length} customer ${negative.length === 1 ? 'comment' : 'comments'} to identify what needs attention.`;
  } else if (negative.length) {
    $('#insightText').textContent = `Positive feedback leads, while ${negative.length} ${negative.length === 1 ? 'review highlights' : 'reviews highlight'} an opportunity to improve the customer experience.`;
  } else {
    $('#insightText').textContent = 'No negative reviews in this set. Keep monitoring new feedback to spot changes in customer experience.';
  }
  $('#insightTag').textContent = usingDemo ? 'ILLUSTRATIVE SAMPLE' : 'YOUR ANALYSIS';
  renderReviews();
}
function renderReviews() {
  const query = $('#reviewSearch').value.trim().toLowerCase();
  const filter = $('#sentimentFilter').value;
  const filtered = reviews.filter(item => (filter === 'all' || item.sentiment === filter) && item.review.toLowerCase().includes(query));
  const body = $('#reviewsTableBody');
  body.innerHTML = filtered.slice(0, 10).map(item => {
    const tone = item.sentiment;
    const initial = item.review.trim().charAt(0).toUpperCase() || 'R';
    return `<tr>
      <td><div class="review-cell"><span class="review-initial">${escapeHtml(initial)}</span><span class="review-text" title="${escapeHtml(item.review)}">${escapeHtml(item.review)}</span></div></td>
      <td><span class="sentiment-pill pill-${tone}">${tone.charAt(0).toUpperCase() + tone.slice(1)}</span></td>
      <td><div class="confidence-cell"><span class="confidence-track"><i style="width:${Math.max(0, Math.min(100, item.confidence))}%"></i></span><span class="confidence-value">${Number(item.confidence).toFixed(1)}%</span></div></td>
      <td class="date-cell">${formatDate(item.created_at)}</td>
      <td><button class="row-more" data-remove="${escapeHtml(item.id)}" aria-label="Remove review">···</button></td>
    </tr>`;
  }).join('');
  $('#emptyState').hidden = filtered.length !== 0;
  $('#tableShowing').textContent = filtered.length ? `Showing ${Math.min(filtered.length, 10)} of ${filtered.length} matching reviews` : 'No matching reviews';
  body.querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => {
    reviews = reviews.filter(item => item.id !== button.dataset.remove);
    usingDemo = false; saveReviews(); updateDashboard(); showToast('Review removed from this dashboard');
  }));
}
function showToast(message) {
  $('#toastText').textContent = message;
  $('#toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 2800);
}
function openModal(id) {
  const modal = document.getElementById(id);
  modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  const focusTarget = id === 'analyzeModal' ? $('#reviewInput') : $('#csvInput');
  setTimeout(() => focusTarget?.focus(), 180);
}
function closeModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
  if (!$('.modal-backdrop.open')) document.body.style.overflow = '';
}
async function requestJSON(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}
function setLoading(button, loading, label) {
  button.disabled = loading;
  if (loading) { button.dataset.original = button.innerHTML; button.innerHTML = `<span class="loading-spinner"></span> ${label}`; }
  else if (button.dataset.original) { button.innerHTML = button.dataset.original; delete button.dataset.original; }
}

$('#openAnalyze').addEventListener('click', () => openModal('analyzeModal'));
$('#heroAnalyze').addEventListener('click', () => openModal('analyzeModal'));
$('#openUpload').addEventListener('click', () => openModal('uploadModal'));
$('#loadDemo').addEventListener('click', () => { reviews = [...demoReviews]; usingDemo = true; localStorage.removeItem('sentra-reviews-v1'); $('#reviewSearch').value = ''; $('#sentimentFilter').value = 'all'; updateDashboard(); showToast('Illustrative sample data loaded'); });
$$('[data-close]').forEach(button => button.addEventListener('click', () => closeModal(button.dataset.close)));
$$('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click', event => { if (event.target === backdrop) closeModal(backdrop.id); }));
document.addEventListener('keydown', event => { if (event.key === 'Escape') $$('.modal-backdrop.open').forEach(modal => closeModal(modal.id)); if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openModal('analyzeModal'); } });
$('#reviewInput').addEventListener('input', () => { $('#charCount').textContent = `${$('#reviewInput').value.length.toLocaleString()} / 2,000`; $('#analyzeError').textContent = ''; });
$('#runAnalysis').addEventListener('click', async () => {
  const review = $('#reviewInput').value.trim();
  const button = $('#runAnalysis');
  $('#analyzeError').textContent = '';
  $('#singleResult').hidden = true;
  if (!review) { $('#analyzeError').textContent = 'Please enter a customer review first.'; return; }
  if (review.length > 2000) { $('#analyzeError').textContent = 'Please keep the review under 2,000 characters.'; return; }
  setLoading(button, true, 'Analyzing...');
  try {
    const result = await requestJSON('/api/analyze', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({review}) });
    reviews.unshift(result); reviews = reviews.slice(0, 500); usingDemo = false; saveReviews(); updateDashboard();
    const tone = result.sentiment;
    $('#singleResult').innerHTML = `<div class="result-head"><strong>Model prediction</strong><span class="sentiment-pill pill-${tone}">${tone.charAt(0).toUpperCase()+tone.slice(1)}</span></div><p>${escapeHtml(result.review)}</p><div class="result-confidence" style="margin-top:9px">Confidence score · ${Number(result.confidence).toFixed(2)}%</div>`;
    $('#singleResult').hidden = false;
    showToast('Review analyzed and added to dashboard');
  } catch (error) { $('#analyzeError').textContent = error.message; }
  finally { setLoading(button, false); }
});
$('#csvInput').addEventListener('change', () => {
  const file = $('#csvInput').files[0];
  $('#fileName').textContent = file ? `${file.name} · ${(file.size / 1024).toFixed(1)} KB` : 'No file selected';
  $('#runUpload').disabled = !file;
  $('#uploadError').textContent = '';
});
const dropZone = $('#dropZone');
['dragenter','dragover'].forEach(name => dropZone.addEventListener(name, event => { event.preventDefault(); dropZone.classList.add('dragover'); }));
['dragleave','drop'].forEach(name => dropZone.addEventListener(name, event => { event.preventDefault(); dropZone.classList.remove('dragover'); }));
dropZone.addEventListener('drop', event => { const file = event.dataTransfer.files[0]; if (file && file.name.toLowerCase().endsWith('.csv')) { const transfer = new DataTransfer(); transfer.items.add(file); $('#csvInput').files = transfer.files; $('#csvInput').dispatchEvent(new Event('change')); } else { $('#uploadError').textContent = 'Please drop a CSV file.'; } });
$('#runUpload').addEventListener('click', async () => {
  const file = $('#csvInput').files[0]; if (!file) return;
  const button = $('#runUpload'); const form = new FormData(); form.append('file', file); $('#uploadError').textContent = ''; setLoading(button, true, 'Analyzing CSV...');
  try {
    const response = await fetch('/api/analyze/csv', { method: 'POST', body: form });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || 'CSV analysis failed.');
    reviews = [...data.results, ...reviews].slice(0, 500); usingDemo = false; saveReviews(); updateDashboard(); closeModal('uploadModal');
    $('#csvInput').value = ''; $('#fileName').textContent = 'No file selected'; button.disabled = true;
    const skipped = data.errors?.length || 0;
    showToast(`${data.results.length} reviews analyzed${skipped ? ` · ${skipped} skipped` : ''}`);
  } catch (error) { $('#uploadError').textContent = error.message; }
  finally { setLoading(button, false); button.disabled = !$('#csvInput').files[0]; }
});
$('#reviewSearch').addEventListener('input', renderReviews);
$('#sentimentFilter').addEventListener('change', renderReviews);
$('#clearReviews').addEventListener('click', () => { if (!reviews.length) return; reviews = []; usingDemo = false; saveReviews(); updateDashboard(); showToast('Local review results cleared'); });
$('#helpButton').addEventListener('click', () => { $('#helpPopover').hidden = !$('#helpPopover').hidden; });
$('#closeHelp').addEventListener('click', () => { $('#helpPopover').hidden = true; });
$('#mobileMenu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$$('[data-nav]').forEach(link => link.addEventListener('click', () => { $$('.nav-link').forEach(item => item.classList.remove('active')); link.classList.add('active'); $('#breadcrumbCurrent').textContent = link.dataset.nav.charAt(0).toUpperCase() + link.dataset.nav.slice(1); $('#sidebar').classList.remove('open'); }));

// Tiny status check: backend health is displayed as a local-model indicator in the header.
fetch('/api/health').then(response => response.json()).then(data => {
  const status = $('.live-status');
  if (!data.model_loaded) status.title = 'Backend ready. The model will load when you run your first analysis.';
}).catch(() => { $('.live-status').title = 'Backend is not reachable. Start the Flask server and refresh.'; $('.live-status').style.color = '#ff9b9d'; });

updateDashboard();
