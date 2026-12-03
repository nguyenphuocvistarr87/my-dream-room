// js/gameStore.js
import { supabase, getCurrentProfile, syncGameStateToCloud } from './supabaseClient.js';

const STORAGE_KEY = 'MY_DREAM_ROOM_STATE_V2';
const REMOTE_SHOP_CACHE_KEY = 'MY_DREAM_ROOM_REMOTE_SHOP_V1';

// 20 MÀU TƯỜNG
export const WALL_PALETTE_20 = [
  { id: 'w01', name: 'Trắng Tinh Khôi', hex: '#ffffff', currency: 'diamonds', price: 0 },
  { id: 'w02', name: 'Kem Sữa Ấm', hex: '#fdf3e7', currency: 'diamonds', price: 30 },
  { id: 'w03', name: 'Hồng Phấn Nhạt', hex: '#ffe4ec', currency: 'diamonds', price: 40 },
  { id: 'w04', name: 'Hồng Đào Pastel', hex: '#ffd6e0', currency: 'diamonds', price: 45 },
  { id: 'w05', name: 'Xanh Bầu Trời', hex: '#e0f2fe', currency: 'diamonds', price: 45 },
  { id: 'w06', name: 'Xanh Bạc Hà', hex: '#dcfce7', currency: 'diamonds', price: 50 },
  { id: 'w07', name: 'Tím Oải Hương', hex: '#f3e8ff', currency: 'diamonds', price: 55 },
  { id: 'w08', name: 'Vàng Bơ Nhạt', hex: '#fef9c3', currency: 'diamonds', price: 50 },
  { id: 'w09', name: 'Cam Đào Sữa', hex: '#ffedd5', currency: 'diamonds', price: 55 },
  { id: 'w10', name: 'Xám Ngọc Trai', hex: '#f1f5f9', currency: 'diamonds', price: 60 },
  { id: 'w11', name: 'Xanh Lơ Cổ Điển', hex: '#dbeafe', currency: 'diamonds', price: 65 },
  { id: 'w12', name: 'Hồng Cánh Sen', hex: '#fce7f3', currency: 'diamonds', price: 65 },
  { id: 'w13', name: 'Xanh Cốm Non', hex: '#ecfccb', currency: 'diamonds', price: 70 },
  { id: 'w14', name: 'Be Gỗ Ấm Áp', hex: '#f5ebe0', currency: 'diamonds', price: 70 },
  { id: 'w15', name: 'Tím Mộng Mơ', hex: '#ede9fe', currency: 'diamonds', price: 75 },
  { id: 'w16', name: 'Xanh Biển Sâu', hex: '#bae6fd', currency: 'crystals', price: 8 },
  { id: 'w17', name: 'Hồng Hoàng Gia', hex: '#fbcfe8', currency: 'crystals', price: 10 },
  { id: 'w18', name: 'Tím Tinh Vân', hex: '#e9d5ff', currency: 'crystals', price: 12 },
  { id: 'w19', name: 'Vàng Ánh Nắng', hex: '#fef08a', currency: 'crystals', price: 12 },
  { id: 'w20', name: 'Xanh Ngọc Lục Bảo', hex: '#bbf7d0', currency: 'crystals', price: 15 },
];

