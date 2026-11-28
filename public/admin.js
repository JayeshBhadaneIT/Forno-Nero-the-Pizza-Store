const API = '/api/items';
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const formatINR = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const isVeg = (cat) => ['Vegetarian', 'Vegan'].includes(cat);

/* ---------- Admin key (set after login, kept in sessionStorage) ---------- */
const KEY_STORAGE = 'fornoAdminKey';
function getKey() { return sessionStorage.getItem(KEY_STORAGE) || ''; }
function setKey(k) { sessionStorage.setItem(KEY_STORAGE, k); }
function clearKey() { sessionStorage.removeItem(KEY_STORAGE); }

/* All admin fetch calls go through this */
async function adminFetch(url, options = {}) {
  options.headers = {
    ...(options.headers || {}),
    'x-admin-key': getKey()
  };
  const res = await fetch(url, options);
  if (res.status === 401) {
    clearKey();
    showLogin();
    throw new Error('Session expired — sign in again');
  }
  return res;
}

/* ---------- Toast ---------- */
function toast(msg, ok = true) {
  const el = $('#toast');
  el.textContent = msg;
  el.className = `toast show ${ok ? 'ok' : 'err'}`;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 3000);
}

/* ---------- Screen switching ---------- */
function showLogin() {
  $('#loginScreen').hidden = false;
  $('#dashboard').hidden = true;
}
function showDashboard() {
  $('#loginScreen').hidden = true;
  $('#dashboard').hidden = false;
  loadAll();
}

/* ---------- Login ---------- */
$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const password = $('#adminPassword').value;
  const errEl = $('#loginError');
  errEl.hidden = true;
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
    if (!res.ok) throw new Error();
    setKey(password);
    showDashboard();
    toast('Welcome back ✅');
  } catch {
    errEl.hidden = false;
  }
});

$('#logoutBtn').addEventListener('click', () => {
  clearKey();
  showLogin();
  $('#adminPassword').value = '';
});

/* ---------- Tabs ---------- */
$$('.admin-sidebar a[data-tab]').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    $$('.admin-sidebar a').forEach((a) => a.classList.remove('active'));
    link.classList.add('active');
    $$('.admin-section').forEach((s) => s.classList.remove('active'));
    $('#tab-' + link.dataset.tab).classList.add('active');
  });
});

/* ---------- Load all data ---------- */
let allPizzas = [];

async function loadAll() {
  try {
    const res = await fetch(API);
    allPizzas = await res.json();
    renderTable();
    renderStats();
    fillSelects();
  } catch {
    toast('Failed to load pizzas', false);
  }
}

function renderStats() {
  $('#statTotal').textContent  = allPizzas.length;
  $('#statVeg').textContent    = allPizzas.filter((p) => isVeg(p.category)).length;
  $('#statNonVeg').textContent = allPizzas.filter((p) => !isVeg(p.category)).length;
  const avg = allPizzas.length
    ? Math.round(allPizzas.reduce((s, p) => s + Number(p.price), 0) / allPizzas.length)
    : 0;
  $('#statAvg').textContent = formatINR(avg);
}

function renderTable() {
  const tbody = $('#adminTableBody');
  if (!allPizzas.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty">No pizzas yet. Add one from the sidebar.</td></tr>`;
    return;
  }
  tbody.innerHTML = allPizzas
    .map(
      (p) => `
    <tr>
      <td><strong>${p.name}</strong></td>
      <td>${p.category || '—'}</td>
      <td>${formatINR(p.price)}</td>
      <td class="id-cell">${p._id}</td>
      <td>
        <div class="actions">
          <button type="button" data-edit="${p._id}">Edit</button>
          <button type="button" class="danger" data-delete="${p._id}" data-name="${p.name}">Delete</button>
        </div>
      </td>
    </tr>`
    )
    .join('');
}

function fillSelects() {
  const options = ['<option value="">— Select a pizza —</option>']
    .concat(allPizzas.map((p) => `<option value="${p._id}">${p.name} — ${formatINR(p.price)}</option>`))
    .join('');
  $('#updateSelect').innerHTML = options;
  $('#deleteSelect').innerHTML = options;
}

