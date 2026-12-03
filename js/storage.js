const STORAGE_KEY = 'my_dream_room_layout_v1';

// Xuất danh sách vật phẩm hiện tại ra cấu trúc JSON chuẩn (dễ đẩy lên Supabase sau này)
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

// Xóa dữ liệu phòng đã lưu trên trình duyệt
export function clearSavedRoomLocal() {
  localStorage.removeItem(STORAGE_KEY);
}