// 20 MẪU GẠCH (ĐỒNG BỘ SÀN VÀ BẬC THANG)
export const TILE_PALETTE_20 = [
  { id: 't01', name: 'Gạch Sứ Trắng', hex: '#ffffff', currency: 'diamonds', price: 0 },
  { id: 't02', name: 'Gạch Kem Vani', hex: '#fef6e4', currency: 'diamonds', price: 35 },
  { id: 't03', name: 'Gỗ Sồi Sáng', hex: '#f3d5b5', currency: 'diamonds', price: 45 },
  { id: 't04', name: 'Gỗ Mật Ong', hex: '#e7bc91', currency: 'diamonds', price: 50 },
  { id: 't05', name: 'Gỗ Óc Chó Nhạt', hex: '#d4a373', currency: 'diamonds', price: 55 },
  { id: 't06', name: 'Gạch Hồng Phấn', hex: '#ffe5ec', currency: 'diamonds', price: 50 },
  { id: 't07', name: 'Gạch Xanh Mây', hex: '#e0f2fe', currency: 'diamonds', price: 50 },
  { id: 't08', name: 'Gạch Bạc Hà', hex: '#d1fae5', currency: 'diamonds', price: 55 },
  { id: 't09', name: 'Gạch Tím Nhạt', hex: '#ede9fe', currency: 'diamonds', price: 60 },
  { id: 't10', name: 'Đá Cẩm Thạch Xám', hex: '#e2e8f0', currency: 'diamonds', price: 65 },
  { id: 't11', name: 'Gạch Vàng Kem', hex: '#fef3c7', currency: 'diamonds', price: 60 },
  { id: 't12', name: 'Gạch Đào Ấm', hex: '#fed7aa', currency: 'diamonds', price: 65 },
  { id: 't13', name: 'Gạch Hồng Anh Đào', hex: '#fbcfe8', currency: 'diamonds', price: 70 },
  { id: 't14', name: 'Gạch Xanh Biển Nhạt', hex: '#bae6fd', currency: 'diamonds', price: 70 },
  { id: 't15', name: 'Gạch Cốm Pastel', hex: '#d9f99d', currency: 'diamonds', price: 75 },
  { id: 't16', name: 'Đá Pha Lê Xanh', hex: '#7dd3fc', currency: 'crystals', price: 8 },
  { id: 't17', name: 'Gạch Kim Sa Hồng', hex: '#f9a8d4', currency: 'crystals', price: 10 },
  { id: 't18', name: 'Đá Thạch Anh Tím', hex: '#d8b4fe', currency: 'crystals', price: 12 },
  { id: 't19', name: 'Gỗ Hoàng Kim', hex: '#fde047', currency: 'crystals', price: 14 },
  { id: 't20', name: 'Đá Ngọc Bích', hex: '#6ee7b7', currency: 'crystals', price: 15 },
];

// 10 NHÓM SHOP
export const SHOP_CATEGORIES = [
  { id: 'wall', label: '🎨 Tường (20)' },
  { id: 'tile', label: '🧱 Gạch (20)' },
  { id: 'window', label: '🪟 Cửa sổ' },
  { id: 'table', label: '🪑 Bàn' },
  { id: 'chair', label: '💺 Ghế' },
  { id: 'cabinet', label: '🗄️ Tủ' },
  { id: 'bed', label: '🛏️ Giường' },
  { id: 'curtain', label: 'Màn cửa' },
  { id: 'rug', label: '🧶 Thảm' },
  { id: 'decor', label: '✨ Trang trí' },
];

export const DECOR_SUBCATEGORIES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'vase_plant', label: '🌸 Bình hoa & Cây' },
  { id: 'mirror_wall', label: '🪞 Gương & Treo tường' },
  { id: 'light_plush', label: '🧸 Đèn & Gấu bông' },
];

