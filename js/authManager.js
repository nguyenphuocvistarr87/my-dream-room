// js/authManager.js
import { supabase, getCurrentProfile } from './supabaseClient.js';

const ACCOUNTS_KEY = 'MY_DREAM_ROOM_ACCOUNTS_V1';
const SESSION_KEY = 'MY_DREAM_ROOM_SESSION_V1';
const CLOUD_PROFILE_KEY = 'MY_DREAM_ROOM_CLOUD_PROFILE_V1';

function readAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeAccounts(list) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
  } catch {
    // Bỏ qua nếu bộ nhớ đầy
  }
}

function toAuthEmail(identifier = '') {
  const clean = String(identifier).trim().toLowerCase();
  if (!clean) return '';
  if (clean.includes('@')) return clean;
  const slug = clean.replace(/[^a-z0-9_.-]/g, '_');
  return `${slug}@mydreamroom.local`;
}

export function validatePassword(password = '') {
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasMinLen = password.length >= 6;
  return {
    hasUpper,
    hasLower,
    hasNumber,
    hasMinLen,
    isValid: hasUpper && hasLower && hasNumber && hasMinLen,
  };
}

export function getCurrentSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session?.supabaseUserId) return null;
    return session;
  } catch {
    return null;
  }
}

function saveSession(account) {
  const session = {
    accountId: account.supabaseUserId || account.accountId,
    supabaseUserId: account.supabaseUserId,
    username: account.username,
    email: account.email || '',
    provider: account.provider,
    displayName: account.displayName || account.username,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function logoutSession() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(CLOUD_PROFILE_KEY);
  try {
    await supabase.auth.signOut();
  } catch {
    // Bỏ qua lỗi mạng khi đăng xuất
  }
}

async function syncSupabaseAuthAndProfile({
  email,
  password,
  username,
  provider = 'local',
  isRegister = false,
}) {
  if (!email || !password) {
    return { ok: false, error: 'Thiếu thông tin tài khoản hoặc mật khẩu!' };
  }

  try {
    let authRes;
    if (isRegister) {
      authRes = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            provider,
          },
        },
      });
      if (authRes.error) {
        if (/already registered/i.test(authRes.error.message)) {
          return {
            ok: false,
            error: 'Tên tài khoản này đã có người đăng ký, vui lòng chọn tên khác!',
          };
        }
        return { ok: false, error: `Lỗi đăng ký máy chủ: ${authRes.error.message}` };
      }

      if (!authRes?.data?.session) {
        const signInAfter = await supabase.auth.signInWithPassword({ email, password });
        if (!signInAfter.error && signInAfter?.data?.user) {
          authRes = signInAfter;
        }
      }
    } else {
      authRes = await supabase.auth.signInWithPassword({ email, password });
      if (authRes.error) {
        if (/email not confirmed/i.test(authRes.error.message)) {
          return {
            ok: false,
            error:
              'Tài khoản chưa xác nhận email! Hãy tắt "Confirm email" trong Authentication → Providers → Email trên Supabase.',
          };
        }
        return {
          ok: false,
          error: 'Sai tên tài khoản hoặc mật khẩu (hoặc tài khoản chưa được đăng ký)!',
        };
      }
    }

    const user = authRes?.data?.user;
    if (!user) {
      return {
        ok: false,
        error:
          'Đăng ký xong nhưng chưa có phiên đăng nhập. Hãy tắt "Confirm email" trên Supabase rồi thử lại!',
      };
    }

    let profile = null;
    try {
      profile = await getCurrentProfile();
    } catch {
      profile = null;
    }

    if (!profile) {
      const { data: created } = await supabase
        .from('profiles')
        .upsert(
          {
            id: user.id,
            email: user.email || email,
            username: username || email.split('@')[0],
            role: 'player',
          },
          { onConflict: 'id' }
        )
        .select('*')
        .maybeSingle();
      profile = created || null;
    }

    if (profile) {
      localStorage.setItem(CLOUD_PROFILE_KEY, JSON.stringify(profile));
    }

    return { ok: true, user, profile };
  } catch (err) {
    return {
      ok: false,
      error: `Lỗi kết nối máy chủ: ${err?.message || 'Vui lòng thử lại!'}`,
    };
  }
}

