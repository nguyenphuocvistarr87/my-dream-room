// js/supabaseClient.js
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

export const SUPABASE_URL = 'https://tsbufurbgascwnfbhirq.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_WY2C9YHW4IBbtrVjJDG9xQ_pOwiCZYA';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

// Lấy hồ sơ người chơi hiện tại từ bảng profiles
export async function getCurrentProfile() {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) {
    console.error('Lỗi tải hồ sơ người chơi:', error.message);
    return null;
  }
  return data;
}

// Lưu đồng bộ trạng thái game (tiền tệ, nhân vật Chibi, phòng 4 mùa, tủ đồ, nội thất đã đặt)
export async function syncGameStateToCloud(patch = {}) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, reason: 'not_logged_in' };

  const payload = {
    ...patch,
    updated_at: new Date().toISOString()
  };

  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', user.id)
    .select()
    .single();

  if (error) {
    console.error('Lỗi đồng bộ dữ liệu lên Supabase:', error.message);
    return { ok: false, error };
  }
  return { ok: true, data };
}

// Tải danh sách vật phẩm Shop đang mở bán (kết hợp cả vật phẩm mặc định lẫn vật phẩm Admin thêm online)
export async function fetchActiveShopItems() {
  const { data, error } = await supabase
    .from('shop_items')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Lỗi tải vật phẩm Shop:', error.message);
    return [];
  }
  return data || [];
}