export const SHOP_CATALOG = {
  window: [
    { id: 'win_white', name: 'Cửa Sổ Trắng Sữa', mount: 'wall', currency: 'diamonds', price: 0 },
    { id: 'win_wood', name: 'Cửa Sổ Gỗ Ấm', mount: 'wall', currency: 'diamonds', price: 80 },
    { id: 'win_rose', name: 'Cửa Sổ Hồng Phấn', mount: 'wall', currency: 'diamonds', price: 110 },
    { id: 'win_star', name: 'Cửa Sổ Sao Băng', mount: 'wall', currency: 'crystals', price: 12 },
  ],
  table: [
    { id: 'tab_wood', name: 'Bàn Gỗ Học Tập', surfaceHeight: 0.72, currency: 'diamonds', price: 0 },
    { id: 'tab_side', name: 'Bàn Trà Tròn Nhỏ', surfaceHeight: 0.62, currency: 'diamonds', price: 75 },
    { id: 'tab_pink', name: 'Bàn Hồng Pastel', surfaceHeight: 0.72, currency: 'diamonds', price: 110 },
    { id: 'tab_vanity', name: 'Bàn Trang Điểm', surfaceHeight: 0.74, currency: 'diamonds', price: 140 },
    { id: 'tab_gold', name: 'Bàn Hoàng Kim', surfaceHeight: 0.72, currency: 'crystals', price: 15 },
  ],
  chair: [
    { id: 'chr_cream', name: 'Ghế Kem Tựa Lưng', currency: 'diamonds', price: 0 },
    { id: 'chr_round', name: 'Ghế Đôn Tròn Xinh', currency: 'diamonds', price: 60 },
    { id: 'chr_pink', name: 'Ghế Hồng Tai Thỏ', currency: 'diamonds', price: 95 },
    { id: 'chr_rose', name: 'Ghế Sofa Hoa Hồng', currency: 'diamonds', price: 120 },
    { id: 'chr_sky', name: 'Ghế Mây Xanh Biếc', currency: 'crystals', price: 10 },
  ],
  cabinet: [
    { id: 'cab_cream', name: 'Tủ Quần Áo Kem', surfaceHeight: 1.75, currency: 'diamonds', price: 0 },
    { id: 'cab_low', name: 'Tủ Kệ Thấp Đầu Giường', surfaceHeight: 0.68, currency: 'diamonds', price: 90 },
    { id: 'cab_dream', name: 'Tủ Pha Lê Tím', surfaceHeight: 1.75, currency: 'crystals', price: 18 },
  ],
  bed: [
    { id: 'bed_single', name: 'Giường Đơn Gỗ Mộc', surfaceHeight: 0.48, currency: 'diamonds', price: 0 },
    { id: 'bed_sky', name: 'Giường Mây Bầu Trời', surfaceHeight: 0.48, currency: 'diamonds', price: 150 },
    { id: 'bed_pink', name: 'Giường Công Chúa Hồng', surfaceHeight: 0.48, currency: 'diamonds', price: 180 },
    { id: 'bed_star', name: 'Giường Ngân Hà Tím', surfaceHeight: 0.48, currency: 'crystals', price: 22 },
  ],
  curtain: [
    { id: 'cur_cream', name: 'Rèm Ren Trắng Kem', mount: 'wall', currency: 'diamonds', price: 0 },
    { id: 'cur_pink', name: 'Rèm Lụa Hồng Đào', mount: 'wall', currency: 'diamonds', price: 85 },
    { id: 'cur_blue', name: 'Rèm Bầu Trời Xanh', mount: 'wall', currency: 'crystals', price: 10 },
  ],
  rug: [
    { id: 'rug_cream', name: 'Thảm Lông Trắng Sữa', currency: 'diamonds', price: 0 },
    { id: 'rug_pink', name: 'Thảm Trái Tim Hồng', currency: 'diamonds', price: 70 },
    { id: 'rug_sky', name: 'Thảm Mây Xanh Nhạt', currency: 'diamonds', price: 75 },
    { id: 'rug_star', name: 'Thảm Tinh Tú Tím', currency: 'crystals', price: 10 },
  ],
  decor: [
    { id: 'dec_vase', name: 'Chậu Cây Xanh Mini', subCategory: 'vase_plant', supportTargets: ['table', 'cabinet'], currency: 'diamonds', price: 0 },
    { id: 'dec_crystal', name: 'Chậu Hoa Pha Lê', subCategory: 'vase_plant', supportTargets: ['table', 'cabinet'], currency: 'crystals', price: 8 },
    { id: 'dec_mirror', name: 'Gương Gỗ Treo Tường', subCategory: 'mirror_wall', mount: 'wall', currency: 'diamonds', price: 65 },
    { id: 'dec_clock', name: 'Đồng Hồ Vàng Cổ Điển', subCategory: 'mirror_wall', mount: 'wall', currency: 'diamonds', price: 80 },
    { id: 'dec_art', name: 'Tranh Nghệ Thuật Hồng', subCategory: 'mirror_wall', mount: 'wall', currency: 'crystals', price: 9 },
    { id: 'dec_lamp', name: 'Đèn Ngủ Ấm Áp', subCategory: 'light_plush', supportTargets: ['table', 'cabinet'], currency: 'diamonds', price: 55 },
    { id: 'dec_bunny', name: 'Gấu Bông Thỏ Hồng', subCategory: 'light_plush', supportTargets: ['table', 'bed', 'cabinet'], currency: 'diamonds', price: 70 },
    { id: 'dec_gift', name: 'Hộp Quà Hoàng Kim', subCategory: 'light_plush', supportTargets: ['table', 'bed', 'cabinet'], currency: 'crystals', price: 10 },
  ],
};

// Lưu bản gốc của SHOP_CATALOG để đối chiếu khi đồng bộ từ Supabase
const BASE_SHOP_CATALOG = JSON.parse(JSON.stringify(SHOP_CATALOG));
const remoteShopListeners = new Set();

export function onRemoteShopUpdated(callback) {
  if (typeof callback !== 'function') return () => {};
  remoteShopListeners.add(callback);
  return () => remoteShopListeners.delete(callback);
}

function notifyRemoteShopListeners(items) {
  remoteShopListeners.forEach((cb) => {
    try {
      cb(items);
    } catch {
      // Bỏ qua lỗi listener
    }
  });
}

