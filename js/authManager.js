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

// Kiểm tra quy định mật khẩu: ít nhất 1 chữ HOA, 1 chữ thường, 1 chữ số và >= 6 ký tự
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
    const accounts = readAccounts();
    const exists = accounts.find((a) => a.accountId === session.accountId);
    return exists ? session : null;
  } catch {
    return null;
  }
}

function saveSession(account) {
  const session = {
    accountId: account.accountId,
    supabaseUserId: account.supabaseUserId || null,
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

async function syncSupabaseAuthAndProfile({ email, password, username, provider = 'local', isRegister = false }) {
  if (!email || !password) return null;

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
      // Nếu email đã tồn tại trên Supabase thì thử đăng nhập luôn
      if (authRes.error && /already registered/i.test(authRes.error.message)) {
        authRes = await supabase.auth.signInWithPassword({ email, password });
      }
    } else {
      authRes = await supabase.auth.signInWithPassword({ email, password });
    }

    if (authRes?.error || !authRes?.data?.user) {
      return null;
    }

    const user = authRes.data.user;
    let profile = await getCurrentProfile();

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

    return { user, profile };
  } catch {
    return null;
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

// Đăng ký bằng Tài khoản thường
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
      error: 'Mật khẩu phải có tối thiểu 6 ký tự, gồm ít nhất 1 chữ HOA, 1 chữ thường và 1 chữ số!',
    };
  }
  if (password !== confirmPassword) {
    return { ok: false, error: 'Mật khẩu nhập lại không khớp!' };
  }

  const accounts = readAccounts();
  const duplicate = accounts.find(
    (a) => a.provider === 'local' && a.username.toLowerCase() === cleanUser.toLowerCase()
  );
  if (duplicate) {
    return { ok: false, error: 'Tên tài khoản này đã tồn tại, hãy chọn tên khác!' };
  }

  const authEmail = toAuthEmail(cleanUser);
  const cloud = await syncSupabaseAuthAndProfile({
    email: authEmail,
    password,
    username: cleanUser,
    provider: 'local',
    isRegister: true,
  });

  if (cloud?.profile?.is_banned) {
    await logoutSession();
    return { ok: false, error: 'Tài khoản này đã bị quản trị viên khóa!' };
  }

  const newAccount = {
    accountId: cloud?.user?.id || `local_${cleanUser.toLowerCase()}_${Date.now()}`,
    supabaseUserId: cloud?.user?.id || null,
    username: cleanUser,
    email: authEmail,
    password,
    provider: 'local',
    displayName: cleanUser,
    createdAt: Date.now(),
  };

  accounts.push(newAccount);
  writeAccounts(accounts);
  const session = saveSession(newAccount);
  return { ok: true, isNew: true, session, cloudProfile: cloud?.profile || null };
}

// Đăng nhập bằng Tài khoản thường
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

  if (cloud?.profile?.is_banned) {
    await logoutSession();
    return { ok: false, error: 'Tài khoản này đã bị quản trị viên khóa!' };
  }

  const accounts = readAccounts();
  let found = accounts.find(
    (a) => a.provider === 'local' && a.username.toLowerCase() === cleanUser.toLowerCase()
  );

  if (!found && cloud?.user) {
    found = {
      accountId: cloud.user.id,
      supabaseUserId: cloud.user.id,
      username: cleanUser,
      email: authEmail,
      password,
      provider: 'local',
      displayName: cloud.profile?.username || cleanUser,
      createdAt: Date.now(),
    };
    accounts.push(found);
    writeAccounts(accounts);
  }

  if (!found || found.password !== password) {
    return { ok: false, error: 'Sai tên tài khoản hoặc mật khẩu!' };
  }

  if (cloud?.user && !found.supabaseUserId) {
    found.supabaseUserId = cloud.user.id;
    writeAccounts(accounts);
  }

  const session = saveSession(found);
  return { ok: true, isNew: false, session, cloudProfile: cloud?.profile || null };
}

// Lấy danh sách tài khoản Google đã từng dùng để chọn nhanh
export function getSavedGoogleAccounts() {
  return readAccounts().filter((a) => a.provider === 'google');
}

// Đăng ký / Đăng nhập bằng Google (tài khoản mới -> vào tạo nhân vật, tài khoản cũ -> vào thẳng nhà)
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
    if (cloud?.profile?.is_banned) {
      await logoutSession();
      return { ok: false, error: 'Tài khoản này đã bị quản trị viên khóa!' };
    }
    if (cloud?.user) {
      found.supabaseUserId = cloud.user.id;
      writeAccounts(accounts);
    }
  }

  const session = saveSession(found);
  return { ok: true, isNew, session };
}