/* ---------- Table quick actions ---------- */
$('#adminTableBody').addEventListener('click', (e) => {
  const editBtn = e.target.closest('[data-edit]');
  if (editBtn) {
    $('#updateSelect').value = editBtn.dataset.edit;
    $('#updateSelect').dispatchEvent(new Event('change'));
    $$('.admin-sidebar a').forEach((a) => a.classList.remove('active'));
    $('.admin-sidebar a[data-tab="update"]').classList.add('active');
    $$('.admin-section').forEach((s) => s.classList.remove('active'));
    $('#tab-update').classList.add('active');
    return;
  }
  const delBtn = e.target.closest('[data-delete]');
  if (delBtn) {
    $('#deleteSelect').value = delBtn.dataset.delete;
    $('#deleteSelect').dispatchEvent(new Event('change'));
    $$('.admin-sidebar a').forEach((a) => a.classList.remove('active'));
    $('.admin-sidebar a[data-tab="delete"]').classList.add('active');
    $$('.admin-section').forEach((s) => s.classList.remove('active'));
    $('#tab-delete').classList.add('active');
  }
});

/* ---------- Add ---------- */
$('#addItemForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    name: $('#name').value.trim(),
    price: Number($('#price').value),
    description: $('#description').value.trim(),
    category: $('#category').value,
    image: $('#image').value.trim()
  };
  if (!payload.name || !(payload.price >= 0) || !payload.description) {
    toast('Fill all required fields', false);
    return;
  }
  try {
    const res = await adminFetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error();
    toast(`${payload.name} added ✅`);
    e.target.reset();
    loadAll();
  } catch (err) {
    toast(err.message || 'Failed to add', false);
  }
});

/* ---------- Update ---------- */
$('#updateSelect').addEventListener('change', (e) => {
  const id = e.target.value;
  $('#updateId').value = id;
  const pizza = allPizzas.find((p) => p._id === id);
  if (pizza) {
    $('#updateName').value = pizza.name;
    $('#updatePrice').value = pizza.price;
    $('#updateDescription').value = pizza.description;
  } else {
    $('#updateName').value = '';
    $('#updatePrice').value = '';
    $('#updateDescription').value = '';
  }
});

$('#updateItemForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = $('#updateId').value.trim();
  if (!id) { toast('Pick a pizza first', false); return; }

  const payload = {};
  const name = $('#updateName').value.trim();
  const price = $('#updatePrice').value;
  const desc = $('#updateDescription').value.trim();
  if (name)  payload.name = name;
  if (price !== '') payload.price = Number(price);
  if (desc)  payload.description = desc;
  if (!Object.keys(payload).length) { toast('No changes to save', false); return; }

  try {
    const res = await adminFetch(`${API}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error();
    toast('Pizza updated ✅');
    loadAll();
  } catch (err) {
    toast(err.message || 'Update failed', false);
  }
});

/* ---------- Delete ---------- */
let pendingDeleteId = null;

$('#deleteSelect').addEventListener('change', (e) => {
  pendingDeleteId = e.target.value || null;
  $('#deleteId').value = e.target.value;
  const pizza = allPizzas.find((p) => p._id === e.target.value);
  const wrap = $('#deleteConfirmWrap');
  const submit = $('#deleteSubmitBtn');
  if (pizza) {
    wrap.hidden = false;
    $('#deleteTargetName').textContent = pizza.name;
    $('#deleteConfirm').value = '';
    submit.disabled = true;
  } else {
    wrap.hidden = true;
    submit.disabled = true;
  }
});

$('#deleteConfirm').addEventListener('input', (e) => {
  $('#deleteSubmitBtn').disabled = e.target.value.trim() !== 'DELETE';
});

$('#deleteItemForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!pendingDeleteId) { toast('Pick a pizza first', false); return; }
  if ($('#deleteConfirm').value.trim() !== 'DELETE') {
    toast('Type DELETE to confirm', false);
    return;
  }
  try {
    const res = await adminFetch(`${API}/${pendingDeleteId}`, { method: 'DELETE' });
    if (!res.ok) throw new Error();
    toast('Pizza deleted ✅');
    e.target.reset();
    pendingDeleteId = null;
    $('#deleteConfirmWrap').hidden = true;
    $('#deleteSubmitBtn').disabled = true;
    loadAll();
  } catch (err) {
    toast(err.message || 'Delete failed', false);
  }
});

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  if (getKey()) showDashboard();
  else showLogin();
});