const VALID_GAME_CATEGORIES = new Set([
  'wall',
  'tile',
  'window',
  'table',
  'chair',
  'cabinet',
  'bed',
  'curtain',
  'rug',
  'decor',
]);

function resolveGameCategory(row = {}) {
  const rawCat = String(row.category || '').trim().toLowerCase();
  const rawSub = String(row.sub_category || row.subCategory || '').trim().toLowerCase();
  const textHint = `${rawSub} ${String(row.id || '')} ${String(row.name || '')}`.toLowerCase();

  if (VALID_GAME_CATEGORIES.has(rawCat)) {
    return rawCat;
  }

  if (VALID_GAME_CATEGORIES.has(rawSub)) {
    return rawSub;
  }

  if (rawSub === 'storage' || rawSub === 'wardrobe' || /\btu\b|tủ|kệ/.test(textHint)) {
    return 'cabinet';
  }
  if (/\bban\b|bàn/.test(textHint)) {
    return 'table';
  }
  if (/\bghe\b|ghế|sofa/.test(textHint)) {
    return 'chair';
  }
  if (/\bgiuong\b|giường/.test(textHint)) {
    return 'bed';
  }
  if (/cua_so|cửa sổ|window/.test(textHint)) {
    return 'window';
  }
  if (/\brem\b|rèm|man_cua|màn cửa|curtain/.test(textHint)) {
    return 'curtain';
  }
  if (/\btham\b|thảm|\brug\b/.test(textHint)) {
    return 'rug';
  }
  if (/tuong|tường|\bwall\b/.test(textHint)) {
    return 'wall';
  }
  if (/gach|gạch|\btile\b/.test(textHint)) {
    return 'tile';
  }

  // Mặc định đưa vào nhóm Trang trí (decor) để luôn hiện ra trên Shop cho bạn test
  return 'decor';
}

function normalizeRemoteItem(row) {
  if (!row || !row.id || row.is_active === false) return null;
  const cat = resolveGameCategory(row);
  const normalizedCurrency = row.currency === 'crystal' ? 'crystals' : (row.currency || 'diamonds');
  const item = {
    id: String(row.id).trim(),
    name: row.name || row.id,
    category: cat,
    currency: normalizedCurrency,
    price: Number.isFinite(Number(row.price)) ? Number(row.price) : 0,
    modelUrl: row.model_url || row.modelUrl || null,
    interaction: row.interaction || { type: 'none' },
    isRemote: true,
  };

  if (row.hex) item.hex = row.hex;
  if (row.sub_category || row.subCategory) {
    item.subCategory = row.sub_category || row.subCategory;
  }
  if (row.mount) item.mount = row.mount;
  if (typeof row.surface_height === 'number') item.surfaceHeight = row.surface_height;
  if (Array.isArray(row.support_targets) && row.support_targets.length > 0) {
    item.supportTargets = row.support_targets;
  }
  return item;
}

export function applyRemoteShopRows(rows = []) {
  // Khôi phục lại danh mục gốc trước khi áp dụng dữ liệu mới từ cloud
  Object.keys(SHOP_CATALOG).forEach((k) => {
    SHOP_CATALOG[k] = JSON.parse(JSON.stringify(BASE_SHOP_CATALOG[k] || []));
  });

  const validItems = [];
  for (const row of rows) {
    const normalized = normalizeRemoteItem(row);
    if (!normalized) continue;
    validItems.push(normalized);

    if (normalized.category === 'wall') {
      const idx = WALL_PALETTE_20.findIndex((w) => w.id === normalized.id);
      if (idx >= 0) {
        WALL_PALETTE_20[idx] = { ...WALL_PALETTE_20[idx], ...normalized };
      } else {
        WALL_PALETTE_20.push(normalized);
      }
      continue;
    }

    if (normalized.category === 'tile') {
      const idx = TILE_PALETTE_20.findIndex((t) => t.id === normalized.id);
      if (idx >= 0) {
        TILE_PALETTE_20[idx] = { ...TILE_PALETTE_20[idx], ...normalized };
      } else {
        TILE_PALETTE_20.push(normalized);
      }
      continue;
    }

    if (!Array.isArray(SHOP_CATALOG[normalized.category])) {
      SHOP_CATALOG[normalized.category] = [];
    }
    const catList = SHOP_CATALOG[normalized.category];
    const existingIdx = catList.findIndex((it) => it.id === normalized.id);
    if (existingIdx >= 0) {
      catList[existingIdx] = { ...catList[existingIdx], ...normalized };
    } else {
      catList.push(normalized);
    }
  }

  try {
    localStorage.setItem(REMOTE_SHOP_CACHE_KEY, JSON.stringify(validItems));
  } catch {
    // Bỏ qua lỗi bộ nhớ
  }

  notifyRemoteShopListeners(validItems);
  return validItems;
}