export function getCachedCloudProfile() {
  try {
    const raw = localStorage.getItem(CLOUD_PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function registerLocalAccount({ username, password, confirmPassword }) {
  const cleanUser = (username || '').trim();
  if (cleanUser.length < 3 || cleanUser.length > 20) {
    return { ok: false, error: 'Tên tài khoản cần từ 3 đến 20 ký tự!' };
  }
  if (!/^[a-zA-Z0-9_.-]+$/.test(cleanUser)) {
    return { ok: false, error: 'Tên tài khoản chỉ gồm chữ, số và ký tự _ . -' };
  }

  const pwCheck = validatePassword(password);
  if (!pwCheck.isValid) {
    return {
      ok: false,
      error:
        'Mật khẩu phải có tối thiểu 6 ký tự, gồm ít nhất 1 chữ HOA, 1 chữ thường và 1 chữ số!',
    };
  }
  if (password !== confirmPassword) {
    return { ok: false, error: 'Mật khẩu nhập lại không khớp!' };
  }

  const authEmail = toAuthEmail(cleanUser);
  const cloud = await syncSupabaseAuthAndProfile({
    email: authEmail,
    password,
    username: cleanUser,
    provider: 'local',
    isRegister: true,
  });

  if (!cloud.ok) {
    return { ok: false, error: cloud.error };
  }

  if (cloud.profile?.is_banned) {
    await logoutSession();
    return { ok: false, error: 'Tài khoản này đã bị quản trị viên khóa!' };
  }

  const accounts = readAccounts().filter((a) => a.accountId !== cloud.user.id);
  const newAccount = {
    accountId: cloud.user.id,
    supabaseUserId: cloud.user.id,
    username: cleanUser,
    email: authEmail,
    provider: 'local',
    displayName: cleanUser,
    createdAt: Date.now(),
  };

  accounts.push(newAccount);
  writeAccounts(accounts);
  const session = saveSession(newAccount);
  return { ok: true, isNew: true, session, cloudProfile: cloud.profile || null };
}

export async function loginLocalAccount({ username, password }) {
  const cleanUser = (username || '').trim();
  if (!cleanUser || !password) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ tài khoản và mật khẩu!' };
  }

  const authEmail = toAuthEmail(cleanUser);
  const cloud = await syncSupabaseAuthAndProfile({
    email: authEmail,
    password,
    username: cleanUser,
    provider: 'local',
    isRegister: false,
  });

  if (!cloud.ok) {
    return { ok: false, error: cloud.error };
  }

  if (cloud.profile?.is_banned) {
    await logoutSession();
    return { ok: false, error: 'Tài khoản này đã bị quản trị viên khóa!' };
  }

  const accounts = readAccounts().filter((a) => a.accountId !== cloud.user.id);
  const found = {
    accountId: cloud.user.id,
    supabaseUserId: cloud.user.id,
    username: cleanUser,
    email: authEmail,
    provider: 'local',
    displayName: cloud.profile?.username || cleanUser,
    createdAt: Date.now(),
  };
  accounts.push(found);
  writeAccounts(accounts);

  const session = saveSession(found);
  return { ok: true, isNew: false, session, cloudProfile: cloud.profile || null };
}

export async function resetPasswordWithIdentity({ username, characterName, newPassword }) {
  const cleanUser = String(username || '').trim();
  const cleanChar = String(characterName || '').trim();

  if (!cleanUser || !cleanChar) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ Tên đăng nhập và Tên nhân vật!' };
  }

  const pwCheck = validatePassword(newPassword);
  if (!pwCheck.isValid) {
    return {
      ok: false,
      error:
        'Mật khẩu mới phải có tối thiểu 6 ký tự, gồm ít nhất 1 chữ HOA, 1 chữ thường và 1 chữ số!',
    };
  }

  try {
    const { data, error } = await supabase.rpc('reset_password_by_identity', {
      p_username: cleanUser,
      p_character_name: cleanChar,
      p_new_password: newPassword,
    });

    if (error) {
      return { ok: false, error: `Không thể đặt lại mật khẩu: ${error.message}` };
    }

    if (!data?.ok) {
      return { ok: false, error: data?.error || 'Thông tin xác thực không chính xác!' };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: `Lỗi kết nối máy chủ: ${err?.message || 'Vui lòng thử lại!'}`,
    };
  }
}

export function getSavedGoogleAccounts() {
  return readAccounts().filter((a) => a.provider === 'google');
}

export async function loginOrRegisterGoogle({ email, displayName, password = '' }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'Vui lòng nhập địa chỉ Gmail hợp lệ (VD: ban@gmail.com)!' };
  }

  const accounts = readAccounts();
  let found = accounts.find((a) => a.provider === 'google' && a.email === cleanEmail);
  let isNew = false;
  const fallbackName = cleanEmail.split('@')[0];

  if (!found) {
    isNew = true;
    found = {
      accountId: `gg_${cleanEmail.replace(/[^a-z0-9]/g, '_')}`,
      supabaseUserId: null,
      username: cleanEmail,
      email: cleanEmail,
      provider: 'google',
      displayName: (displayName || fallbackName).trim() || fallbackName,
      createdAt: Date.now(),
    };
    accounts.push(found);
    writeAccounts(accounts);
  }

  if (password) {
    const cloud = await syncSupabaseAuthAndProfile({
      email: cleanEmail,
      password,
      username: found.displayName,
      provider: 'google',
      isRegister: isNew,
    });
    if (cloud.ok && cloud.profile?.is_banned) {
      await logoutSession();
      return { ok: false, error: 'Tài khoản này đã bị quản trị viên khóa!' };
    }
    if (cloud.ok && cloud.user) {
      found.supabaseUserId = cloud.user.id;
      found.accountId = cloud.user.id;
      writeAccounts(accounts);
    }
  }

  const session = saveSession(found);
  return { ok: true, isNew, session };
}