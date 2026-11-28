const API = '/api/items';
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const formatINR = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const isVeg = (cat) => ['Vegetarian', 'Vegan'].includes(cat);

/* ---------- Toast ---------- */
function toast(msg, ok = true) {
  const el = $('#toast');
  el.textContent = msg;
  el.className = `toast show ${ok ? 'ok' : 'err'}`;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 3000);
}

/* ---------- Fetch + render ---------- */
async function fetchItems(category = '') {
  const url = category ? `${API}?category=${encodeURIComponent(category)}` : API;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error();
    renderItems(await res.json());
  } catch {
    toast('Could not load menu — please refresh', false);
  }
}

function renderItems(items) {
  const grid = $('#itemsGrid');
  grid.innerHTML = '';
  if (!items.length) {
    grid.innerHTML = `<p class="empty">No pizzas in this category yet. Try another.</p>`;
    return;
  }
  items.forEach((p) => {
    const card = document.createElement('article');
    card.className = 'pizza-card';
    card.dataset.veg = isVeg(p.category) ? 'true' : 'false';
    card.innerHTML = `
      <div class="pizza-img" style="background-image:url('${p.image || ''}')"></div>
      <div class="pizza-body">
        <span class="badge">${p.category || 'Vegetarian'}</span>
        <h3>${p.name}</h3>
        <p>${p.description}</p>
        <div class="pizza-foot">
          <span class="price">${formatINR(p.price)}</span>
          <button class="btn-order" type="button">Add to cart</button>
        </div>
      </div>`;
    grid.appendChild(card);
  });
}

/* ---------- Chips ---------- */
const CATEGORIES = ['All', 'Vegetarian', 'Vegan', 'Gourmet', 'Spicy', 'Dessert'];
function renderChips() {
  const wrap = $('#categoryFilter');
  CATEGORIES.forEach((cat) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (cat === 'All' ? ' active' : '');
    b.textContent = cat;
    b.onclick = () => {
      $$('.chip').forEach((c) => c.classList.remove('active'));
      b.classList.add('active');
      fetchItems(cat === 'All' ? '' : cat);
    };
    wrap.appendChild(b);
  });
}

/* ---------- Cart (UI-only placeholder) ---------- */
$('#itemsGrid').addEventListener('click', (e) => {
  const btn = e.target.closest('.btn-order');
  if (!btn) return;
  const name = btn.closest('.pizza-card').querySelector('h3').textContent;
  toast(`${name} added to cart 🛒 (checkout coming soon)`);
});

/* ---------- Misc ---------- */
document.addEventListener('DOMContentLoaded', () => {
  renderChips();
  fetchItems();
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  const btt = $('#backToTop');
  if (btt) btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
});