export function loadCachedRemoteShopRows() {
  try {
    const raw = localStorage.getItem(REMOTE_SHOP_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? applyRemoteShopRows(parsed) : [];
  } catch {
    return [];
  }
}

export async function fetchRemoteShopCatalog() {
  try {
    const { data, error } = await supabase
      .from('shop_items')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: true });

    if (error) {
      return loadCachedRemoteShopRows();
    }
    return applyRemoteShopRows(data || []);
  } catch {
    return loadCachedRemoteShopRows();
  }
}

// Khởi tạo cache ngay khi tải module để vật phẩm cloud có sẵn sớm
loadCachedRemoteShopRows();

// 10 NHÂN VẬT NAM + 10 NHÂN VẬT NỮ (10 BIỂU CẢM GƯƠNG MẶT KHÁC NHAU, TÓC, QUẦN ÁO, GIÀY KHÁC NHAU)
export const CHIBI_CHARACTER_PRESETS = {
  male: [
    {
      id: 'm1',
      gender: 'male',
      label: 'Năng Động',
      hairStyle: 'spiky',
      hairColor: '#5c3a21',
      eyeColor: '#2563eb',
      expression: 'happy',
      outfitStyle: 'hoodie_shorts',
      topColor: '#38bdf8',
      bottomColor: '#1e3a8a',
      shoeStyle: 'sneaker',
      shoeColor: '#f97316',
      skinColor: '#ffe4d6',
      summary: 'Tóc vuốt nâu • Cười tươi • Hoodie & Sneaker',
    },
    {
      id: 'm2',
      gender: 'male',
      label: 'Lãng Tử',
      hairStyle: 'side_part',
      hairColor: '#1e293b',
      eyeColor: '#6366f1',
      expression: 'cool',
      outfitStyle: 'uniform_tie',
      topColor: '#ffffff',
      bottomColor: '#334155',
      shoeStyle: 'loafer',
      shoeColor: '#1f2937',
      skinColor: '#ffeadf',
      summary: 'Tóc rẽ ngôi đen • Lạnh lùng • Sơ mi & Giày da',
    },
    {
      id: 'm3',
      gender: 'male',
      label: 'Tinh Nghịch',
      hairStyle: 'bowl_fluffy',
      hairColor: '#eab308',
      eyeColor: '#16a34a',
      expression: 'wink',
      outfitStyle: 'overall_tee',
      topColor: '#fef08a',
      bottomColor: '#3b82f6',
      shoeStyle: 'sneaker',
      shoeColor: '#ef4444',
      skinColor: '#ffe4d6',
      summary: 'Tóc nấm vàng • Nháy mắt • Yếm & Giày đỏ',
    },
    {
      id: 'm4',
      gender: 'male',
      label: 'Cá Tính',
      hairStyle: 'undercut_cool',
      hairColor: '#e2e8f0',
      eyeColor: '#ec4899',
      expression: 'sparkle',
      outfitStyle: 'bomber_jean',
      topColor: '#8b5cf6',
      bottomColor: '#1d4ed8',
      shoeStyle: 'boot',
      shoeColor: '#4c1d95',
      skinColor: '#ffeadf',
      summary: 'Tóc bạch kim • Mắt sao • Bomber & Boot tím',
    },
    {
      id: 'm5',
      gender: 'male',
      label: 'Hoàng Tử',
      hairStyle: 'crown_prince',
      hairColor: '#9a3412',
      eyeColor: '#d97706',
      expression: 'shy',
      outfitStyle: 'suit_prince',
      topColor: '#fef3c7',
      bottomColor: '#78350f',
      shoeStyle: 'boot',
      shoeColor: '#92400e',
      skinColor: '#ffe4d6',
      summary: 'Vương miện nâu đỏ • Ngại ngùng • Vest hoàng gia',
    },
    {
      id: 'm6',
      gender: 'male',
      label: 'Mèo Con',
      hairStyle: 'messy_bangs',
      hairColor: '#15803d',
      eyeColor: '#059669',
      expression: 'cat_smile',
      outfitStyle: 'hoodie_shorts',
      topColor: '#6ee7b7',
      bottomColor: '#065f46',
      shoeStyle: 'sneaker',
      shoeColor: '#10b981',
      skinColor: '#ffeadf',
      summary: 'Tóc xanh rêu • Cười mèo :3 • Hoodie bạc hà',
    },
    {
      id: 'm7',
      gender: 'male',
      label: 'Tỏa Nắng',
      hairStyle: 'curly_boy',
      hairColor: '#ea580c',
      eyeColor: '#2563eb',
      expression: 'cheerful_laugh',
      outfitStyle: 'overall_tee',
      topColor: '#ffffff',
      bottomColor: '#fb923c',
      shoeStyle: 'sneaker',
      shoeColor: '#facc15',
      skinColor: '#ffe4d6',
      summary: 'Tóc xoăn cam • Cười tít mắt • Yếm cam tươi',
    },
    {
      id: 'm8',
      gender: 'male',
      label: 'Bí Ẩn',
      hairStyle: 'wolf_cut',
      hairColor: '#312e81',
      eyeColor: '#9333ea',
      expression: 'smug',
      outfitStyle: 'bomber_jean',
      topColor: '#374151',
      bottomColor: '#1e1b4b',
      shoeStyle: 'boot',
      shoeColor: '#111827',
      skinColor: '#ffeadf',
      summary: 'Tóc layer tím than • Cười nhếch • Áo khoác đen',
    },
    {
      id: 'm9',
      gender: 'male',
      label: 'Ngây Thơ',
      hairStyle: 'center_part',
      hairColor: '#38bdf8',
      eyeColor: '#0284c7',
      expression: 'surprised',
      outfitStyle: 'uniform_tie',
      topColor: '#bae6fd',
      bottomColor: '#0369a1',
      shoeStyle: 'loafer',
      shoeColor: '#78350f',
      skinColor: '#ffe4d6',
      summary: 'Tóc xanh trời • Ngạc nhiên • Đồng phục xanh',
    },
    {
      id: 'm10',
      gender: 'male',
      label: 'Thư Sinh',
      hairStyle: 'samurai_bun',
      hairColor: '#451a03',
      eyeColor: '#b45309',
      expression: 'sad',
      outfitStyle: 'suit_prince',
      topColor: '#fde68a',
      bottomColor: '#713f12',
      shoeStyle: 'loafer',
      shoeColor: '#b45309',
      skinColor: '#ffeadf',
      summary: 'Tóc búi cổ điển • Buồn rưng rưng • Áo be & Giày nâu',
    },
  ],
  female: [
    {
      id: 'f1',
      gender: 'female',
      label: 'Công Chúa',
      hairStyle: 'twin_tails',
      hairColor: '#f472b6',
      eyeColor: '#ec4899',
      expression: 'happy',
      outfitStyle: 'dress_princess',
      topColor: '#fbcfe8',
      bottomColor: '#f472b6',
      shoeStyle: 'bow',
      shoeColor: '#db2777',
      skinColor: '#ffeadf',
      summary: 'Tóc hai chùm hồng • Cười tươi • Đầm công chúa',
    },
    {
      id: 'f2',
      gender: 'female',
      label: 'Nữ Sinh',
      hairStyle: 'long_straight',
      hairColor: '#1f2937',
      eyeColor: '#2563eb',
      expression: 'shy',
      outfitStyle: 'uniform_tie',
      topColor: '#ffffff',
      bottomColor: '#1e40af',
      shoeStyle: 'loafer',
      shoeColor: '#451a03',
      skinColor: '#ffeadf',
      summary: 'Tóc dài đen mượt • Ngại ngùng • Thủy thủ',
    },
    {
      id: 'f3',
      gender: 'female',
      label: 'Năng Động',
      hairStyle: 'bob_cut',
      hairColor: '#b45309',
      eyeColor: '#059669',
      expression: 'wink',
      outfitStyle: 'skirt_a',
      topColor: '#6ee7b7',
      bottomColor: '#fef08a',
      shoeStyle: 'sneaker',
      shoeColor: '#10b981',
      skinColor: '#ffe4d6',
      summary: 'Tóc ngắn nâu • Nháy mắt • Váy chữ A & Sneaker',
    },
    {
      id: 'f4',
      gender: 'female',
      label: 'Tiểu Thư',
      hairStyle: 'high_ponytail',
      hairColor: '#facc15',
      eyeColor: '#9333ea',
      expression: 'sparkle',
      outfitStyle: 'dress_ball',
      topColor: '#e9d5ff',
      bottomColor: '#c084fc',
      shoeStyle: 'heel',
      shoeColor: '#7e22ce',
      skinColor: '#ffeadf',
      summary: 'Đuôi ngựa vàng • Mắt sao • Đầm tím & Giày nơ',
    },
    {
      id: 'f5',
      gender: 'female',
      label: 'Kẹo Ngọt',
      hairStyle: 'curly_buns',
      hairColor: '#a855f7',
      eyeColor: '#0284c7',
      expression: 'cool',
      outfitStyle: 'skirt_overall',
      topColor: '#bae6fd',
      bottomColor: '#f9a8d4',
      shoeStyle: 'boot',
      shoeColor: '#be185d',
      skinColor: '#ffe4d6',
      summary: 'Tóc búi tím • Lạnh lùng • Váy yếm & Boot hồng',
    },
    {
      id: 'f6',
      gender: 'female',
      label: 'Mèo Dâu',
      hairStyle: 'odango_double',
      hairColor: '#fb7185',
      eyeColor: '#e11d48',
      expression: 'cat_smile',
      outfitStyle: 'skirt_a',
      topColor: '#fff1f2',
      bottomColor: '#f43f5e',
      shoeStyle: 'bow',
      shoeColor: '#be123c',
      skinColor: '#ffeadf',
      summary: 'Búi tròn hồng dâu • Cười mèo :3 • Váy đỏ dâu',
    },
    {
      id: 'f7',
      gender: 'female',
      label: 'Hướng Dương',
      hairStyle: 'wavy_long',
      hairColor: '#fb923c',
      eyeColor: '#d97706',
      expression: 'cheerful_laugh',
      outfitStyle: 'dress_princess',
      topColor: '#fef9c3',
      bottomColor: '#fdba74',
      shoeStyle: 'sneaker',
      shoeColor: '#ea580c',
      skinColor: '#ffe4d6',
      summary: 'Tóc xoăn sóng cam • Cười tít mắt • Đầm vàng bơ',
    },
    {
      id: 'f8',
      gender: 'female',
      label: 'Cá Tính',
      hairStyle: 'hime_cut',
      hairColor: '#0d9488',
      eyeColor: '#0f766e',
      expression: 'smug',
      outfitStyle: 'skirt_overall',
      topColor: '#334155',
      bottomColor: '#2dd4bf',
      shoeStyle: 'boot',
      shoeColor: '#0f172a',
      skinColor: '#ffeadf',
      summary: 'Tóc Hime xanh ngọc • Cười nhếch • Boot đen',
    },
    {
      id: 'f9',
      gender: 'female',
      label: 'Thiên Thần',
      hairStyle: 'braid_side',
      hairColor: '#e2e8f0',
      eyeColor: '#38bdf8',
      expression: 'surprised',
      outfitStyle: 'dress_ball',
      topColor: '#ffffff',
      bottomColor: '#7dd3fc',
      shoeStyle: 'heel',
      shoeColor: '#0284c7',
      skinColor: '#ffeadf',
      summary: 'Tóc tết bạch kim • Ngạc nhiên • Đầm xanh băng',
    },
    {
      id: 'f10',
      gender: 'female',
      label: 'Nàng Thơ',
      hairStyle: 'fairy_ribbon',
      hairColor: '#78350f',
      eyeColor: '#b45309',
      expression: 'sad',
      outfitStyle: 'uniform_tie',
      topColor: '#fef3c7',
      bottomColor: '#d97706',
      shoeStyle: 'bow',
      shoeColor: '#b45309',
      skinColor: '#ffeadf',
      summary: 'Nơ vàng tóc nâu • Buồn rưng rưng • Váy caramel',
    },
  ],
};

