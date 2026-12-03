// js/admin.js
import { supabase, getCurrentProfile } from './supabaseClient.js';

const loginSection = document.getElementById('loginSection');
const panelSection = document.getElementById('panelSection');
const btnLogout = document.getElementById('btnLogout');
const loginStatus = document.getElementById('loginStatus');

const playersTableBody = document.getElementById('playersTableBody');
const playersStatus = document.getElementById('playersStatus');
const shopForm = document.getElementById('shopForm');
const shopTableBody = document.getElementById('shopTableBody');
const shopStatus = document.getElementById('shopStatus');
const chatTableBody = document.getElementById('chatTableBody');

function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

async function checkAdminSession() {
  const profile = await getCurrentProfile();
  if (!profile) {
    loginSection.classList.remove('hidden');
    panelSection.classList.add('hidden');
    btnLogout.classList.add('hidden');
    return;
  }

  if (profile.role !== 'admin' || profile.is_banned) {
    await supabase.auth.signOut();
    loginStatus.textContent = 'Tài khoản này chưa có quyền Admin hoặc đang bị khóa.';
    loginSection.classList.remove('hidden');
    panelSection.classList.add('hidden');
    btnLogout.classList.add('hidden');
    return;
  }

  loginSection.classList.add('hidden');
  panelSection.classList.remove('hidden');
  btnLogout.classList.remove('hidden');
  await Promise.all([loadPlayers(), loadShopItems(), loadChatMessages()]);
}

document.getElementById('btnAdminLogin').addEventListener('click', async () => {
  loginStatus.textContent = 'Đang xác thực...';
  const email = document.getElementById('adminEmail').value.trim();
  const password = document.getElementById('adminPassword').value;

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    loginStatus.textContent = `Đăng nhập thất bại: ${error.message}`;
    return;
  }
  loginStatus.textContent = '';
  await checkAdminSession();
});

btnLogout.addEventListener('click', async () => {
  await supabase.auth.signOut();
  await checkAdminSession();
});

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const target = btn.dataset.tab;
    ['players', 'shop', 'chat'].forEach((tab) => {
      document.getElementById(`tab-${tab}`).classList.toggle('hidden', tab !== target);
    });
  });
});

async function loadPlayers() {
  playersStatus.textContent = 'Đang tải danh sách...';
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    playersStatus.textContent = `Lỗi: ${error.message}`;
    return;
  }

  playersTableBody.innerHTML = (data || []).map((p) => `
    <tr data-id="${p.id}">
      <td><strong>${escapeHtml(p.character_data?.name || p.username || 'Chưa đặt tên')}</strong></td>
      <td>${escapeHtml(p.email || '')}</td>
      <td><span class="badge ${p.role}">${p.role}</span></td>
      <td><input type="number" class="inp-diamonds" value="${p.diamonds}" style="width:86px;" /></td>
      <td><input type="number" class="inp-crystals" value="${p.crystals}" style="width:76px;" /></td>
      <td><span class="badge ${p.is_banned ? 'ban' : 'ok'}">${p.is_banned ? 'Bị khóa' : 'Hoạt động'}</span></td>
      <td style="display:flex; gap:6px; flex-wrap:wrap;">
        <button class="btn small btn-save-player">Lưu tiền</button>
        <button class="btn secondary small btn-toggle-role">${p.role === 'admin' ? 'Hạ Player' : 'Lên Admin'}</button>
        <button class="btn danger small btn-toggle-ban">${p.is_banned ? 'Mở khóa' : 'Khóa'}</button>
      </td>
    </tr>
  `).join('');

  playersStatus.textContent = `Tổng cộng ${data?.length || 0} tài khoản.`;
}

playersTableBody.addEventListener('click', async (e) => {
  const row = e.target.closest('tr');
  if (!row) return;
  const id = row.dataset.id;

  if (e.target.classList.contains('btn-save-player')) {
    const diamonds = Number(row.querySelector('.inp-diamonds').value) || 0;
    const crystals = Number(row.querySelector('.inp-crystals').value) || 0;
    const { error } = await supabase
      .from('profiles')
      .update({ diamonds, crystals, updated_at: new Date().toISOString() })
      .eq('id', id);
    playersStatus.textContent = error ? `Lỗi: ${error.message}` : 'Đã cập nhật tiền tệ cho người chơi.';
  }

  if (e.target.classList.contains('btn-toggle-role')) {
    const currentRole = row.querySelector('.badge.admin, .badge.player').textContent.trim();
    const nextRole = currentRole === 'admin' ? 'player' : 'admin';
    const { error } = await supabase.from('profiles').update({ role: nextRole }).eq('id', id);
    playersStatus.textContent = error ? `Lỗi: ${error.message}` : `Đã đổi vai trò thành ${nextRole}.`;
    await loadPlayers();
  }

  if (e.target.classList.contains('btn-toggle-ban')) {
    const isCurrentlyBanned = row.querySelector('.badge.ban') !== null;
    const { error } = await supabase.from('profiles').update({ is_banned: !isCurrentlyBanned }).eq('id', id);
    playersStatus.textContent = error ? `Lỗi: ${error.message}` : 'Đã cập nhật trạng thái tài khoản.';
    await loadPlayers();
  }
});

