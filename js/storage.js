// js/storage.js
import { supabase, getCurrentProfile, syncGameStateToCloud } from './supabaseClient.js';

const STORAGE_KEY = 'my_dream_room_layout_v1';

// Xuất danh sách vật phẩm hiện tại ra cấu trúc JSON chuẩn (dễ đẩy lên Supabase)
export function serializeRoomLayout(items) {
  return {
    version: 1,
    gridCount: 10,
    savedAt: new Date().toISOString(),
    items: items.map((item) => ({
      catalogId: item.data.id,
      gx: item.gx,
      gz: item.gz,
      rotationSteps: item.rotationSteps,
    })),
  };
}

// Lưu bố cục xuống trình duyệt (localStorage)
export function saveRoomToLocal(items) {
  const payload = serializeRoomLayout(items);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, payload };
  } catch (err) {
    console.error('Lỗi khi lưu phòng:', err);
    return { ok: false, error: err };
  }
}

// Lưu bố cục xuống cả localStorage lẫn Supabase (nếu đã đăng nhập Supabase)
export async function saveRoomToCloud(items, extraRoomPatch = {}) {
  const localRes = saveRoomToLocal(items);
  const currentRoomData = extraRoomPatch.room_data || {};

  const cloudRes = await syncGameStateToCloud({
    room_data: {
      ...currentRoomData,
      placedItems: localRes.payload.items,
      gridCount: localRes.payload.gridCount,
      savedAt: localRes.payload.savedAt,
    },
    ...extraRoomPatch,
  });

  return {
    ok: localRes.ok,
    local: localRes,
    cloud: cloudRes,
  };
}

// Đọc bố cục đã lưu từ trình duyệt
export function loadRoomFromLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch (err) {
    console.error('Lỗi khi đọc dữ liệu phòng đã lưu:', err);
    return null;
  }
}

// Đọc bố cục phòng từ Supabase (nếu có), tự fallback sang localStorage nếu chưa đăng nhập
export async function loadRoomFromCloud() {
  const localLayout = loadRoomFromLocal();
  try {
    const profile = await getCurrentProfile();
    const placedItems = profile?.room_data?.placedItems;
    if (Array.isArray(placedItems)) {
      const cloudLayout = {
        version: 1,
        gridCount: profile.room_data.gridCount || 10,
        savedAt: profile.room_data.savedAt || new Date().toISOString(),
        items: placedItems,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cloudLayout));
      } catch {
        // Bỏ qua lỗi bộ nhớ
      }
      return cloudLayout;
    }
  } catch (err) {
    console.warn('Không thể tải bố cục phòng từ Supabase, dùng bản local:', err);
  }
  return localLayout;
}

// Lấy toàn bộ hồ sơ người chơi từ Supabase (tiền tệ, nhân vật, phòng, nhiệm vụ)
export async function loadPlayerProfileFromCloud() {
  try {
    return await getCurrentProfile();
  } catch {
    return null;
  }
}

// Đẩy toàn bộ trạng thái game (tiền tệ, character_data, room_lock, room_data, tasks_data) lên Supabase
export async function syncPlayerProfileToCloud(patch = {}) {
  try {
    return await syncGameStateToCloud(patch);
  } catch (err) {
    return { ok: false, reason: err?.message || 'sync_error' };
  }
}

// Xóa dữ liệu phòng đã lưu trên trình duyệt
export function clearSavedRoomLocal() {
  localStorage.removeItem(STORAGE_KEY);
}

export { supabase };