export function getCharacterPresetById(presetId) {
  return (
    CHIBI_CHARACTER_PRESETS.male.find((p) => p.id === presetId) ||
    CHIBI_CHARACTER_PRESETS.female.find((p) => p.id === presetId) ||
    CHIBI_CHARACTER_PRESETS.female[0]
  );
}

export function createDefaultState(initialRoomId = 'spring') {
  return {
    wallet: {
      diamonds: 300,
      crystals: 20,
    },
    roomLock: {
      selectedRoomId: initialRoomId,
      isLockedForever: false,
      unlockedThemes: [],
      activeThemeId: initialRoomId,
    },
    character: {
      isCreated: false,
      gender: 'female',
      presetId: 'f1',
      name: '',
    },
    tasks: {
      inviteCode: 'DREAM' + Math.floor(1000 + Math.random() * 9000),
      invitedFriendsCount: 0,
      daily: [
        { id: 'share_room', label: 'Chia sẻ phòng lên cộng đồng', rewardDiamonds: 50, claimed: false },
        { id: 'invite_friend', label: 'Mời bạn tham gia qua mã mời', rewardDiamonds: 100, claimed: false },
        { id: 'decorate_item', label: 'Trang trí hoặc đổi màu phòng', rewardDiamonds: 40, claimed: false },
      ],
    },
    room: {
      wallColor: '#ffffff',
      tileColor: '#ffffff',
      isDoorLocked: false,
      inventory: ['w01', 't01'],
      placedItems: [],
    },
  };
}