document.getElementById('btnReloadPlayers').addEventListener('click', loadPlayers);

async function uploadGlbIfSelected() {
  const fileInput = document.getElementById('glbFile');
  const file = fileInput.files?.[0];
  if (!file) {
    return document.getElementById('itemModelUrl').value.trim() || null;
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `models/${Date.now()}_${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from('game-assets')
    .upload(filePath, file, { contentType: 'model/gltf-binary', upsert: true });

  if (uploadError) {
    throw new Error(`Upload file .glb thất bại: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from('game-assets').getPublicUrl(filePath);
  return data.publicUrl;
}

shopForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  shopStatus.textContent = 'Đang lưu vật phẩm...';

  try {
    const modelUrl = await uploadGlbIfSelected();
    const interactionType = document.getElementById('itemInteractionType').value;

    const payload = {
      id: document.getElementById('itemId').value.trim(),
      name: document.getElementById('itemName').value.trim(),
      category: document.getElementById('itemCategory').value,
      sub_category: document.getElementById('itemSubCategory').value.trim() || null,
      currency: document.getElementById('itemCurrency').value,
      price: Number(document.getElementById('itemPrice').value) || 0,
      hex: document.getElementById('itemHex').value.trim() || '#ffd6e7',
      interaction: { type: interactionType },
      model_url: modelUrl,
      is_active: true
    };

    const { error } = await supabase.from('shop_items').upsert(payload, { onConflict: 'id' });
    if (error) throw new Error(error.message);

    shopStatus.textContent = 'Đã lưu vật phẩm lên Shop thành công!';
    document.getElementById('glbFile').value = '';
    await loadShopItems();
  } catch (err) {
    shopStatus.textContent = `Lỗi: ${err.message}`;
  }
});

document.getElementById('btnResetShopForm').addEventListener('click', () => {
  shopForm.reset();
  document.getElementById('itemHex').value = '#ffd6e7';
  shopStatus.textContent = '';
});

async function loadShopItems() {
  const { data, error } = await supabase
    .from('shop_items')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    shopStatus.textContent = `Lỗi tải Shop: ${error.message}`;
    return;
  }

  shopTableBody.innerHTML = (data || []).map((item) => `
    <tr data-id="${escapeHtml(item.id)}">
      <td><code>${escapeHtml(item.id)}</code></td>
      <td><strong>${escapeHtml(item.name)}</strong></td>
      <td>${escapeHtml(item.category)}</td>
      <td>${item.price} (${escapeHtml(item.currency)})</td>
      <td><code>${escapeHtml(item.interaction?.type || 'none')}</code></td>
      <td>${item.model_url ? '<span class="badge ok">Có .glb</span>' : 'Mặc định'}</td>
      <td>${item.is_active ? '<span class="badge ok">Đang bán</span>' : '<span class="badge ban">Đang ẩn</span>'}</td>
      <td style="display:flex; gap:6px;">
        <button class="btn secondary small btn-toggle-active">${item.is_active ? 'Ẩn' : 'Mở bán'}</button>
        <button class="btn danger small btn-delete-item">Xóa</button>
      </td>
    </tr>
  `).join('');
}

shopTableBody.addEventListener('click', async (e) => {
  const row = e.target.closest('tr');
  if (!row) return;
  const id = row.dataset.id;

  if (e.target.classList.contains('btn-toggle-active')) {
    const isActive = row.querySelector('.badge.ok') !== null;
    await supabase.from('shop_items').update({ is_active: !isActive }).eq('id', id);
    await loadShopItems();
  }

  if (e.target.classList.contains('btn-delete-item')) {
    await supabase.from('shop_items').delete().eq('id', id);
    await loadShopItems();
  }
});

async function loadChatMessages() {
  const { data } = await supabase
    .from('chat_messages')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  chatTableBody.innerHTML = (data || []).map((m) => `
    <tr data-id="${m.id}">
      <td>${escapeHtml(m.sender_name)}</td>
      <td>${escapeHtml(m.room_key)}</td>
      <td>${escapeHtml(m.message)}</td>
      <td>${new Date(m.created_at).toLocaleString('vi-VN')}</td>
      <td><button class="btn danger small btn-del-chat">Xóa</button></td>
    </tr>
  `).join('');
}

chatTableBody.addEventListener('click', async (e) => {
  if (!e.target.classList.contains('btn-del-chat')) return;
  const id = e.target.closest('tr').dataset.id;
  await supabase.from('chat_messages').delete().eq('id', id);
  await loadChatMessages();
});

document.getElementById('btnReloadChat').addEventListener('click', loadChatMessages);

checkAdminSession();