function getAccountStorageKey(accountId) {
  return accountId ? `${STORAGE_KEY}_${accountId}` : STORAGE_KEY;
}

function mergeParsedState(base, parsed) {
  return {
    ...base,
    ...parsed,
    wallet: {
      diamonds: typeof parsed.wallet?.diamonds === 'number' ? parsed.wallet.diamonds : base.wallet.diamonds,
      crystals: typeof parsed.wallet?.crystals === 'number' ? parsed.wallet.crystals : base.wallet.crystals,
    },
    roomLock: { ...base.roomLock, ...(parsed.roomLock || {}) },
    character: { ...base.character, ...(parsed.character || {}) },
    tasks: { ...base.tasks, ...(parsed.tasks || {}) },
    room: { ...base.room, ...(parsed.room || {}) },
  };
}

export function loadPlayerState(fallbackRoomId = 'spring', accountId = null) {
  try {
    const key = getAccountStorageKey(accountId);
    const raw = localStorage.getItem(key);
    const base = createDefaultState(fallbackRoomId);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    return mergeParsedState(base, parsed);
  } catch {
    return createDefaultState(fallbackRoomId);
  }
}

export function savePlayerState(state, accountId = null) {
  try {
    const key = getAccountStorageKey(accountId);
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Bỏ qua nếu bộ nhớ đầy
  }
}

// Đồng bộ trạng thái người chơi lên Supabase (tiền tệ, nhân vật, chủ đề phòng, bố cục & kho đồ, nhiệm vụ)
export async function savePlayerStateCloud(state, accountId = null) {
  savePlayerState(state, accountId);
  return syncGameStateToCloud({
    diamonds: state.wallet?.diamonds ?? 0,
    crystals: state.wallet?.crystals ?? 0,
    character_data: state.character || {},
    room_lock: state.roomLock || {},
    room_data: state.room || {},
    tasks_data: state.tasks || {},
  });
}

// Tải hồ sơ từ Supabase và hợp nhất về localStorage để chơi đồng bộ trên mọi thiết bị
export async function hydratePlayerStateFromCloud(fallbackRoomId = 'spring', accountId = null) {
  const localState = loadPlayerState(fallbackRoomId, accountId);
  try {
    const profile = await getCurrentProfile();
    if (!profile) return localState;

    const merged = mergeParsedState(localState, {
      wallet: {
        diamonds: typeof profile.diamonds === 'number' ? profile.diamonds : localState.wallet.diamonds,
        crystals: typeof profile.crystals === 'number' ? profile.crystals : localState.wallet.crystals,
      },
      character: profile.character_data && Object.keys(profile.character_data).length > 0
        ? profile.character_data
        : localState.character,
      roomLock: profile.room_lock && Object.keys(profile.room_lock).length > 0
        ? profile.room_lock
        : localState.roomLock,
      room: profile.room_data && Object.keys(profile.room_data).length > 0
        ? profile.room_data
        : localState.room,
      tasks: profile.tasks_data && Object.keys(profile.tasks_data).length > 0
        ? profile.tasks_data
        : localState.tasks,
    });

    savePlayerState(merged, accountId);
    return merged;
  } catch {
    return localState;
  }
}

export function resetPlayerState(accountId = null) {
  try {
    localStorage.removeItem(getAccountStorageKey(accountId));
  } catch {
    // Bỏ qua
  }
}

export function hasAccountHouse(accountId) {
  const st = loadPlayerState('spring', accountId);
  return Boolean(st.character?.isCreated && st.roomLock?.isLockedForever);
}